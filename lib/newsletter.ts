export type NewsletterSubscription = {
  email: string;
  source: string;
  consentVersion: string;
};

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const submissionBuckets = new Map<string, number[]>();

export function normalizeNewsletterEmail(value: unknown) {
  if (typeof value !== "string") throw new Error("Enter a valid email address.");
  const email = value.trim().toLowerCase();
  if (email.length > 254 || !emailPattern.test(email)) throw new Error("Enter a valid email address.");
  return email;
}

export function enforceNewsletterRateLimit(identifier: string, now = Date.now()) {
  const windowMs = 10 * 60 * 1000;
  const attempts = (submissionBuckets.get(identifier) ?? []).filter((attempt) => now - attempt < windowMs);
  if (attempts.length >= 5) throw new Error("Too many signup attempts. Please try again later.");
  attempts.push(now);
  submissionBuckets.set(identifier, attempts);
}

export async function syncSubscriberToBrevo(email: string) {
  const listId = Number(process.env.BREVO_NEWSLETTER_LIST_ID);
  if (!Number.isSafeInteger(listId) || listId <= 0) return { configured: false, synced: false };
  return addContactToBrevoList(email, listId);
}

/**
 * Generic add-to-list used by any Brevo list sync (newsletter, lifecycle
 * lists like unconfirmed accounts). `updateEnabled: true` means re-adding a
 * contact who already exists just adds the new listId rather than erroring.
 */
export async function addContactToBrevoList(email: string, listId: number) {
  const apiKey = process.env.BREVO_API_KEY;
  if (!apiKey) return { configured: false, synced: false };

  const response = await fetch("https://api.brevo.com/v3/contacts", {
    method: "POST",
    headers: {
      accept: "application/json",
      "api-key": apiKey,
      "content-type": "application/json",
    },
    body: JSON.stringify({ email, listIds: [listId], updateEnabled: true }),
    cache: "no-store",
  });

  if (!response.ok) throw new Error(`Brevo contact sync failed with status ${response.status}.`);
  return { configured: true, synced: true };
}

/** Removes a contact from one list without touching their other list memberships. */
export async function removeContactFromBrevoList(email: string, listId: number) {
  const apiKey = process.env.BREVO_API_KEY;
  if (!apiKey) return { configured: false, removed: false };

  const response = await fetch(`https://api.brevo.com/v3/contacts/lists/${listId}/contacts/remove`, {
    method: "POST",
    headers: {
      accept: "application/json",
      "api-key": apiKey,
      "content-type": "application/json",
    },
    body: JSON.stringify({ emails: [email] }),
    cache: "no-store",
  });

  // Brevo returns 400/404-style "contact not in list" errors for a contact
  // that was never added or already removed; treat that as success, not a
  // failure, since the end state (not on the list) is what we want.
  if (!response.ok && response.status !== 400 && response.status !== 404) {
    throw new Error(`Brevo list removal failed with status ${response.status}.`);
  }
  return { configured: true, removed: true };
}
