import { randomBytes, randomUUID, scryptSync, timingSafeEqual } from "crypto";
import db from "../database/database";

export type UserRole = "admin" | "premium" | "basic" | "guest";
export type PlanId = "free" | "pro" | "professional" | "enterprise";

const plans = {
  free: { scanner: 5, ai: 3, backtests: 1, reports: 1, api: 25 },
  pro: { scanner: 100, ai: 50, backtests: 20, reports: 20, api: 1000 },
  professional: { scanner: 500, ai: 250, backtests: 100, reports: 100, api: 10000 },
  enterprise: { scanner: -1, ai: -1, backtests: -1, reports: -1, api: -1 },
} as const;

db.exec(`
CREATE TABLE IF NOT EXISTS users (
 id TEXT PRIMARY KEY, email TEXT UNIQUE NOT NULL, password_hash TEXT NOT NULL,
 name TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'basic', plan TEXT NOT NULL DEFAULT 'free',
 email_verified INTEGER NOT NULL DEFAULT 0, two_factor_enabled INTEGER NOT NULL DEFAULT 0,
 created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS sessions (
 token TEXT PRIMARY KEY, user_id TEXT NOT NULL, expires_at TEXT NOT NULL,
 created_at TEXT NOT NULL, FOREIGN KEY(user_id) REFERENCES users(id)
);
CREATE TABLE IF NOT EXISTS usage_events (
 id TEXT PRIMARY KEY, user_id TEXT NOT NULL, feature TEXT NOT NULL,
 created_at TEXT NOT NULL, FOREIGN KEY(user_id) REFERENCES users(id)
);
CREATE TABLE IF NOT EXISTS subscriptions (
 id TEXT PRIMARY KEY, user_id TEXT NOT NULL, plan TEXT NOT NULL, provider TEXT,
 provider_subscription_id TEXT, status TEXT NOT NULL, created_at TEXT NOT NULL,
 FOREIGN KEY(user_id) REFERENCES users(id)
);
`);

const publicUser = (row: any) => ({
  id: row.id, email: row.email, name: row.name, role: row.role as UserRole,
  plan: row.plan as PlanId, emailVerified: Boolean(row.email_verified),
  twoFactorEnabled: Boolean(row.two_factor_enabled), createdAt: row.created_at,
});

export function registerUser(input: { email: string; password: string; name: string }) {
  const email = input.email.trim().toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw new Error("Invalid email.");
  if (input.password.length < 10) throw new Error("Password must contain at least 10 characters.");
  if (input.name.trim().length < 2) throw new Error("Name is required.");
  const id = randomUUID();
  db.prepare(`INSERT INTO users(id,email,password_hash,name,role,plan,created_at) VALUES(?,?,?,?,?,?,?)`)
    .run(id, email, hashPassword(input.password), input.name.trim(), "basic", "free", new Date().toISOString());
  return publicUser(db.prepare("SELECT * FROM users WHERE id=?").get(id));
}

export function loginUser(email: string, password: string) {
  const row = db.prepare("SELECT * FROM users WHERE email=?").get(email.trim().toLowerCase()) as any;
  if (!row || !verifyPassword(password, row.password_hash)) throw new Error("Invalid credentials.");
  const token = randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + 7 * 86400000).toISOString();
  db.prepare("INSERT INTO sessions(token,user_id,expires_at,created_at) VALUES(?,?,?,?)")
    .run(token, row.id, expiresAt, new Date().toISOString());
  return { token, expiresAt, user: publicUser(row) };
}

export function getSession(token: string) {
  const row = db.prepare(`SELECT u.* FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token=? AND s.expires_at>?`)
    .get(token, new Date().toISOString()) as any;
  return row ? publicUser(row) : null;
}

export function logout(token: string) { db.prepare("DELETE FROM sessions WHERE token=?").run(token); }
export function listUsers() { return (db.prepare("SELECT * FROM users ORDER BY created_at DESC").all() as any[]).map(publicUser); }
export function getPlans() { return plans; }
export function getPaymentStatus() {
  return {
    stripe: Boolean(process.env.STRIPE_SECRET_KEY),
    razorpay: Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET),
  };
}
export function useFeature(userId: string, feature: keyof typeof plans.free) {
  const user = db.prepare("SELECT plan FROM users WHERE id=?").get(userId) as { plan: PlanId } | undefined;
  if (!user) throw new Error("User not found.");
  const limit = plans[user.plan][feature];
  const since = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString();
  const count = (db.prepare("SELECT COUNT(*) total FROM usage_events WHERE user_id=? AND feature=? AND created_at>=?")
    .get(userId, feature, since) as { total: number }).total;
  if (limit !== -1 && count >= limit) throw new Error(`${feature} monthly limit reached.`);
  db.prepare("INSERT INTO usage_events(id,user_id,feature,created_at) VALUES(?,?,?,?)")
    .run(randomUUID(), userId, feature, new Date().toISOString());
  return { feature, used: count + 1, limit };
}

function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  return `${salt}:${scryptSync(password, salt, 64).toString("hex")}`;
}
function verifyPassword(password: string, stored: string) {
  const [salt, hash] = stored.split(":");
  const actual = scryptSync(password, salt, 64);
  const expected = Buffer.from(hash, "hex");
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}
