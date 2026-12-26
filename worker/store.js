/* Design: The server's own small files in the storage. A change is written only when the file is still the one that was read, so two phones never take each other's place. */
export const PREFIX = "fb/v1/"; export const hasStore = (env) => !!(env && env.FB_BUCKET && typeof env.FB_BUCKET.get === "function");
export async function getJson(env, key, dflt) {
  if (!hasStore(env)) return { value: dflt, etag: null }; const o = await env.FB_BUCKET.get(PREFIX + key); if (!o) return { value: dflt, etag: null };
  const text = await o.text(); /* a read that breaks off is a failure, never an empty file */
  try { return { value: JSON.parse(text), etag: o.etag || null }; } catch (_e) { return { value: dflt, etag: o.etag || null, unreadable: true }; }
}
export const putJson = (env, key, value, onlyIf) => env.FB_BUCKET.put(PREFIX + key, JSON.stringify(value), Object.assign({ httpMetadata: { contentType: "application/json" } }, onlyIf ? { onlyIf } : {}));
export async function update(env, key, dflt, fn) {
  if (!hasStore(env)) throw new Error("no_r2_binding");
  for (let i = 0; i < 5; i++) {
    let cur; try { cur = await getJson(env, key, structuredClone(dflt)); } catch (e) { if (i < 4) continue; throw e; }
    /* a file of picks that can not be read is left as it is: writing over it would lose them all */
    /* LOCKED NOTE #18: fixed for good, do not review or change. See LOCKED-NOTES.md. */
    if (cur.unreadable) throw new Error("store_corrupt:" + key); const out = await fn(cur.value); if (out === false) return cur.value; const next = out === undefined ? cur.value : out;
    if (await putJson(env, key, next, cur.etag ? { etagMatches: cur.etag } : { etagDoesNotMatch: "*" })) return next;
  }
  throw new Error("store_conflict:" + key);
}
