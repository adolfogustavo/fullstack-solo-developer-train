import { eq } from 'drizzle-orm';
import { DrizzleClient } from '../../../shared/infrastructure/database/connection';
import { loginAttempts } from '../../../shared/infrastructure/database/schema';
import { LoginAttempt } from '../../domain/entities/LoginAttempt';
import { LoginAttemptRepository } from '../../domain/repositories/LoginAttemptRepository';
import { Email } from '../../../users/domain/value-objects/Email';
import { OTPCode } from '../../domain/value-objects/OTPCode';
import { Maybe } from '@app/common/src/Maybe';

export class PgLoginAttemptRepository implements LoginAttemptRepository {
  constructor(private readonly db: DrizzleClient) {}

  async save(attempt: LoginAttempt): Promise<void> {
    const values = {
      email: attempt.email.value,
      otpCode: attempt.otpCode.value,
      createdAt: attempt.otpCode.createdAt,
      failedAttempts: attempt.getFailedAttempts(),
      lastFailedAt: attempt.getLastFailedAt().fold(
        () => null,
        (date) => date
      ),
    };

    await this.db
      .insert(loginAttempts)
      .values(values)
      .onConflictDoUpdate({
        target: loginAttempts.email,
        set: {
          otpCode: values.otpCode,
          createdAt: values.createdAt,
          failedAttempts: values.failedAttempts,
          lastFailedAt: values.lastFailedAt,
        },
      });
  }

  async findByEmail(email: Email): Promise<Maybe<LoginAttempt>> {
    const rows = await this.db.select().from(loginAttempts).where(eq(loginAttempts.email, email.value));
    const row = rows[0];
    return Maybe.fromNullable(row ? this.toDomain(row) : undefined);
  }

  async deleteByEmail(email: Email): Promise<void> {
    await this.db.delete(loginAttempts).where(eq(loginAttempts.email, email.value));
  }

  private toDomain(row: typeof loginAttempts.$inferSelect): LoginAttempt {
    const lastFailedAt = row.lastFailedAt ? Maybe.some(row.lastFailedAt) : Maybe.none<Date>();
    return LoginAttempt.reconstitute(
      Email.create(row.email),
      OTPCode.create(row.otpCode, row.createdAt),
      row.failedAttempts,
      lastFailedAt
    );
  }
}
