import { env } from "cloudflare:workers";

export const dynamic = "force-dynamic";

type RuntimeEnv = {
  OPENAI_API_KEY?: string;
  OPENAI_MODEL?: string;
};

export async function GET() {
  const runtime = env as unknown as RuntimeEnv;
  const connected = Boolean(runtime.OPENAI_API_KEY?.trim());
  return Response.json({
    connected,
    model: connected ? (runtime.OPENAI_MODEL?.trim() || "gpt-5.6-luna") : undefined,
  });
}
