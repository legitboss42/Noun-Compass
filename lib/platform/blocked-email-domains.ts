/**
 * Sign-ups with a NOUN school email address are not allowed. This matches the
 * noun/nou .edu domains (any TLD, e.g. noun.edu.ng, nou.edu.ng, noun.edu.com)
 * and any subdomain of them, case-insensitively.
 */
const BLOCKED_DOMAIN = /^(?:[a-z0-9-]+\.)*nou(?:n)?\.edu\.[a-z]{2,}$/;

export const BLOCKED_SIGNUP_EMAIL_MESSAGE =
  "School email addresses cannot be used to sign up. Please use your personal email address.";

export function isBlockedSignupEmail(email: string): boolean {
  const value = String(email ?? "").trim().toLowerCase();
  const at = value.lastIndexOf("@");
  if (at < 0) return false;
  const domain = value.slice(at + 1).replace(/\.$/, "");
  return BLOCKED_DOMAIN.test(domain);
}
