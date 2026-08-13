import { DrizzleClient } from '../../../shared/infrastructure/database/connection';
import { health as healthTable } from '../../../shared/infrastructure/database/schema';
import { Health } from '../../domain/entities/Health';
import { HealthRepository } from '../../domain/repositories/HealthRepository';
import { Id } from '../../../shared/domain/value-objects/Id';
import { Maybe } from '@app/common/src/Maybe';

export class PgHealthRepository implements HealthRepository {
  constructor(private readonly db: DrizzleClient) {}

  async save(health: Health): Promise<void> {
    const primitives = health.toPrimitives();
    await this.db
      .insert(healthTable)
      .values({
        id: primitives.id,
        createdAt: new Date(primitives.createdAt),
        lastCheckedAt: new Date(primitives.lastCheckedAt),
      })
      .onConflictDoUpdate({
        target: healthTable.id,
        set: {
          lastCheckedAt: new Date(primitives.lastCheckedAt),
        },
      });
  }

  async find(): Promise<Maybe<Health>> {
    const rows = await this.db.select().from(healthTable).limit(1);
    const row = rows[0];
    return Maybe.fromNullable(row ? this.toDomain(row) : undefined);
  }

  private toDomain(row: typeof healthTable.$inferSelect): Health {
    return Health.create(Id.create(row.id), row.createdAt, row.lastCheckedAt);
  }
}
