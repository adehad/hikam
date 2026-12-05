import { describe, expect, test } from "bun:test";
import { adminCredentialSql } from "../scripts/admin-credential-sql.ts";
import { hashPassword, verifyPassword } from "./password.ts";

describe("password hashing", () => {
  test("verifies the original password and rejects others", async () => {
    const stored = await hashPassword("a long master password");
    expect(await verifyPassword("a long master password", stored)).toBe(true);
    expect(await verifyPassword("a long master passwort", stored)).toBe(false);
    expect(await verifyPassword("", stored)).toBe(false);
  });

  test("salts each hash", async () => {
    const a = await hashPassword("same password");
    const b = await hashPassword("same password");
    expect(a.salt).not.toBe(b.salt);
    expect(a.hash).not.toBe(b.hash);
  });
});

describe("adminCredentialSql", () => {
  test("never contains the password", async () => {
    const sql = await adminCredentialSql("a long master password", 0);
    expect(sql).not.toContain("a long master password");
    expect(sql).toContain("INSERT INTO admin_credential");
  });

  test("refuses a short password", async () => {
    await expect(adminCredentialSql("short", 0)).rejects.toThrow("at least");
  });
});
