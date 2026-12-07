import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/platform/auth";
import { createAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Records that the signed-in user was seen. Anonymous visitors are ignored. */
export async function POST() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ recorded: false });
  const admin = createAdminClient();
  if (!admin) return NextResponse.json({ recorded: false });
  const { error } = await admin
    .from("user_activity")
    .upsert({ user_id: user.id, last_seen_at: new Date().toISOString() }, { onConflict: "user_id" });
  return NextResponse.json({ recorded: !error });
}
