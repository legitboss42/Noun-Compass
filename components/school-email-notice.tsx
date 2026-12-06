import Link from "next/link";
import { isBlockedSignupEmail } from "@/lib/platform/blocked-email-domains";

/** Shown to signed-in students whose account email is a NOUN school address. */
export function SchoolEmailNotice({ email }: { email?: string | null }) {
  if (!email || !isBlockedSignupEmail(email)) return null;
  return (
    <p className="form-message form-message-error" role="alert">
      Your account uses a school email address, which NounCompass no longer accepts. Please switch to a personal email address. Your saved plans and progress stay with your account.{" "}
      <Link href="/dashboard/profile#change-email">Change my email</Link>
    </p>
  );
}
