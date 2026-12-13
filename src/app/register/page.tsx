import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AuthForm } from "@/components/auth-form";
import { SiteShell } from "@/components/ui";
import { safeNextPath } from "@/lib/safe-next";
import { getOptionalUser } from "@/lib/users";

export const metadata: Metadata = {
  title: "Create your account · Star Legends",
};

async function Register({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const nextPath = safeNextPath((await searchParams).next);
  if (await getOptionalUser()) redirect(nextPath);
  return <AuthForm mode="register" nextPath={nextPath} />;
}

export default function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <SiteShell>
      <Suspense
        fallback={
          <p className="text-base leading-7 text-zinc-600 dark:text-zinc-400">
            Loading…
          </p>
        }
      >
        <Register searchParams={searchParams} />
      </Suspense>
    </SiteShell>
  );
}
