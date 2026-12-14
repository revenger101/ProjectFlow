import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { CreateClientDto } from './create-client.dto.js';

async function errorsOf(payload: Record<string, unknown>): Promise<string[]> {
  const dto = plainToInstance(CreateClientDto, payload);
  const errors = await validate(dto, { whitelist: true, forbidNonWhitelisted: true });
  return errors.map((error) => error.property);
}

describe('CreateClientDto', () => {
  it('accepts the required fields only', async () => {
    await expect(errorsOf({ name: 'Acme Tunisie', email: 'contact@acme.tn' })).resolves.toEqual([]);
  });

  it('trims values and lowercases the email', () => {
    const dto = plainToInstance(CreateClientDto, {
      name: '  Acme Tunisie  ',
      email: '  Contact@Acme.TN ',
    });
    expect(dto.name).toBe('Acme Tunisie');
    expect(dto.email).toBe('contact@acme.tn');
  });

  it('treats empty optional fields as not provided', async () => {
    const dto = plainToInstance(CreateClientDto, {
      name: 'Acme Tunisie',
      email: 'contact@acme.tn',
      phone: '   ',
      website: '',
      taxId: '',
    });
    await expect(validate(dto, { whitelist: true, forbidNonWhitelisted: true })).resolves.toEqual(
      [],
    );
    expect(dto.phone).toBeUndefined();
    expect(dto.website).toBeUndefined();
    expect(dto.taxId).toBeUndefined();
  });

  it.each(['name', 'email'])('rejects a missing %s', async (field) => {
    const payload: Record<string, unknown> = { name: 'Acme Tunisie', email: 'contact@acme.tn' };
    delete payload[field];
    await expect(errorsOf(payload)).resolves.toContain(field);
  });

  it('rejects a blank name (only spaces)', async () => {
    await expect(errorsOf({ name: '   ', email: 'contact@acme.tn' })).resolves.toContain('name');
  });

  it('rejects an invalid email', async () => {
    await expect(errorsOf({ name: 'Acme Tunisie', email: 'not-an-email' })).resolves.toContain(
      'email',
    );
  });

  it.each([
    ['type', 'ASSOCIATION'],
    ['phone', 'abc'],
    ['website', 'not a url'],
    ['taxId', '!!'],
    ['postalCode', '1'],
  ])('rejects an invalid %s (%s)', async (field, value) => {
    await expect(
      errorsOf({ name: 'Acme Tunisie', email: 'contact@acme.tn', [field]: value }),
    ).resolves.toContain(field);
  });

  it('accepts a complete valid payload', async () => {
    await expect(
      errorsOf({
        name: 'Acme Tunisie',
        type: 'ENTREPRISE',
        industry: 'Technologie',
        legalForm: 'SARL',
        taxId: '1234567/A/M/000',
        rne: '0123456X',
        email: 'contact@acme.tn',
        phone: '+216 71 123 456',
        website: 'https://www.acme.tn',
        address: '12 rue du Lac Léman',
        city: 'Les Berges du Lac',
        postalCode: '1053',
        country: 'Tunisie',
        notes: 'Client satisfait',
      }),
    ).resolves.toEqual([]);
  });
});
