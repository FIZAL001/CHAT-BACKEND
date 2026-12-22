'use strict';

const STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    phone TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    bio TEXT NOT NULL DEFAULT '',
    country TEXT NOT NULL DEFAULT 'ID',
    lang TEXT NOT NULL DEFAULT 'id',
    role TEXT NOT NULL DEFAULT 'User',
    pass_salt TEXT NOT NULL,
    pass_hash TEXT NOT NULL,
    coins BIGINT NOT NULL DEFAULT 0,
    banned INTEGER NOT NULL DEFAULT 0,
    token_ver INTEGER NOT NULL DEFAULT 0,
    created_at BIGINT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS conversations (
    id TEXT PRIMARY KEY,
    type TEXT NOT NULL,
    user_a TEXT NOT NULL,
    user_b TEXT NOT NULL,
    last_text TEXT NOT NULL DEFAULT '',
    last_ts BIGINT NOT NULL DEFAULT 0,
    created_at BIGINT NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_conv_a ON conversations(user_a)`,
  `CREATE INDEX IF NOT EXISTS idx_conv_b ON conversations(user_b)`,
  `CREATE TABLE IF NOT EXISTS messages (
    id TEXT PRIMARY KEY,
    conv_id TEXT NOT NULL,
    sender_id TEXT NOT NULL,
    text TEXT NOT NULL,
    reply_to TEXT,
    ts BIGINT NOT NULL,
    edited_ts BIGINT NOT NULL DEFAULT 0,
    deleted INTEGER NOT NULL DEFAULT 0
  )`,
  `CREATE INDEX IF NOT EXISTS idx_msg_conv_ts ON messages(conv_id, ts)`,
  `CREATE TABLE IF NOT EXISTS reads (
    conv_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    last_read_ts BIGINT NOT NULL DEFAULT 0,
    PRIMARY KEY (conv_id, user_id)
  )`,
  `CREATE TABLE IF NOT EXISTS login_fail (
    phone TEXT NOT NULL,
    ts BIGINT NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_login_fail ON login_fail(phone, ts)`,
  `CREATE TABLE IF NOT EXISTS txns (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    amount BIGINT NOT NULL,
    descr TEXT NOT NULL,
    ts BIGINT NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_txn_user ON txns(user_id, ts)`,
];

async function ensureSchema(db) {
  for (const s of STATEMENTS) await db.exec(s);
}

module.exports = { ensureSchema };
