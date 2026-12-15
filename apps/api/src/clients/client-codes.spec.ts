import {
  CLIENT_STATUSES,
  CLIENT_STATUS_LABELS,
  CLIENT_TYPES,
  CLIENT_TYPE_LABELS,
  isClientStatus,
  isClientType,
} from '@projectflow/shared';
import { ClientStatus, ClientType } from '../generated/prisma/enums.js';

describe('Client codes', () => {
  it('packages/shared and the Prisma ClientType enum list the same values in the same order', () => {
    expect([...CLIENT_TYPES]).toEqual(Object.values(ClientType));
  });

  it('packages/shared and the Prisma ClientStatus enum list the same values in the same order', () => {
    expect([...CLIENT_STATUSES]).toEqual(Object.values(ClientStatus));
  });

  it('has a non-empty label for every type and status', () => {
    for (const type of CLIENT_TYPES) {
      expect(CLIENT_TYPE_LABELS[type].trim()).not.toBe('');
    }
    for (const status of CLIENT_STATUSES) {
      expect(CLIENT_STATUS_LABELS[status].trim()).not.toBe('');
    }
  });

  it('isClientType accepts only the known types', () => {
    expect(isClientType('ENTREPRISE')).toBe(true);
    expect(isClientType('entreprise')).toBe(false);
    expect(isClientType(undefined)).toBe(false);
  });

  it('isClientStatus accepts only the known statuses', () => {
    expect(isClientStatus('ACTIF')).toBe(true);
    expect(isClientStatus('actif')).toBe(false);
    expect(isClientStatus(undefined)).toBe(false);
  });
});
