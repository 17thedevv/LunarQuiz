import { and, eq, gt, isNull, lt, or, sql } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/d1';
import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const users = sqliteTable('users', {
  id: text().primaryKey().notNull(),
  issuer: text('oidc_issuer').notNull(),
  subject: text('oidc_subject').notNull(),
  displayName: text('display_name'),
  createdAt: integer('created_at').notNull(),
  deletedAt: integer('deleted_at'),
});

export const sessions = sqliteTable('host_sessions', {
  id: text().primaryKey().notNull(),
  userId: text('user_id').notNull().references(() => users.id),
  tokenHash: text('token_hash').notNull(),
  createdAt: integer('created_at').notNull(),
  lastSeenAt: integer('last_seen_at').notNull(),
  expiresAt: integer('expires_at').notNull(),
  absoluteExpiresAt: integer('absolute_expires_at').notNull(),
  revokedAt: integer('revoked_at'),
});

export const flows = sqliteTable('oidc_flows', {
  bindingHash: text('binding_hash').primaryKey().notNull(),
  state: text().notNull(),
  nonce: text().notNull(),
  verifier: text().notNull(),
  expiresAt: integer('expires_at').notNull(),
});

const accountFields = {
  id: users.id,
  displayName: users.displayName,
  createdAt: users.createdAt,
};

const hour = 60 * 60 * 1000;
const day = 24 * hour;
export const idleWindow = 7 * day;
export const absoluteWindow = 30 * day;

export function sessionTimes(now: number, absoluteExpiresAt = now + absoluteWindow) {
  return { lastSeenAt: now, expiresAt: Math.min(now + idleWindow, absoluteExpiresAt), absoluteExpiresAt };
}

export function database(binding: D1Database) {
  return drizzle(binding);
}

export async function readSession(db: ReturnType<typeof database>, hash: string, now: number) {
  const result = await db.select({
    account: accountFields,
    session: sessions,
  }).from(sessions).innerJoin(users, eq(sessions.userId, users.id)).where(and(
    eq(sessions.tokenHash, hash),
    isNull(sessions.revokedAt),
    isNull(users.deletedAt),
    gt(sessions.expiresAt, now),
    gt(sessions.absoluteExpiresAt, now),
  )).get();
  if (!result) return null;

  if (now - result.session.lastSeenAt >= hour) {
    const { lastSeenAt, expiresAt } = sessionTimes(now, result.session.absoluteExpiresAt);
    await db.update(sessions).set({ lastSeenAt, expiresAt }).where(and(
      eq(sessions.id, result.session.id),
      lt(sessions.lastSeenAt, lastSeenAt - hour + 1),
      isNull(sessions.revokedAt),
      gt(sessions.expiresAt, now),
    ));
  }
  return result;
}

export async function resolveAccount(
  db: ReturnType<typeof database>, identity: { issuer: string; subject: string; displayName: string | null }, now: number,
) {
  await db.insert(users).values({ id: crypto.randomUUID(), ...identity, createdAt: now })
    .onConflictDoNothing({ target: [users.issuer, users.subject] });
  return db.select(accountFields).from(users).where(and(
    eq(users.issuer, identity.issuer),
    eq(users.subject, identity.subject),
    isNull(users.deletedAt),
  )).get();
}

export async function cleanAuthRecords(db: ReturnType<typeof database>, now: number) {
  const oldSessions = db.select({ id: sessions.id }).from(sessions).where(or(
    lt(sessions.expiresAt, now - day),
    lt(sessions.revokedAt, now - day),
  )).limit(100);
  const oldFlows = db.select({ id: flows.bindingHash }).from(flows)
    .where(lt(flows.expiresAt, now)).limit(100);
  await db.batch([
    db.delete(sessions).where(sql`${sessions.id} IN ${oldSessions}`),
    db.delete(flows).where(sql`${flows.bindingHash} IN ${oldFlows}`),
  ]);
}
