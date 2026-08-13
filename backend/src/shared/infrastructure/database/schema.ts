import { pgTable, uuid, varchar, timestamp, integer } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: uuid('id').primaryKey(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  name: varchar('name', { length: 255 }).notNull(),
  role: varchar('role', { length: 50 }).notNull().default('member'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

export const sessions = pgTable('sessions', {
  id: uuid('id').primaryKey(),
  userId: uuid('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  refreshToken: varchar('refresh_token', { length: 500 }).notNull().unique(),
  createdAt: timestamp('created_at').notNull(),
  expiresAt: timestamp('expires_at').notNull(),
  lastActivityAt: timestamp('last_activity_at').notNull(),
});

export const loginAttempts = pgTable('login_attempts', {
  email: varchar('email', { length: 255 })
    .primaryKey()
    .references(() => users.email, { onDelete: 'cascade' }),
  otpCode: varchar('otp_code', { length: 10 }).notNull(),
  createdAt: timestamp('created_at').notNull(),
  failedAttempts: integer('failed_attempts').notNull().default(0),
  lastFailedAt: timestamp('last_failed_at'),
});

export const health = pgTable('health', {
  id: uuid('id').primaryKey(),
  createdAt: timestamp('created_at').notNull(),
  lastCheckedAt: timestamp('last_checked_at').notNull(),
});
