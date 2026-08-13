import { eq } from 'drizzle-orm';
import { DrizzleClient } from '../../../shared/infrastructure/database/connection';
import { users } from '../../../shared/infrastructure/database/schema';
import { User } from '../../domain/entities/User';
import { UserRepository } from '../../domain/repositories/UserRepository';
import { Email } from '../../domain/value-objects/Email';
import { UserRole } from '../../domain/value-objects/UserRole';
import { Id } from '../../../shared/domain/value-objects/Id';
import { Maybe } from '@app/common/src/Maybe';

export class PgUserRepository implements UserRepository {
  constructor(private readonly db: DrizzleClient) {}

  async save(user: User): Promise<void> {
    const primitives = user.toPrimitives();
    await this.db
      .insert(users)
      .values({
        id: primitives.id,
        email: primitives.email,
        name: primitives.name,
        role: primitives.role,
      })
      .onConflictDoUpdate({
        target: users.email,
        set: {
          name: primitives.name,
          role: primitives.role,
        },
      });
  }

  async findByEmail(email: Email): Promise<Maybe<User>> {
    const rows = await this.db.select().from(users).where(eq(users.email, email.value));
    const row = rows[0];
    return Maybe.fromNullable(row ? this.toDomain(row) : undefined);
  }

  async findById(id: Id): Promise<Maybe<User>> {
    const rows = await this.db.select().from(users).where(eq(users.id, id.value));
    const row = rows[0];
    return Maybe.fromNullable(row ? this.toDomain(row) : undefined);
  }

  async findAll(): Promise<User[]> {
    const rows = await this.db.select().from(users);
    return rows.map((row) => this.toDomain(row));
  }

  async delete(id: Id): Promise<void> {
    await this.db.delete(users).where(eq(users.id, id.value));
  }

  private toDomain(row: typeof users.$inferSelect): User {
    const role = UserRole.create(row.role);
    return User.reconstitute(Id.create(row.id), Email.create(row.email), row.name, role);
  }
}
