import { getChatGPTUser } from "./chatgpt-auth";
import { PlannerApp } from "./planner-app";

export const dynamic = "force-dynamic";

export default async function Home() {
  const user = await getChatGPTUser();

  return (
    <PlannerApp
      user={
        user
          ? { email: user.email, displayName: user.displayName }
          : null
      }
    />
  );
}
