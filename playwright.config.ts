import { defineConfig } from "@playwright/test";
export default defineConfig({
  expect: { timeout: 15000 },
  timeout: 60000,
  testDir: "./e2e",
  use: { channel: process.env.PJR_EDGE ? "msedge" : undefined, baseURL: "http://127.0.0.1:4173" },
  webServer: {
    command: "node e2e/server.mjs",
    url: "http://127.0.0.1:4173/admin/login",
    env: {
      VITE_SUPABASE_URL: "http://127.0.0.1:54321",
      VITE_SUPABASE_PUBLISHABLE_KEY: "local-test",
    },
    timeout: 120000,
  },
});
