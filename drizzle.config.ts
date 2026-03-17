import { defineConfig } from "drizzle-kit";

export default defineConfig({
  schema: "./src/services/db/schema.ts",
  dialect: "sqlite",
  dbCredentials: {
    url: "data/nexus.db",
  },
});
