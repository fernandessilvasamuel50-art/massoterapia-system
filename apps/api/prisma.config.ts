import "dotenv/config";
import { defineConfig } from "prisma/config";

const cliDatabaseUrl = process.env.DIRECT_URL ?? process.env.DATABASE_URL;

if (!cliDatabaseUrl) {
  throw new Error("Configure DIRECT_URL ou DATABASE_URL antes de executar comandos Prisma.");
}

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts"
  },
  datasource: {
    url: cliDatabaseUrl
  }
});
