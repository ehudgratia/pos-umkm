import { redirect } from "next/navigation";
import { resolveActiveBusiness } from "@/lib/businessAction/active";

export default async function HomePage() {
  const { active } = await resolveActiveBusiness();
  redirect(active ? "/kasir" : "/bisnis");
}
