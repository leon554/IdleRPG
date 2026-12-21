import { defineConfig } from "vitest/config";
import { DEFAULT_TEST_DATABASE_URL } from "./tests/integration/support/testDatabase.js";

process.env.DATABASE_URL = process.env.TEST_DATABASE_URL ?? DEFAULT_TEST_DATABASE_URL;
process.env.CODE_SECRET ??= "integration-test-secret";
process.env.LOG_LEVEL ??= "silent";
process.env.RESEND_API_KEY = "";
process.env.EMAIL_FROM = "";

export default defineConfig({
    test: {
        include: ["tests/integration/**/*.test.ts"],
        globalSetup: ["tests/integration/support/globalSetup.ts"],
        setupFiles: ["tests/integration/support/setup.ts"],
        fileParallelism: false,
        testTimeout: 20_000,
        hookTimeout: 60_000,
    },
});
