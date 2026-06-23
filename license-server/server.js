'use strict';

const express = require('express');
const Database = require('better-sqlite3');
const { randomUUID, timingSafeEqual } = require('crypto');
const path = require('path');
const fs = require('fs');

const app = express();
app.use(express.json());

const DATA_DIR = process.env.DATA_DIR || '/data';
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

const db = new Database(path.join(DATA_DIR, 'licenses.db'));

db.exec(`
  CREATE TABLE IF NOT EXISTS licenses (
    key        TEXT PRIMARY KEY,
    expires_at TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    revoked    INTEGER NOT NULL DEFAULT 0,
    note       TEXT
  )
`);

const ADMIN_KEY = process.env.ADMIN_KEY;
if (!ADMIN_KEY) {
  console.error('[license-server] ADMIN_KEY env var is required');
  process.exit(1);
}

function requireAdmin(req, res) {
  const provided = req.headers['x-admin-key'] || '';
  try {
    const a = Buffer.from(ADMIN_KEY, 'utf8');
    const b = Buffer.from(provided, 'utf8');
    if (a.length !== b.length || !timingSafeEqual(a, b)) {
      res.status(403).json({ error: 'Invalid admin key' });
      return false;
    }
  } catch {
    res.status(403).json({ error: 'Invalid admin key' });
    return false;
  }
  return true;
}

function daysRemaining(expiresAt) {
  const ms = new Date(expiresAt).getTime() - Date.now();
  return Math.ceil(ms / (1000 * 60 * 60 * 24));
}

function formatLicense(row) {
  return {
    key: row.key,
    expiresAt: row.expires_at,
    createdAt: row.created_at,
    revoked: !!row.revoked,
    note: row.note,
    daysRemaining: daysRemaining(row.expires_at),
  };
}

// ── Public: validate license ──────────────────────────────────────────────────
app.get('/validate', (req, res) => {
  const { key } = req.query;
  if (!key) return res.status(400).json({ valid: false, error: 'Missing key' });

  const row = db.prepare('SELECT * FROM licenses WHERE key = ?').get(key);

  if (!row || row.revoked) {
    return res.json({ valid: false, error: 'License not found or revoked' });
  }

  const days = daysRemaining(row.expires_at);

  if (days < 0) {
    return res.json({ valid: false, expiresAt: row.expires_at, daysRemaining: days, error: 'License expired' });
  }

  return res.json({ valid: true, expiresAt: row.expires_at, daysRemaining: days });
});

// ── Admin: list all licenses ──────────────────────────────────────────────────
app.get('/admin/licenses', (req, res) => {
  if (!requireAdmin(req, res)) return;
  const rows = db.prepare('SELECT * FROM licenses ORDER BY created_at DESC').all();
  res.json(rows.map(formatLicense));
});

// ── Admin: create license ─────────────────────────────────────────────────────
app.post('/admin/licenses', (req, res) => {
  if (!requireAdmin(req, res)) return;
  const { expiresAt, note } = req.body || {};
  if (!expiresAt) return res.status(400).json({ error: 'expiresAt is required (ISO date string)' });

  const key = randomUUID();
  db.prepare('INSERT INTO licenses (key, expires_at, note) VALUES (?, ?, ?)').run(key, expiresAt, note || null);
  const row = db.prepare('SELECT * FROM licenses WHERE key = ?').get(key);
  res.status(201).json(formatLicense(row));
});

// ── Admin: override expiry / update note ─────────────────────────────────────
app.patch('/admin/licenses/:key', (req, res) => {
  if (!requireAdmin(req, res)) return;
  const { key } = req.params;
  const { expiresAt, note, revoked } = req.body || {};

  const row = db.prepare('SELECT * FROM licenses WHERE key = ?').get(key);
  if (!row) return res.status(404).json({ error: 'License not found' });

  const sets = [];
  const params = [];

  if (expiresAt !== undefined) { sets.push('expires_at = ?'); params.push(expiresAt); }
  if (note !== undefined)      { sets.push('note = ?');       params.push(note); }
  if (revoked !== undefined)   { sets.push('revoked = ?');    params.push(revoked ? 1 : 0); }

  if (sets.length === 0) return res.status(400).json({ error: 'Nothing to update' });

  params.push(key);
  db.prepare(`UPDATE licenses SET ${sets.join(', ')} WHERE key = ?`).run(...params);

  const updated = db.prepare('SELECT * FROM licenses WHERE key = ?').get(key);
  res.json(formatLicense(updated));
});

// ── Admin: revoke license ─────────────────────────────────────────────────────
app.delete('/admin/licenses/:key', (req, res) => {
  if (!requireAdmin(req, res)) return;
  const { key } = req.params;
  const row = db.prepare('SELECT * FROM licenses WHERE key = ?').get(key);
  if (!row) return res.status(404).json({ error: 'License not found' });
  db.prepare('UPDATE licenses SET revoked = 1 WHERE key = ?').run(key);
  res.json({ ok: true });
});

// ── Health ────────────────────────────────────────────────────────────────────
app.get('/health', (_req, res) => res.json({ ok: true }));

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`[license-server] Listening on port ${PORT}`));
