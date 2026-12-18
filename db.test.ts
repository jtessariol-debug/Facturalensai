import { test, expect } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import { empty, item, transaction, purchase, sample, sell } from "./app/core";
test("aislamiento, atomicidad y control de versiones", async () => {
  const db = new PGlite(),
    a = "11111111-1111-4111-8111-111111111111",
    b = "22222222-2222-4222-8222-222222222222";
  try {
    await db.exec(
      `create role authenticated;create role anon;create schema auth;grant usage on schema auth to authenticated;create table auth.users(id uuid primary key);insert into auth.users values ('${a}'),('${b}');create function auth.uid() returns uuid language sql as $$select current_setting('request.uid')::uuid$$;`,
    );
    await db.exec(readFileSync("supabase/migrations/001_erp.sql", "utf8"));
    await db.exec(
      readFileSync("supabase/migrations/003_novahogar.sql", "utf8"),
    );
    await db.exec(`set role authenticated;set request.uid='${a}';`);
    const save = (s: object) =>
      db.query("select lens_commit($1::jsonb)", [JSON.stringify(s)]);
    const f = sample();
    f.lines.forEach((l) => (l.link = l.sku));
    const d = transaction(empty("A"), a, "Registro", (s) => {
      s.products = f.lines.map((l) => item(l.sku, l.name, 1000));
      s.products[0].extra.Serie = "Sí";
      purchase(s, f, "Principal", a);
    });
    await save(d);
    await expect(save(d)).rejects.toThrow();
    const next = transaction(d, a, "Venta", (s) =>
      sell(
        s,
        [{ sku: "NH-001", serial: "FAC001-NH-001-1", n: 1, discount: 0 }],
        "Principal",
        "",
        "Efectivo",
        0,
        a,
      ),
    );
    await save(next);
    await expect(
      save(
        transaction(next, a, "duplicate", (s) => {
          s.serials[1].code = s.serials[0].code;
        }),
      ),
    ).rejects.toThrow(/duplicate serial/);
    const bad = transaction(
      next,
      a,
      "Error",
      (s) => s.products[0].stock.Principal++,
    );
    await expect(save(bad)).rejects.toThrow();
    expect(
      (
        await db.query(
          "select stock from lens.inventory_balances where sku='NH-001'",
        )
      ).rows,
    ).toEqual([{ stock: 9 }]);
    await db.exec(`set request.uid='${b}';`);
    for (const table of [
      "public.lens_spaces",
      "lens.inventory_balances",
      "lens.invoices",
      "lens.serial_numbers",
    ])
      expect((await db.query("select * from " + table)).rows).toEqual([]);
  } finally {
    await db.close();
  }
}, 60000);
