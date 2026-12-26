import { ForbiddenException, type ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { describe, expect, it } from 'vitest';
import { RolesGuard } from '../common/guards/roles.guard.js';
import { CdcController } from './cdc.controller.js';

function contextFor(handler: (...args: never[]) => unknown, role: string): ExecutionContext {
  return {
    getHandler: () => handler,
    getClass: () => CdcController,
    switchToHttp: () => ({ getRequest: () => ({ user: { id: 'u1', role } }) }),
  } as unknown as ExecutionContext;
}

describe('CdcController: acc\u00e8s par r\u00f4le', () => {
  const guard = new RolesGuard(new Reflector());
  const proto = CdcController.prototype;

  it.each(['SUPER_ADMIN', 'TEAM_LEAD'])('%s peut cr\u00e9er et modifier un CDC', (role) => {
    expect(guard.canActivate(contextFor(proto.create, role))).toBe(true);
    expect(guard.canActivate(contextFor(proto.saveSection, role))).toBe(true);
    expect(guard.canActivate(contextFor(proto.createVersion, role))).toBe(true);
  });

  it.each(['PROJECT_MANAGER', 'DEVELOPER', 'DESIGNER', 'QA', 'CLIENT'])(
    '%s ne peut ni cr\u00e9er ni modifier un CDC',
    (role) => {
      expect(() => guard.canActivate(contextFor(proto.create, role))).toThrow(ForbiddenException);
      expect(() => guard.canActivate(contextFor(proto.saveSection, role))).toThrow(
        ForbiddenException,
      );
      expect(() => guard.canActivate(contextFor(proto.createVersion, role))).toThrow(
        ForbiddenException,
      );
    },
  );

  it('tous les r\u00f4les connect\u00e9s peuvent lire un CDC', () => {
    for (const role of ['DEVELOPER', 'CLIENT', 'TEAM_LEAD']) {
      expect(guard.canActivate(contextFor(proto.findOne, role))).toBe(true);
      expect(guard.canActivate(contextFor(proto.findByProject, role))).toBe(true);
      expect(guard.canActivate(contextFor(proto.listVersions, role))).toBe(true);
      expect(guard.canActivate(contextFor(proto.findVersion, role))).toBe(true);
    }
  });
});