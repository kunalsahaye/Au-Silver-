import { redirect } from "next/navigation";
import AuthShell from "@/components/AuthShell";
import { AuthForm } from "@/components/AccountForms";
import { getCustomer, safeNext } from "@/lib/customers";

export const metadata = { title: "Create an account", robots: { index: false } };

export default async function Signup({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const next = safeNext((await searchParams).next ?? "");
  if (await getCustomer()) redirect(next);
  return (
    <AuthShell eyebrow="Join us" title="Create an account" intro="Keep track of every order, save your address for next time, and check out in a few taps. You can always shop as a guest too.">
      <AuthForm mode="signup" next={next} />
    </AuthShell>
  );
}
