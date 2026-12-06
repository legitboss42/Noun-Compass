import { normalizeNewsletterEmail } from "@/lib/newsletter";
import { BLOCKED_SIGNUP_EMAIL_MESSAGE, isBlockedSignupEmail } from "@/lib/platform/blocked-email-domains";

export type EmailChangeResult = { ok: true; email: string } | { ok: false; message: string };

/** Validates a requested new account email: well-formed, not a blocked school domain, not unchanged. */
export function validateEmailChange(currentEmail: string, requested: string): EmailChangeResult {
  let email: string;
  try {
    email = normalizeNewsletterEmail(requested);
  } catch {
    return { ok: false, message: "Enter a valid email address." };
  }
  if (isBlockedSignupEmail(email)) return { ok: false, message: BLOCKED_SIGNUP_EMAIL_MESSAGE };
  if (email === String(currentEmail ?? "").trim().toLowerCase()) {
    return { ok: false, message: "That is already the email address on your account." };
  }
  return { ok: true, email };
}
