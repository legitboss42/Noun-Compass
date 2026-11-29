import { AccountFormShell, FormMessage } from "@/components/account-form-shell";
import { safeInternalReturnPath } from "@/lib/platform/return-path";
import { resendConfirmationEmail } from "../actions";

export default async function ConfirmAccountPage({ searchParams }: { searchParams: Promise<{ error?: string; notice?: string; next?: string; email?: string }> }) {
  const params = await searchParams;
  const next = safeInternalReturnPath(params.next, "/dashboard/profile");
  return (
    <AccountFormShell title="Confirm your email" intro="Your account is created, but your email is not confirmed yet. Enter it below and we will send a new confirmation link.">
      <FormMessage error={params.error} notice={params.notice} />
      <form action={resendConfirmationEmail} className="platform-form">
        <input type="hidden" name="next" value={next} />
        <label>
          Email address
          <input name="email" type="email" autoComplete="email" defaultValue={params.email ?? ""} required />
        </label>
        <button className="button" type="submit">Resend confirmation email</button>
      </form>
    </AccountFormShell>
  );
}
