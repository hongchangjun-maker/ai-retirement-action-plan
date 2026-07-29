import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import test from "node:test";

const root = new URL("../", import.meta.url);

test("ships the AI retirement planner product surface", async () => {
  const [page, planner, data, layout, wrangler] = await Promise.all([
    readFile(new URL("app/page.tsx", root), "utf8"),
    readFile(new URL("app/planner-app.tsx", root), "utf8"),
    readFile(new URL("app/planner-data.ts", root), "utf8"),
    readFile(new URL("app/layout.tsx", root), "utf8"),
    readFile(new URL("wrangler.jsonc", root), "utf8"),
  ]);

  assert.match(page, /PlannerApp/);
  assert.match(planner, /나의 은퇴 대시보드/);
  assert.match(planner, /나답게 빛날 다음 장/);
  assert.match(planner, /현재 AI 가이드 기능이 연결되지 않았습니다/);
  assert.match(planner, /JSON 백업/);
  assert.match(planner, /PDF로 인쇄/);
  assert.match(data, /id:20/);
  assert.match(layout, /AI 은퇴 실행계획/);
  assert.match(wrangler, /"binding": "DB"/);
  await access(new URL("dist/server/index.js", root));
  await access(new URL("public/og.png", root));
  await access(new URL("public/brand-mark.svg", root));
  await access(new URL("public/images/retirement-ocean-lifestyle.webp", root));
});

test("keeps AI keys server-side and protects durable writes", async () => {
  const [coach, planRoute] = await Promise.all([
    readFile(new URL("app/api/ai/coach/route.ts", root), "utf8"),
    readFile(new URL("app/api/plan/route.ts", root), "utf8"),
  ]);
  assert.match(coach, /OPENAI_API_KEY/);
  assert.match(coach, /api\.openai\.com\/v1\/responses/);
  assert.match(coach, /store: false/);
  assert.match(planRoute, /getPublicSession/);
  assert.match(planRoute, /sameOrigin/);
  assert.match(planRoute, /MAX_PLAN_BYTES/);
});
