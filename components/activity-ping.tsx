"use client";

import { useEffect } from "react";

const KEY = "nc-activity-ping";

/** Pings once per day per browser; only marks the day done when a signed-in visit was recorded. */
export function ActivityPing() {
  useEffect(() => {
    const today = new Date().toISOString().slice(0, 10);
    try {
      if (window.localStorage.getItem(KEY) === today) return;
    } catch {
      // Storage unavailable: still ping.
    }
    fetch("/api/activity/ping", { method: "POST" })
      .then((response) => response.json() as Promise<{ recorded?: boolean }>)
      .then((result) => {
        if (result.recorded) window.localStorage.setItem(KEY, today);
      })
      .catch(() => {});
  }, []);
  return null;
}
