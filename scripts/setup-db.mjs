import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

const root = process.cwd();
const dbPath = path.join(root, "prisma", "dev.db");

if (fs.existsSync(dbPath)) {
  fs.rmSync(dbPath, { force: true });
}

const commands = [
  ["npx.cmd", ["prisma", "generate"]],
  ["npx.cmd", ["prisma", "db", "execute", "--file", "prisma/migrations/0001_init/migration.sql", "--schema", "prisma/schema.prisma"]],
  ["npx.cmd", ["tsx", "prisma/seed.ts"]],
];

for (const [command, args] of commands) {
  const result = spawnSync(command, args, {
    cwd: root,
    stdio: "inherit",
    shell: false,
  });

  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}
