import { rm } from "node:fs/promises";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const scope = process.argv[2] ?? "all";

const targetsByScope = {
  all: [
    "apps/web/.next",
    "apps/web/tsconfig.tsbuildinfo",
    "apps/api/dist",
    "packages/shared/dist"
  ],
  web: ["apps/web/.next", "apps/web/tsconfig.tsbuildinfo"],
  api: ["apps/api/dist"],
  shared: ["packages/shared/dist"]
};

const targets = targetsByScope[scope];

if (!targets) {
  console.error(`Escopo de limpeza invalido: ${scope}`);
  process.exit(1);
}

await Promise.all(
  targets.map((target) =>
    rm(resolve(root, target), {
      recursive: true,
      force: true
    })
  )
);
