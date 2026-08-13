import { PGlite } from '@electric-sql/pglite';
import { drizzle } from 'drizzle-orm/pglite';
import { migrate } from 'drizzle-orm/pglite/migrator';
import * as schema from '../../../shared/infrastructure/database/schema';
import { PgHealthRepository } from '../../infrastructure/adapters/PgHealthRepository';
import { Health } from '../../domain/entities/Health';
import { Id } from '../../../shared/domain/value-objects/Id';
import path from 'path';

describe('The PgHealthRepository', () => {
  let client: PGlite;
  let db: ReturnType<typeof drizzle<typeof schema>>;
  let repository: PgHealthRepository;

  const jan1At10am = new Date('2026-01-01T10:00:00.000Z');
  const jan1At10am5min = new Date('2026-01-01T10:05:00.000Z');
  const fiveMinutesInSeconds = 300;

  beforeAll(async () => {
    client = new PGlite();
    db = drizzle(client, { schema });
    await migrate(db, {
      migrationsFolder: path.resolve(__dirname, '../../../shared/infrastructure/database/migrations'),
    });
    repository = new PgHealthRepository(db);
  });

  afterAll(async () => {
    await client.close();
  });

  beforeEach(async () => {
    await db.delete(schema.health);
  });

  it('persists health data and finds the current record', async () => {
    const id = Id.generate();
    const health = Health.create(id, jan1At10am, jan1At10am);

    await repository.save(health);
    const retrieved = await repository.find();

    expect(retrieved.isSome()).toBe(true);
    expect(retrieved.getOrThrow(new Error('Not found')).equals(health)).toBe(true);
  });

  it('indicates absence when empty', async () => {
    const retrieved = await repository.find();

    expect(retrieved.isNone()).toBe(true);
  });

  it('maintains a single record across saves', async () => {
    const id = Id.generate();
    const health = Health.create(id, jan1At10am, jan1At10am);
    await repository.save(health);
    health.update(jan1At10am5min);
    await repository.save(health);

    const retrieved = await repository.find();

    expect(retrieved.getOrThrow(new Error('Not found')).equals(health)).toBe(true);
  });

  it('preserves creation time across updates', async () => {
    const health = Health.create(Id.generate(), jan1At10am, jan1At10am);
    await repository.save(health);
    health.update(jan1At10am5min);
    await repository.save(health);

    const retrieved = await repository.find();
    const foundHealth = retrieved.getOrThrow(new Error('Not found'));
    const primitives = foundHealth.toPrimitives();

    expect(primitives.createdAt).toBe(jan1At10am.toISOString());
    expect(primitives.lastCheckedAt).toBe(jan1At10am5min.toISOString());
    expect(foundHealth.uptime()).toBe(fiveMinutesInSeconds);
  });
});
