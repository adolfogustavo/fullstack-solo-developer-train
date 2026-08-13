import { eq } from 'drizzle-orm';
import { DrizzleClient } from '../../../shared/infrastructure/database/connection';
import { sessions } from '../../../shared/infrastructure/database/schema';
import { SessionRepository } from '../../domain/repositories/SessionRepository';
import { Session } from '../../domain/entities/Session';
import { Id } from '../../../shared/domain/value-objects/Id';
import { RefreshToken } from '../../domain/value-objects/RefreshToken';
import { Maybe } from '@app/common/src/Maybe';

export class PgSessionRepository implements SessionRepository {
  constructor(private readonly db: DrizzleClient) {}

  async save(session: Session): Promise<void> {
    const primitives = session.toPrimitives();
    await this.db
      .insert(sessions)
      .values({
        id: primitives.id,
        userId: primitives.userId,
        refreshToken: primitives.refreshToken,
        createdAt: primitives.createdAt,
        expiresAt: primitives.expiresAt,
        lastActivityAt: primitives.lastActivityAt,
      })
      .onConflictDoUpdate({
        target: sessions.id,
        set: {
          userId: primitives.userId,
          refreshToken: primitives.refreshToken,
          createdAt: primitives.createdAt,
          expiresAt: primitives.expiresAt,
          lastActivityAt: primitives.lastActivityAt,
        },
      });
  }

  async findByRefreshToken(refreshToken: RefreshToken): Promise<Maybe<Session>> {
    const rows = await this.db.select().from(sessions).where(eq(sessions.refreshToken, refreshToken.value));
    const row = rows[0];
    return Maybe.fromNullable(row ? this.toDomain(row) : undefined);
  }

  async findByUserId(userId: Id): Promise<Maybe<Session>> {
    const rows = await this.db.select().from(sessions).where(eq(sessions.userId, userId.value));
    const row = rows[0];
    return Maybe.fromNullable(row ? this.toDomain(row) : undefined);
  }

  async deleteByUserId(userId: Id): Promise<void> {
    await this.db.delete(sessions).where(eq(sessions.userId, userId.value));
  }

  async deleteByRefreshToken(refreshToken: RefreshToken): Promise<void> {
    await this.db.delete(sessions).where(eq(sessions.refreshToken, refreshToken.value));
  }

  private toDomain(row: typeof sessions.$inferSelect): Session {
    return Session.reconstitute(
      Id.create(row.id),
      Id.create(row.userId),
      RefreshToken.create(row.refreshToken),
      row.createdAt,
      row.expiresAt,
      row.lastActivityAt
    );
  }
}
