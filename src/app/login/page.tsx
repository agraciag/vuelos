import { redirect } from "next/navigation";
import { verifySession } from "@/lib/auth";
import { LoginForm } from "./form";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  if (await verifySession()) {
    redirect("/");
  }

  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="w-full max-w-sm rounded-lg border border-zinc-200 p-6 dark:border-zinc-800">
        <h1 className="mb-4 text-xl font-bold">Iniciar sesion</h1>
        <LoginForm />
      </div>
    </div>
  );
}
