import { env } from "cloudflare:workers";

export const dynamic = "force-dynamic";

export async function GET() {
  const keyValue = Reflect.get(env, "OPENAI_API_KEY");
  const modelValue = Reflect.get(env, "OPENAI_MODEL");
  const connected = typeof keyValue === "string" && Boolean(keyValue.trim());
  return Response.json({
    connected,
    model: connected && typeof modelValue === "string" ? (modelValue.trim() || "gpt-5.6-luna") : undefined,
  });
}
