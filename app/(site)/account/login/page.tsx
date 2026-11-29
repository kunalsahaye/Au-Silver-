import { redirect } from "next/navigation";
import AuthShell from "@/components/AuthShell";
import { AuthForm } from "@/components/AccountForms";
import { getCustomer, safeNext } from "@/lib/customers";

export const metadata = { title: "Sign in", robots: { index: false } };

export default async function Login({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const next = safeNext((await searchParams).next ?? "");
  if (await getCustomer()) redirect(next);
  return (
    <AuthShell eyebrow="Your account" title="Welcome back" intro="Sign in to see your orders, keep your delivery details and check out faster.">
      <AuthForm mode="signin" next={next} />
      <p className="mt-8 border-t border-ink/10 pt-6 text-xs leading-relaxed opacity-60">Forgotten your password? Write to us from the Contact page with the email you signed up with and we&apos;ll help you back in.</p>
    </AuthShell>
  );
}
