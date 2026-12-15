import { UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PrismaService } from '../prisma/prisma.service.js';
import { AuthService } from './auth.service.js';
import { hashPassword } from './password.util.js';

describe('AuthService.login', () => {
  let service: AuthService;
  let passwordHash: string;

  const prisma = {
    user: { findUnique: vi.fn(), findUniqueOrThrow: vi.fn() },
  };
  const jwt = { signAsync: vi.fn() };

  const baseUser = () => ({
    id: 'u1',
    firstName: 'Super',
    lastName: 'Admin',
    email: 'admin@sje.tn',
    passwordHash,
    isActive: true,
    tokenVersion: 3,
    role: { code: 'SUPER_ADMIN' },
  });

  beforeEach(async () => {
    passwordHash = await hashPassword('Motdepasse1');
    prisma.user.findUnique.mockReset();
    jwt.signAsync.mockReset();
    jwt.signAsync.mockResolvedValue('signed-token');

    const moduleRef = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: PrismaService, useValue: prisma },
        { provide: JwtService, useValue: jwt },
      ],
    }).compile();
    service = moduleRef.get(AuthService);
  });

  it('retourne le jeton et les infos de base avec le bon mot de passe', async () => {
    prisma.user.findUnique.mockResolvedValue(baseUser());

    const result = await service.login('admin@sje.tn', 'Motdepasse1');

    expect(result).toEqual({
      accessToken: 'signed-token',
      user: { id: 'u1', name: 'Super Admin', role: 'SUPER_ADMIN' },
    });
  });

  it('met id, rôle et tokenVersion dans le jeton', async () => {
    prisma.user.findUnique.mockResolvedValue(baseUser());

    await service.login('admin@sje.tn', 'Motdepasse1');

    expect(jwt.signAsync).toHaveBeenCalledWith({
      sub: 'u1',
      role: 'SUPER_ADMIN',
      tokenVersion: 3,
    });
  });

  it('refuse un mauvais mot de passe avec un message générique', async () => {
    prisma.user.findUnique.mockResolvedValue(baseUser());

    const attempt = service.login('admin@sje.tn', 'mauvais');

    await expect(attempt).rejects.toBeInstanceOf(UnauthorizedException);
    await expect(attempt).rejects.toThrow('Email ou mot de passe incorrect');
    expect(jwt.signAsync).not.toHaveBeenCalled();
  });

  it('refuse un email inconnu avec le même message', async () => {
    prisma.user.findUnique.mockResolvedValue(null);

    const attempt = service.login('inconnu@sje.tn', 'Motdepasse1');

    await expect(attempt).rejects.toBeInstanceOf(UnauthorizedException);
    await expect(attempt).rejects.toThrow('Email ou mot de passe incorrect');
  });

  it('refuse un compte désactivé, même avec le bon mot de passe', async () => {
    prisma.user.findUnique.mockResolvedValue({ ...baseUser(), isActive: false });

    const attempt = service.login('admin@sje.tn', 'Motdepasse1');

    await expect(attempt).rejects.toBeInstanceOf(UnauthorizedException);
    await expect(attempt).rejects.toThrow('Email ou mot de passe incorrect');
    expect(jwt.signAsync).not.toHaveBeenCalled();
  });
});