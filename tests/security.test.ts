
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const walk = (d: string): string[] =>
  readdirSync(d).flatMap((f) => {
    const p = join(d, f);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });

const sql = readFileSync("supabase/migrations/0001_schema.sql", "utf8");

describe("secrets", () => {
  it("no real API keys are hard-coded in shipped code or config", () => {
    for (const f of [
      ...walk("src"),
      ...walk("public"),
      ".env.example",
      "index.html",
      "package.json",
    ]) {
      const t = readFileSync(f, "utf8");

      expect(t, f).not.toMatch(
        /sb_secret_[\w-]{16,}|sb_publishable_[\w-]{16,}|eyJ[\w-]{20,}\.[\w-]{20,}\.[\w-]{10,}/
      );
    }
  });

  it("env files are git-ignored", () => {
    expect(readFileSync(".gitignore", "utf8")).toMatch(/^\.env$/m);
  });

  it("no real .env.local is packaged", () => {
    const packagedFiles = walk("dist");
    expect(packagedFiles.some((f) => f.endsWith(".env.local"))).toBe(false);
  });
});

describe("database rules", () => {
  it("every table has row level security", () => {
    const tables = [...sql.matchAll(/create table public\.(\w+)/g)].map(
      (m) => m[1]
    );

    expect(tables.length).toBeGreaterThan(4);

    for (const t of tables) {
      expect(sql, t).toMatch(
        new RegExp(`alter table public\\.${t} enable row level security`)
      );
    }
  });

  it("every security definer function pins its search_path", () => {
    expect(sql.match(/security definer/g)?.length).toBe(
      sql.match(/set search_path = public/g)?.length
    );
  });

  it("visitors get no direct write access to reactions", () => {
    expect(sql).not.toMatch(/on public\.reactions for (insert|update|all)/);
  });

  it("only admins may write storage objects", () => {
    expect(
      sql.match(
        /on storage\.objects for (insert|update|delete)[^;]*is_admin\(\)/g
      )?.length
    ).toBe(3);
  });
});
