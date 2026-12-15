import {
  Body,
  Controller,
  Get,
  Patch,
  Post,
  Req,
  UnauthorizedException,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { ChangeMyPasswordDto } from './dto/change-my-password.dto.js';
import { UpdateMyProfileDto } from './dto/update-my-profile.dto.js';
import { ProfileService, type UploadedAvatarFile } from './profile.service.js';

type AuthenticatedRequest = Request & {
  user?: {
    id?: string;
    sub?: string;
  };
};

// Protected by global JwtAuthGuard (T-008, Louay), which populates req.user = { id, role }.
// TODO (T-013, Rami): add @Roles(...) according to the permissions matrix.
@ApiTags('users')
@ApiBearerAuth()
@Controller('users/me')
export class ProfileController {
  constructor(private readonly profileService: ProfileService) {}

  @Get()
  @ApiOperation({ summary: 'Consulter le profil de l’utilisateur connecté' })
  getMe(@Req() req: AuthenticatedRequest) {
    return this.profileService.getProfile(this.extractUserId(req));
  }

  @Get('projects')
  @ApiOperation({
    summary: 'Lister les projets dont l’utilisateur connecté est Team Lead ou membre',
  })
  getMyProjects(@Req() req: AuthenticatedRequest) {
    return this.profileService.getMyProjects(this.extractUserId(req));
  }

  @Patch()
  @ApiOperation({ summary: 'Modifier le prénom et le nom de l’utilisateur connecté' })
  updateMe(@Req() req: AuthenticatedRequest, @Body() dto: UpdateMyProfileDto) {
    return this.profileService.updateProfile(this.extractUserId(req), dto);
  }

  @Patch('password')
  @ApiOperation({ summary: 'Modifier le mot de passe de l’utilisateur connecté' })
  changeMyPassword(@Req() req: AuthenticatedRequest, @Body() dto: ChangeMyPasswordDto) {
    return this.profileService.changePassword(this.extractUserId(req), dto);
  }

  @Post('avatar')
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: 10 * 1024 * 1024 } }))
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['file'],
      properties: {
        file: { type: 'string', format: 'binary', description: 'Image JPG ou PNG (max 2 Mo)' },
      },
    },
  })
  @ApiOperation({ summary: 'Mettre à jour la photo de profil (JPG ou PNG, 2 Mo max)' })
  uploadMyAvatar(@Req() req: AuthenticatedRequest, @UploadedFile() file?: UploadedAvatarFile) {
    return this.profileService.uploadAvatar(this.extractUserId(req), file);
  }

  private extractUserId(req: AuthenticatedRequest): string {
    const userId = req.user?.id ?? req.user?.sub;
    if (!userId) {
      throw new UnauthorizedException('Authentification requise.');
    }
    return userId;
  }
}
