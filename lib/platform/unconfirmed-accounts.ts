import "server-only";

import { addContactToBrevoList, removeContactFromBrevoList } from "@/lib/newsletter";
import type { createAdminClient } from "@/lib/supabase/admin";

type AdminClient = NonNullable<ReturnType<typeof createAdminClient>>;

/** Off until explicitly turned on, same convention as REENGAGEMENT_ENABLED:
 * this syncs people into an automated reminder sequence, so it should not
 * start the moment the code deploys. */
export function isUnconfirmedSyncEnabled(value: string | undefined) {
  return value === "true";
}

function listId() {
  const raw = Number(process.env.BREVO_UNCONFIRMED_LIST_ID);
  return Number.isSafeInteger(raw) && raw > 0 ? raw : null;
}

/**
 * Called right after a successful signup. Records the sync attempt first so
 * a duplicate call (e.g. a retried request) does not re-add the same user,
 * then adds them to the Brevo "Unconfirmed Accounts" list so the reminder
 * automation picks them up as a fresh "contact added to list" event.
 */
export async function syncNewUnconfirmedSignup(admin: AdminClient, userId: string, email: string) {
  const id = listId();
  if (!id || !isUnconfirmedSyncEnabled(process.env.UNCONFIRMED_ACCOUNT_SYNC_ENABLED)) return;

  const { error } = await admin
    .from("unconfirmed_account_brevo_syncs")
    .insert({ user_id: userId, email });
  // 23505 = already recorded (duplicate signup call); do not re-add to Brevo.
  if (error) {
    if (error.code === "23505") return;
    throw error;
  }
  await addContactToBrevoList(email, id);
}

/** Catches any unconfirmed account the inline signup sync missed, plus the
 * one-time backfill of accounts that existed before this sync shipped. */
export async function syncPendingUnconfirmedAccounts(admin: AdminClient, limit = 100) {
  const id = listId();
  if (!id || !isUnconfirmedSyncEnabled(process.env.UNCONFIRMED_ACCOUNT_SYNC_ENABLED)) {
    return { checked: 0, synced: 0 };
  }

  const { data, error } = await admin.rpc("select_unsynced_unconfirmed_accounts", { p_limit: limit });
  if (error) throw error;
  const candidates = (data ?? []) as { user_id: string; email: string | null }[];
  let synced = 0;
  for (const candidate of candidates) {
    if (!candidate.email) continue;
    try {
      await syncNewUnconfirmedSignup(admin, candidate.user_id, candidate.email);
      synced += 1;
    } catch {
      // Leave it unrecorded so the next run retries this candidate.
    }
  }
  return { checked: candidates.length, synced };
}

/** Removes anyone who has since confirmed their email from the Brevo list,
 * so the reminder sequence stops nudging someone who already verified. */
export async function removeConfirmedAccountsFromBrevo(admin: AdminClient, limit = 100) {
  const id = listId();
  if (!id || !isUnconfirmedSyncEnabled(process.env.UNCONFIRMED_ACCOUNT_SYNC_ENABLED)) {
    return { checked: 0, removed: 0 };
  }

  const { data, error } = await admin.rpc("select_confirmed_accounts_to_unsync", { p_limit: limit });
  if (error) throw error;
  const candidates = (data ?? []) as { user_id: string; email: string | null }[];
  let removed = 0;
  for (const candidate of candidates) {
    if (!candidate.email) continue;
    try {
      await removeContactFromBrevoList(candidate.email, id);
      await admin
        .from("unconfirmed_account_brevo_syncs")
        .update({ removed_at: new Date().toISOString() })
        .eq("user_id", candidate.user_id);
      removed += 1;
    } catch {
      // Leave removed_at null so the next run retries this candidate.
    }
  }
  return { checked: candidates.length, removed };
}
