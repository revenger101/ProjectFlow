import { randomUUID } from 'node:crypto';
import { mkdir, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { comparePassword, hashPassword } from '../auth/password.util.js';
import { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { ChangeMyPasswordDto } from './dto/change-my-password.dto.js';
import { UpdateMyProfileDto } from './dto/update-my-profile.dto.js';
import { validateProfileAvatar } from './profile-avatar-validation.js';

const USER_NOT_FOUND = 'Utilisateur introuvable.';
const AVATAR_UPLOAD_URL_PREFIX = '/uploads/avatars/';

const AVATAR_EXTENSIONS: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
};

const PROFILE_USER_SELECT = {
  id: true,
  firstName: true,
  lastName: true,
  email: true,
  avatarUrl: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
  role: { select: { id: true, code: true, label: true } },
} satisfies Prisma.UserSelect;

export type UploadedAvatarFile = {
  mimetype: string;
  size: number;
  buffer: Buffer;
};

export type MyProjectItem = {
  id: string;
  name: string;
  status: string;
  client: {
    id: string;
    name: string;
  };
  isTeamLead: boolean;
};

@Injectable()
export class ProfileService {
  private readonly avatarsDir = path.resolve(process.cwd(), 'uploads', 'avatars');

  constructor(private readonly prisma: PrismaService) {}

  async getProfile(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: PROFILE_USER_SELECT,
    });
    if (!user) throw new NotFoundException(USER_NOT_FOUND);
    return user;
  }

  async getMyProjects(userId: string): Promise<MyProjectItem[]> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true },
    });
    if (!user) throw new NotFoundException(USER_NOT_FOUND);

    const projects = await this.prisma.project.findMany({
      where: {
        OR: [{ teamLeadId: userId }, { members: { some: { userId } } }],
      },
      select: {
        id: true,
        name: true,
        status: true,
        teamLeadId: true,
        client: { select: { id: true, name: true } },
      },
      orderBy: [{ updatedAt: 'desc' }, { name: 'asc' }],
    });

    return projects.map((project) => ({
      id: project.id,
      name: project.name,
      status: project.status,
      client: project.client,
      isTeamLead: project.teamLeadId === userId,
    }));
  }

  async updateProfile(userId: string, dto: UpdateMyProfileDto) {
    try {
      return await this.prisma.user.update({
        where: { id: userId },
        data: {
          firstName: dto.firstName,
          lastName: dto.lastName,
        },
        select: PROFILE_USER_SELECT,
      });
    } catch (error) {
      if (this.isRecordNotFound(error)) throw new NotFoundException(USER_NOT_FOUND);
      throw error;
    }
  }

  async changePassword(userId: string, dto: ChangeMyPasswordDto): Promise<{ message: string }> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, passwordHash: true },
    });
    if (!user) throw new NotFoundException(USER_NOT_FOUND);

    const matches = await comparePassword(dto.currentPassword, user.passwordHash);
    if (!matches) {
      throw new BadRequestException('Le mot de passe actuel est incorrect.');
    }

    const passwordHash = await hashPassword(dto.newPassword);
    await this.prisma.user.update({
      where: { id: userId },
      data: { passwordHash },
    });

    return { message: 'Mot de passe mis à jour.' };
  }

  async uploadAvatar(userId: string, file: UploadedAvatarFile | undefined) {
    const validation = validateProfileAvatar(file);
    if (validation === 'missing') {
      throw new BadRequestException('Sélectionnez une image JPG ou PNG.');
    }
    if (validation === 'unsupported-type') {
      throw new BadRequestException('Choisissez une image au format JPG ou PNG.');
    }
    if (validation === 'too-large') {
      throw new BadRequestException('La photo doit faire 2 Mo maximum.');
    }

    const existing = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, avatarUrl: true },
    });
    if (!existing) throw new NotFoundException(USER_NOT_FOUND);

    const extension = AVATAR_EXTENSIONS[file!.mimetype];
    const filename = `${userId}-${randomUUID()}${extension}`;
    const targetPath = path.join(this.avatarsDir, filename);

    await mkdir(this.avatarsDir, { recursive: true });
    await writeFile(targetPath, file!.buffer);

    const avatarUrl = `${AVATAR_UPLOAD_URL_PREFIX}${filename}`;
    try {
      const updated = await this.prisma.user.update({
        where: { id: userId },
        data: { avatarUrl },
        select: PROFILE_USER_SELECT,
      });
      await this.removePreviousLocalAvatar(existing.avatarUrl);
      return updated;
    } catch (error) {
      await this.safeUnlink(targetPath);
      throw error;
    }
  }

  private async removePreviousLocalAvatar(avatarUrl: string | null): Promise<void> {
    if (!avatarUrl || !avatarUrl.startsWith(AVATAR_UPLOAD_URL_PREFIX)) return;
    const filename = path.basename(avatarUrl);
    if (!filename) return;
    await this.safeUnlink(path.join(this.avatarsDir, filename));
  }

  private async safeUnlink(filePath: string): Promise<void> {
    try {
      await unlink(filePath);
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
    }
  }

  private isRecordNotFound(error: unknown): boolean {
    return error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025';
  }
}
