"use strict";
process.env.E2E_BASE_URL = process.env.E2E_BASE_URL || 'http://127.0.0.1:3000';
process.env.DATABASE_URL = process.env.E2E_DATABASE_URL || process.env.DATABASE_URL || 'postgres://user:pass@127.0.0.1:54329/planic_dev';
process.env.SYNC_FAST = process.env.SYNC_FAST || '1';
