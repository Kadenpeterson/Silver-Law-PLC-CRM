#!/usr/bin/env npx tsx
/**
 * Run once to create the first admin user:
 *   npx tsx scripts/create-admin.ts
 */
import { PrismaLibSql } from "@prisma/adapter-libsql";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import path from "path";
import readline from "readline";

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const ask = (q: string): Promise<string> =>
  new Promise((r) => rl.question(q, r));

async function main() {
  const dbUrl = process.env.DATABASE_URL ?? `file:${path.join(process.cwd(), "prisma", "dev.db")}`;
  const url = dbUrl.startsWith("file:") ? dbUrl : `file:${dbUrl}`;

  const adapter = new PrismaLibSql({ url });
  const prisma = new PrismaClient({ adapter });

  console.log("\n=== Silver Law PLC CRM — Create Admin User ===\n");

  const name = await ask("Full name: ");
  const email = await ask("Email: ");
  const password = await ask("Password (min 6 chars): ");
  rl.close();

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    console.error("Error: A user with that email already exists.");
    process.exit(1);
  }

  const hashed = await bcrypt.hash(password, 12);
  const user = await prisma.user.create({
    data: { name, email, password: hashed, role: "ADMIN" },
    select: { id: true, name: true, email: true, role: true },
  });

  console.log("\n✓ Admin user created:", user);
  console.log("\nYou can now log in at http://localhost:3000/login");

  await prisma.$disconnect();
}

main().catch((e) => { console.error(e); process.exit(1); });
