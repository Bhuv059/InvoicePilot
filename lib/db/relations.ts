import { relations } from "drizzle-orm/relations";
import { users, accounts, accountMembers, invitations, sessions } from "./schema";

export const accountsRelations = relations(accounts, ({one, many}) => ({
	user: one(users, {
		fields: [accounts.ownerId],
		references: [users.id]
	}),
	accountMembers: many(accountMembers),
	invitations: many(invitations),
}));

export const usersRelations = relations(users, ({many}) => ({
	accounts: many(accounts),
	accountMembers: many(accountMembers),
	invitations: many(invitations),
	sessions: many(sessions),
}));

export const accountMembersRelations = relations(accountMembers, ({one}) => ({
	account: one(accounts, {
		fields: [accountMembers.accountId],
		references: [accounts.id]
	}),
	user: one(users, {
		fields: [accountMembers.userId],
		references: [users.id]
	}),
}));

export const invitationsRelations = relations(invitations, ({one}) => ({
	account: one(accounts, {
		fields: [invitations.accountId],
		references: [accounts.id]
	}),
	user: one(users, {
		fields: [invitations.invitedBy],
		references: [users.id]
	}),
}));

export const sessionsRelations = relations(sessions, ({one}) => ({
	user: one(users, {
		fields: [sessions.userId],
		references: [users.id]
	}),
}));