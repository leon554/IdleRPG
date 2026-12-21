import { defineConfig } from "vitest/config";

export default defineConfig({
    test: {
        include: ["tests/**/*.test.ts"],
        exclude: ["tests/integration/**"],
        env: {
            DATABASE_URL: "postgres://unit-tests:unused@127.0.0.1:1/unit-tests",
            CODE_SECRET: "unit-test-secret",
            LOG_LEVEL: "silent",
            RESEND_API_KEY: "",
            EMAIL_FROM: "",
        },
    },
});
