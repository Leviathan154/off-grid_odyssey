import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { AuthForm } from "@/components/AccountForms";

export const metadata: Metadata = { title: "Log in" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { next } = await searchParams;
  const user = await getCurrentUser();
  if (user) redirect(`/u/${user.username}`);

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-10">
      <div className="paper relative rounded-sm p-6 shadow-[0_15px_35px_rgba(0,0,0,.5)] sm:p-8">
        <span className="tape -top-3 left-1/2 -translate-x-1/2" />
        <p className="text-center font-typewriter text-xs uppercase tracking-[0.35em] text-ink/50">LLC · Personnel file</p>
        <h1 className="mb-6 mt-1 text-center font-classical text-2xl font-black tracking-[0.15em] text-ink">Detective Access</h1>
        <AuthForm next={typeof next === "string" ? next : undefined} />
      </div>
    </main>
  );
}
