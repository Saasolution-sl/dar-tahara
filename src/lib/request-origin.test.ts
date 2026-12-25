import assert from "node:assert/strict";
import { test } from "node:test";
import { NextRequest } from "next/server";
import { publicOrigin } from "./request-origin";
import { isSameOrigin } from "./request-security";

const env = process.env as Record<string, string | undefined>;
function withEnv(values: Record<string, string | undefined>, run: () => void) {
  const before = Object.fromEntries(Object.keys(values).map((k) => [k, env[k]]));
  const set = (v: Record<string, string | undefined>) => {
    for (const [k, x] of Object.entries(v)) { if (x === undefined) delete env[k]; else env[k] = x; }
  };
  set(values);
  try { run(); } finally { set(before); }
}
const own = { NODE_ENV: "production", VERCEL: undefined, NEXT_PUBLIC_SITE_URL: "https://www.dartahara.com/" };
const internal = (origin?: string) =>
  new NextRequest("https://0.0.0.0:3000/api/auth/login", { method: "POST", headers: origin ? { origin } : {} });

test("own server: the configured address is used, not the internal one", () => {
  withEnv(own, () => assert.equal(publicOrigin(internal()), "https://www.dartahara.com"));
});

test("own server: only the public address counts as same origin", () => {
  withEnv(own, () => {
    assert.equal(isSameOrigin(internal("https://www.dartahara.com")), true);
    assert.equal(isSameOrigin(internal("https://evil.example")), false);
    assert.equal(isSameOrigin(internal("https://0.0.0.0:3000")), false);
    assert.equal(isSameOrigin(internal("null")), false);
    assert.equal(isSameOrigin(internal()), false);
  });
});

test("Vercel and development keep using the address of the request", () => {
  const preview = new NextRequest("https://preview.example/api/auth/login", { headers: { origin: "https://preview.example" } });
  withEnv({ ...own, VERCEL: "1" }, () => {
    assert.equal(publicOrigin(preview), "https://preview.example");
    assert.equal(isSameOrigin(preview), true);
  });
  withEnv({ ...own, NODE_ENV: "development" }, () => assert.equal(publicOrigin(preview), "https://preview.example"));
});

test("a broken setting falls back to the request", () => {
  withEnv({ ...own, NEXT_PUBLIC_SITE_URL: "not a url" }, () => assert.equal(publicOrigin(internal()), "https://0.0.0.0:3000"));
});
