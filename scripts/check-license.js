'use strict';

const https = require('https');
const http = require('http');
const fs = require('fs');

const LICENSE_KEY        = process.env.LICENSE_KEY;
const LICENSE_SERVER_URL = process.env.LICENSE_SERVER_URL;
const CACHE_FILE         = process.env.LICENSE_CACHE_FILE  || '/app/.license-cache.json';
const STATUS_FILE        = process.env.LICENSE_STATUS_FILE || '/app/.license-status.json';
const CACHE_TTL_MS       = 24 * 60 * 60 * 1000; // 24 hours
const GRACE_DAYS         = 7;

function readCache() {
  try {
    const data = JSON.parse(fs.readFileSync(CACHE_FILE, 'utf8'));
    if (Date.now() - new Date(data.cachedAt).getTime() < CACHE_TTL_MS) return data;
  } catch {}
  return null;
}

function writeCache(status) {
  try {
    fs.writeFileSync(CACHE_FILE, JSON.stringify({ ...status, cachedAt: new Date().toISOString() }));
  } catch {}
}

function writeStatus(status) {
  try {
    fs.writeFileSync(STATUS_FILE, JSON.stringify(status));
  } catch {}
}

function fetchValidation() {
  return new Promise((resolve, reject) => {
    const url = `${LICENSE_SERVER_URL}/validate?key=${encodeURIComponent(LICENSE_KEY)}`;
    const client = url.startsWith('https') ? https : http;
    const req = client.get(url, { timeout: 10000 }, (res) => {
      let raw = '';
      res.on('data', chunk => raw += chunk);
      res.on('end', () => {
        try { resolve(JSON.parse(raw)); }
        catch { reject(new Error('Invalid JSON from license server')); }
      });
    });
    req.on('error', reject);
    req.on('timeout', () => { req.destroy(); reject(new Error('License server timed out')); });
  });
}

async function main() {
  if (!LICENSE_KEY) {
    console.error('[LICENSE] LICENSE_KEY is not set — cannot start');
    process.exit(1);
  }
  if (!LICENSE_SERVER_URL) {
    console.error('[LICENSE] LICENSE_SERVER_URL is not set — cannot start');
    process.exit(1);
  }

  let status;

  try {
    console.log('[LICENSE] Contacting license server...');
    status = await fetchValidation();
    writeCache(status);
    console.log(`[LICENSE] Response: valid=${status.valid}, daysRemaining=${status.daysRemaining}`);
  } catch (err) {
    console.warn(`[LICENSE] Could not reach license server: ${err.message}`);
    const cached = readCache();
    if (cached) {
      console.warn('[LICENSE] Using cached license status (within 24h window)');
      status = cached;
    } else {
      console.error('[LICENSE] No valid cache available — cannot start');
      process.exit(1);
    }
  }

  writeStatus({
    valid: status.valid,
    daysRemaining: status.daysRemaining,
    expiresAt: status.expiresAt,
  });

  if (!status.valid) {
    const days = status.daysRemaining;
    if (typeof days === 'number' && days < 0) {
      console.error(`[LICENSE] License expired ${Math.abs(days)} day(s) ago — refusing to start`);
    } else {
      console.error('[LICENSE] License is invalid or revoked — refusing to start');
    }
    process.exit(1);
  }

  if (status.daysRemaining <= GRACE_DAYS) {
    console.warn(`[LICENSE] ⚠️  License expires in ${status.daysRemaining} day(s) — please renew`);
  } else {
    console.log(`[LICENSE] License valid — expires in ${status.daysRemaining} day(s)`);
  }

  process.exit(0);
}

main().catch(err => {
  console.error('[LICENSE] Unexpected error:', err.message);
  process.exit(1);
});
