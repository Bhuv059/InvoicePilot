import { pgTable, uniqueIndex, unique, uuid, varchar, text, timestamp, index, foreignKey, check, primaryKey, pgEnum } from "drizzle-orm/pg-core"
import { sql } from "drizzle-orm"

export const accountRole = pgEnum("account_role", ['owner', 'member'])
export const invitationStatus = pgEnum("invitation_status", ['pending', 'accepted', 'revoked', 'expired'])


export const users = pgTable("users", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	name: varchar({ length: 150 }).notNull(),
	email: varchar({ length: 255 }).notNull(),
	passwordHash: text("password_hash").notNull(),
	emailVerified: timestamp("email_verified", { withTimezone: true, mode: 'string' }),
	image: text(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	uniqueIndex("users_email_lower_idx").using("btree", sql`lower((email)::text)`),
	unique("users_email_key").on(table.email),
]);

export const accounts = pgTable("accounts", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	name: varchar({ length: 150 }).notNull(),
	slug: varchar({ length: 150 }).notNull(),
	ownerId: uuid("owner_id").notNull(),
	logoUrl: text("logo_url"),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("accounts_owner_idx").using("btree", table.ownerId.asc().nullsLast().op("uuid_ops")),
	foreignKey({
			columns: [table.ownerId],
			foreignColumns: [users.id],
			name: "accounts_owner_id_fkey"
		}).onDelete("restrict"),
	unique("accounts_slug_key").on(table.slug),
]);

export const accountMembers = pgTable("account_members", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	accountId: uuid("account_id").notNull(),
	userId: uuid("user_id").notNull(),
	role: accountRole().default('member').notNull(),
	joinedAt: timestamp("joined_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("account_members_user_idx").using("btree", table.userId.asc().nullsLast().op("uuid_ops")),
	uniqueIndex("account_single_owner_idx").using("btree", table.accountId.asc().nullsLast().op("uuid_ops")).where(sql`(role = 'owner'::account_role)`),
	foreignKey({
			columns: [table.accountId],
			foreignColumns: [accounts.id],
			name: "account_members_account_id_fkey"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.userId],
			foreignColumns: [users.id],
			name: "account_members_user_id_fkey"
		}).onDelete("cascade"),
	unique("account_members_account_id_user_id_key").on(table.userId, table.accountId),
]);

export const invitations = pgTable("invitations", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	accountId: uuid("account_id").notNull(),
	invitedBy: uuid("invited_by").notNull(),
	email: varchar({ length: 255 }).notNull(),
	role: accountRole().default('member').notNull(),
	tokenHash: text("token_hash").notNull(),
	status: invitationStatus().default('pending').notNull(),
	expiresAt: timestamp("expires_at", { withTimezone: true, mode: 'string' }).notNull(),
	acceptedAt: timestamp("accepted_at", { withTimezone: true, mode: 'string' }),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("invitations_account_idx").using("btree", table.accountId.asc().nullsLast().op("uuid_ops")),
	index("invitations_email_idx").using("btree", table.email.asc().nullsLast().op("text_ops")),
	foreignKey({
			columns: [table.accountId],
			foreignColumns: [accounts.id],
			name: "invitations_account_id_fkey"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.invitedBy],
			foreignColumns: [users.id],
			name: "invitations_invited_by_fkey"
		}).onDelete("cascade"),
	unique("invitations_token_hash_key").on(table.tokenHash),
	check("invitations_role_check", sql`role = 'member'::account_role`),
]);

export const sessions = pgTable("sessions", {
	sessionToken: text("session_token").primaryKey().notNull(),
	userId: uuid("user_id").notNull(),
	expires: timestamp({ withTimezone: true, mode: 'string' }).notNull(),
}, (table) => [
	index("sessions_expires_idx").using("btree", table.expires.asc().nullsLast().op("timestamptz_ops")),
	index("sessions_user_idx").using("btree", table.userId.asc().nullsLast().op("uuid_ops")),
	foreignKey({
			columns: [table.userId],
			foreignColumns: [users.id],
			name: "sessions_user_id_fkey"
		}).onDelete("cascade"),
]);

export const verificationTokens = pgTable("verification_tokens", {
	identifier: text().notNull(),
	token: text().notNull(),
	expires: timestamp({ withTimezone: true, mode: 'string' }).notNull(),
}, (table) => [
	primaryKey({ columns: [table.token, table.identifier], name: "verification_tokens_pkey"}),
	unique("verification_tokens_token_key").on(table.token),
]);
