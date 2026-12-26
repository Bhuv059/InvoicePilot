# Next.js developer to build SaaS MVP with shadcn/ui, PostgreSQL and Stripe

**Summary**

We're building an invoicing and client portal tool for freelancers and small agencies. Users create invoices, share a branded portal where clients can view and pay them, and track what's overdue. We have designs ready in Figma and a written spec, and we're looking for a senior developer to build the MVP with us over about 10 weeks.

What you'll build:

\- Sign-up, login, and team accounts with owner and member roles
\- Invoice creation, PDF export, and a client-facing payment page
\- Subscription billing for our own plans (Stripe: trials, upgrades, cancellations, webhooks)
\- Dashboard with tables, filters, and simple revenue charts
\- Email notifications for sent, viewed, and overdue invoices

Stack: Next.js (App Router) with TypeScript, Tailwind and shadcn/ui, PostgreSQL with Drizzle ORM, deployed on Vercel with Neon for the database. We chose this stack on purpose and would like to stay with it.

Why it matters: we plan to open a beta to our waitlist of about 400 people once the MVP is live, so we need a solid foundation we can keep building on, not a throwaway prototype.

How we'll work: the project is split into four milestones (auth and accounts, invoicing, billing, polish and launch). We'll do a short call each week, use GitHub pull requests for review, and I'll reply to questions within one working day.

Must-haves:
\- You've launched a Next.js and PostgreSQL product (live link please)
\- Experience with Stripe subscriptions and webhooks
\- You like building clean UI with shadcn/ui and Tailwind

To apply, please send:
1\. Links to one or two live apps you built with a similar stack, and what you did on each
2\. A few sentences on how you'd structure the first two weeks
3\. Your weekly availability

Please start your proposal with "shadcn" so I know you read the full post.

-

\--this is the proposal from upwork-- guide me step by step to do this project

# Authentication and Accounts

1. User registration – Sign up with name, email and password.
2. User login – Secure login and logout.
3. Password management – Forgot password and reset password.
4. Account ownership – Each account belongs to an owner.
5. Team members – Owners can invite members to their workspace.
6. Role-based access control (RBAC) – Owner and Member permissions.
7. Protected routes – Only authenticated users can access the dashboard.
8. Session management – Secure authentication sessions.
9. Account settings – Update profile, email and password.

## Password reset email setup

Password reset emails use Resend. Add these values to `.env.local`:

```env
APP_URL=http://localhost:3000
RESEND_API_KEY=re_...
EMAIL_FROM=InvoicePilot <no-reply@example.com>
```

`EMAIL_FROM` must be a sender verified by your Resend account. In development, when
`RESEND_API_KEY` is absent, the forgot-password form displays a reset link directly.

   Recommended stack
   Next.js 16 App Router
   Auth.js Authentication
   PostgreSQL User and account storage
   Drizzle ORM Database queries
   Tailwind CSS UI styling
   shadcn/ui Authentication components

# Complete SQL script

---

BEGIN;

-- =============================================
-- ENUM TYPES
-- =============================================

CREATE TYPE account_role AS ENUM (
'owner',
'member'
);

CREATE TYPE invitation_status AS ENUM (
'pending',
'accepted',
'revoked',
'expired'
);

-- =============================================
-- 1. USERS
-- =============================================

CREATE TABLE users (
id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
name VARCHAR(150) NOT NULL,
email VARCHAR(255) NOT NULL UNIQUE,
password_hash TEXT NOT NULL,
email_verified TIMESTAMPTZ,
image TEXT,
created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX users_email_lower_idx
ON users (LOWER(email));

-- =============================================
-- 2. ACCOUNTS (WORKSPACES)
-- =============================================

CREATE TABLE accounts (
id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
name VARCHAR(150) NOT NULL,
slug VARCHAR(150) NOT NULL UNIQUE,
owner_id UUID NOT NULL REFERENCES users(id)
ON DELETE RESTRICT,
logo_url TEXT,
created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =============================================
-- 3. ACCOUNT MEMBERS
-- =============================================

CREATE TABLE account_members (
id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
account_id UUID NOT NULL REFERENCES accounts(id)
ON DELETE CASCADE,
user_id UUID NOT NULL REFERENCES users(id)
ON DELETE CASCADE,
role account_role NOT NULL DEFAULT 'member',
joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    UNIQUE (account_id, user_id)

);

CREATE UNIQUE INDEX account_single_owner_idx
ON account_members(account_id)
WHERE role = 'owner';

-- =============================================
-- 4. INVITATIONS
-- =============================================

CREATE TABLE invitations (
id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
account_id UUID NOT NULL REFERENCES accounts(id)
ON DELETE CASCADE,
invited_by UUID NOT NULL REFERENCES users(id)
ON DELETE CASCADE,
email VARCHAR(255) NOT NULL,
role account_role NOT NULL DEFAULT 'member',
token_hash TEXT NOT NULL UNIQUE,
status invitation_status NOT NULL DEFAULT 'pending',
expires_at TIMESTAMPTZ NOT NULL,
accepted_at TIMESTAMPTZ,
created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CHECK (role = 'member')

);

-- =============================================
-- 5. SESSIONS
-- =============================================

CREATE TABLE sessions (
session_token TEXT PRIMARY KEY,
user_id UUID NOT NULL REFERENCES users(id)
ON DELETE CASCADE,
expires TIMESTAMPTZ NOT NULL
);

-- =============================================
-- 6. VERIFICATION TOKENS
-- =============================================

CREATE TABLE verification_tokens (
identifier TEXT NOT NULL,
token TEXT NOT NULL UNIQUE,
expires TIMESTAMPTZ NOT NULL,

    PRIMARY KEY (identifier, token)

);

-- =============================================
-- INDEXES
-- =============================================

CREATE INDEX accounts_owner_idx
ON accounts(owner_id);

CREATE INDEX account_members_user_idx
ON account_members(user_id);

CREATE INDEX invitations_account_idx
ON invitations(account_id);

CREATE INDEX invitations_email_idx
ON invitations(email);

CREATE INDEX sessions_user_idx
ON sessions(user_id);

CREATE INDEX sessions_expires_idx
ON sessions(expires);

-- =============================================
-- AUTOMATIC UPDATED_AT
-- =============================================

CREATE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
NEW.updated_at = NOW();
RETURN NEW;
END;

$$
LANGUAGE plpgsql;

CREATE TRIGGER users_updated_at
BEFORE UPDATE ON users
FOR EACH ROW
EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER accounts_updated_at
BEFORE UPDATE ON accounts
FOR EACH ROW
EXECUTE FUNCTION update_updated_at();

COMMIT;

# Tables
----------

account_members
Table
accounts
Table
invitations
Table
sessions
Table
users
Table
verification_tokens
Table

# Role permissions
----------------------
Permission	Owner	Member
View dashboard	✓	✓
Create invoices	✓	✓
Manage clients	✓	✓
Invite members	✓	—
Remove members	✓	—
Manage subscription	✓	—
Delete workspace	✓	—

# Important implementation decisions
-------------------------------------
- Accounts: Represents business workspaces, not Auth.js OAuth accounts.
- Authentication: Email and password using Auth.js Credentials and JWT sessions. The sessions table is reserved for potential future database-session support.
- Passwords: Stored as bcrypt hashes.
- Multi-tenancy: A user can belong to multiple workspaces.
- Registration: User, workspace and owner membership must be created together in a transaction. The schema alone does not guarantee their ownership consistency.
- Password reset: We will add a separate password-reset token table later.
$$

## #InvoicePilot – Session Management

Implementation checklist
Completed

- [x] Retrieve authenticated user
- [x] Display user information
- [x] Protect dashboard
- [x] Protect login and registration
- [x] Implement logout
- [x] Retrieve account ID
- [x] Retrieve owner/member role
- [x] Production build
- [x] Verify session at runtime
