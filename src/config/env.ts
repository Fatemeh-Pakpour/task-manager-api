// ─── Environment Configuration ────────────────────────────────────────────────
// This module is the single place where environment variables are read and
// validated. If a required variable is missing the process exits at startup
// with a clear message, rather than failing silently later during a request.
//
// Interview talking point:
//   "I centralise all env-var access here so nothing else in the app ever calls
//    process.env directly. That makes it easy to audit what config the service
//    needs and easy to mock in tests."

import 'dotenv/config'; // Load .env file into process.env before anything else

const required = ['DATABASE_URL'] as const;

for (const key of required) {
  if (!process.env[key]) {
    console.error(`[Fatal] Missing required environment variable: ${key}`);
    process.exit(1);
  }
}

export const env = {
  DATABASE_URL: process.env['DATABASE_URL'] as string,
  PORT: parseInt(process.env['PORT'] ?? '3000', 10),
  NODE_ENV: process.env['NODE_ENV'] ?? 'development',
} as const;
