import { and, asc, desc, eq, ilike, or, sql, SQL } from 'drizzle-orm';
import { PgColumn } from 'drizzle-orm/pg-core';
import { DrizzleClient } from '../../../shared/infrastructure/database/connection';
import { users } from '../../../shared/infrastructure/database/schema';
import { User } from '../../domain/entities/User';
import { UserRepository } from '../../domain/repositories/UserRepository';
import { Email } from '../../domain/value-objects/Email';
import { UserRole } from '../../domain/value-objects/UserRole';
import { Id } from '../../../shared/domain/value-objects/Id';
import { Maybe } from '@app/common/src/Maybe';
import { Criteria } from '@app/common/src/criteria/Criteria';
import type { Filter } from '@app/common/src/criteria/Filter';
import type { Order } from '@app/common/src/criteria/Order';
import type { PaginatedResult } from '@app/common/src/criteria/PaginatedResult';
import { UserFilterField } from '@app/common/src/criteria/UserFilterField';
import { UserOrderField } from '@app/common/src/criteria/UserOrderField';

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

  async matching(criteria: Criteria): Promise<PaginatedResult<User>> {
    const whereClause = this.buildWhereClause(criteria.filters);
    const orderClause = this.buildOrderClause(criteria.order);
    const offset = (criteria.page - 1) * criteria.pageSize;

    const rows = await this.db
      .select()
      .from(users)
      .where(whereClause)
      .orderBy(orderClause)
      .limit(criteria.pageSize)
      .offset(offset);
    const [{ total }] = await this.db
      .select({ total: sql<number>`count(*)::int` })
      .from(users)
      .where(whereClause);
    const totalPages = Math.ceil(total / criteria.pageSize);

    return {
      data: rows.map((row) => this.toDomain(row)),
      pagination: { page: criteria.page, pageSize: criteria.pageSize, total, totalPages },
    };
  }

  async delete(id: Id): Promise<void> {
    await this.db.delete(users).where(eq(users.id, id.value));
  }

  private buildWhereClause(filters: Filter[]): SQL | undefined {
    const conditions = filters
      .map((filter) => this.toCondition(filter))
      .filter((condition): condition is SQL => condition !== undefined);
    return conditions.length === 0 ? undefined : and(...conditions);
  }

  private toCondition(filter: Filter): SQL | undefined {
    if (filter.field === UserFilterField.Search) {
      const term = `%${filter.value}%`;
      return or(ilike(users.email, term), ilike(users.name, term));
    }
    if (filter.field === UserFilterField.Role) {
      return eq(users.role, filter.value);
    }
    return undefined;
  }

  private buildOrderClause(order: Order): SQL {
    const column = this.orderColumn(order.orderBy.getOrElse(UserOrderField.Email));
    return order.orderType === 'DESC' ? desc(column) : asc(column);
  }

  private orderColumn(field: string): PgColumn {
    if (field === UserOrderField.Name) {
      return users.name;
    }
    if (field === UserOrderField.Role) {
      return users.role;
    }
    return users.email;
  }

  private toDomain(row: typeof users.$inferSelect): User {
    const role = UserRole.create(row.role);
    return User.reconstitute(Id.create(row.id), Email.create(row.email), row.name, role);
  }
}
