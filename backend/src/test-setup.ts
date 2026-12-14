// Tests run in the default single-domain mode. Split-mode tests (domain-split.integration.test.ts) set ADMIN_ORIGIN
// themselves, so a developer's local ADMIN_ORIGIN in .env must not leak into the other tests.
delete process.env.ADMIN_ORIGIN;
