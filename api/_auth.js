import crypto from "node:crypto";

const failedAttempts = new Map();
const rateBuckets = new Map();
const MAX_FAILS = 5;
const LOCK_MS = 5 * 60 * 1000; // 5-minute lockout per IP
const RATE_WINDOW_MS = 60 * 1000;
const RATE_MAX_REQ = 120;

function sha256Buf(val) {
  return crypto.createHash("sha256").update(String(val || ""), "utf8").digest();
}

function safeEqual(a, b) {
  return crypto.timingSafeEqual(sha256Buf(a), sha256Buf(b));
}

function pruneMap(map, maxAgeMs) {
  if (map.size < 500) return;
  const now = Date.now();
  for (const [k, v] of map.entries()) {
    if (now - (v.last || v.start || 0) > maxAgeMs) map.delete(k);
  }
}

export function checkAccess(req, res) {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  res.setHeader("Cross-Origin-Resource-Policy", "same-origin");

  const ip = String(req.headers?.["x-forwarded-for"] || req.socket?.remoteAddress || "unknown").split(",")[0].trim();
  const now = Date.now();

  // Per-IP sliding-window rate limiter (protects free-tier quota & prevents abuse)
  pruneMap(rateBuckets, RATE_WINDOW_MS * 2);
  const bucket = rateBuckets.get(ip);
  if (!bucket || now - bucket.start > RATE_WINDOW_MS) {
    rateBuckets.set(ip, { count: 1, start: now });
  } else {
    bucket.count += 1;
    if (bucket.count > RATE_MAX_REQ) {
      res.setHeader("Retry-After", "60");
      res.status(429).json({ error: "Rate limit exceeded. Please wait a moment." });
      return false;
    }
  }

  // Same-origin enforcement for state-changing POST/PUT/DELETE requests
  if (req.method && !["GET", "HEAD", "OPTIONS"].includes(req.method.toUpperCase())) {
    res.setHeader("Cache-Control", "no-store");
    const origin = String(req.headers?.origin || "").trim();
    const host = String(req.headers?.host || "").trim();
    if (origin && host) {
      try {
        const originHost = new URL(origin).host;
        if (originHost !== host) {
          res.status(403).json({ error: "Forbidden cross-origin request" });
          return false;
        }
      } catch {
        res.status(403).json({ error: "Invalid Origin header" });
        return false;
      }
    }
  }

  const required = (process.env.APP_ACCESS_CODE || "").trim();
  if (!required) return true;

  res.setHeader("Cache-Control", "no-store");
  pruneMap(failedAttempts, LOCK_MS * 2);
  const rec = failedAttempts.get(ip);
  if (rec && rec.count >= MAX_FAILS && now - rec.last < LOCK_MS) {
    res.status(429).json({ error: "Too many failed PIN attempts. Try again in 5 minutes.", authRequired: true });
    return false;
  }

  const provided = String(req.headers?.["x-access-code"] || req.query?.code || "").trim();
  if (!provided || !safeEqual(provided, required)) {
    const nextCount = (rec && now - rec.last < LOCK_MS ? rec.count : 0) + 1;
    failedAttempts.set(ip, { count: nextCount, last: now });
    res.status(401).json({ error: "Unauthorized — valid PIN required", authRequired: true, remaining: Math.max(0, MAX_FAILS - nextCount) });
    return false;
  }

  if (rec) failedAttempts.delete(ip);
  return true;
}
