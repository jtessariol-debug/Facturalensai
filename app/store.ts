import { openDB } from "idb";
import { createClient } from "@supabase/supabase-js";
import { State, seed, empty, check } from "./core";
const url = process.env.NEXT_PUBLIC_SUPABASE_URL,
  key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
export const cloud = url && key ? createClient(url, key) : null;
const db = () =>
  openDB("facturalens", 1, {
    upgrade(d) {
      d.createObjectStore("states");
      d.createObjectStore("files");
    },
  });
export const remote = (id: string) => !["demo", "local"].includes(id);
export async function load(id: string): Promise<State> {
  if (remote(id)) {
    const { data, error } = await cloud!
      .from("lens_spaces")
      .select("data")
      .eq("owner", id)
      .maybeSingle();
    if (error) throw Error("Configura la migración de Supabase");
    return { ...empty("Mi empresa"), ...data?.data };
  }
  const local = await db();
  return {
    ...empty("Mi empresa"),
    ...((await local.get("states", id === "demo" ? "hogar" : id)) ||
      (id === "demo" ? seed() : {})),
  };
}
export async function save(id: string, s: State) {
  if (remote(id)) {
    const { error } = await cloud!.rpc("lens_commit", { payload: s });
    check(
      !error,
      "No se guardó. Comprueba permisos o recarga por cambios concurrentes.",
    );
    return;
  }
  if (id === "demo") id = "hogar";
  const local = await db(),
    tx = local.transaction("states", "readwrite"),
    last = await tx.store.get(id);
  check(
    (last?.rev || 0) === s.rev - 1,
    "Hay cambios pendientes en otra pestaña. Recarga la página.",
  );
  await tx.store.put(s, id);
  await tx.done;
}
export async function upload(id: string, file: File) {
  const hash = Array.from(
    new Uint8Array(
      await crypto.subtle.digest("SHA-256", await file.arrayBuffer()),
    ),
    (v) => v.toString(16).padStart(2, "0"),
  ).join("");
  const path = id + "/" + hash;
  if (remote(id)) {
    const { error } = await cloud!.storage
      .from("lens-private")
      .upload(path, file);
    check(
      !error || error.message.includes("already exists"),
      "No se pudo guardar el documento",
    );
  } else await (await db()).put("files", file, path);
  return hash;
}
export async function view(id: string, hash: string) {
  const path = id + "/" + hash;
  if (remote(id)) {
    const { data, error } = await cloud!.storage
      .from("lens-private")
      .createSignedUrl(path, 300);
    check(data && !error, "Archivo no disponible");
    return data.signedUrl;
  }
  return URL.createObjectURL(await (await db()).get("files", path));
}
export async function ai(id: string, body: FormData) {
  const headers: Record<string, string> = {};
  if (id === "demo" && body.has("file")) headers["x-lens-demo"] = "invoice";
  if (remote(id))
    headers.authorization =
      "Bearer " + (await cloud!.auth.getSession()).data.session?.access_token;
  const res = await fetch("/api/ai", { method: "POST", headers, body });
  const r = await res.json();
  check(res.ok, r.error || "Error de IA");
  return r;
}
