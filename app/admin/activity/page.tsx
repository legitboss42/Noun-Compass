import { requirePermission } from "@/lib/platform/admin-auth";
import { classifyActivity, type ActivityStatus } from "@/lib/platform/user-activity";
import { createAdminClient } from "@/lib/supabase/admin";

type Row = { user_id: string; email: string; display_name: string | null; last_activity: string | null };

const labels: Record<ActivityStatus, string> = {
  active: "Active (last 7 days)",
  cooling: "Cooling (8 to 30 days)",
  inactive: "Inactive (over 30 days)",
};

export default async function ActivityPage() {
  await requirePermission("users.read", "/admin/activity");
  const admin = createAdminClient();
  const { data, error } = admin
    ? await admin.rpc("admin_user_activity")
    : { data: [], error: new Error("Database is not configured.") };
  const rows = (data ?? []) as Row[];
  const groups = (Object.keys(labels) as ActivityStatus[]).map((status) => ({
    status,
    users: rows.filter((row) => classifyActivity(row.last_activity) === status),
  }));

  return (
    <>
      <header className="platform-heading"><div><span className="eyebrow">Verified users</span><h1>Activity</h1></div></header>
      {error ? <p className="form-message form-message-error" role="alert">Activity could not be loaded.</p> : null}
      <p>{groups.map(({ status, users }) => `${labels[status]}: ${users.length}`).join(" · ")}</p>
      {groups.map(({ status, users }) => (
        <section key={status} className="platform-panel">
          <h2>{labels[status]}</h2>
          {users.length === 0 ? <p>No users.</p> : (
            <ul>
              {users.map((user) => (
                <li key={user.user_id}>
                  <strong>{user.display_name || "Name not set"}</strong> · {user.email} · {user.last_activity ? user.last_activity.slice(0, 10) : "never"}
                </li>
              ))}
            </ul>
          )}
        </section>
      ))}
    </>
  );
}
