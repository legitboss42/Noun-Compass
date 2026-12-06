"use client";

import { useState } from "react";
import { changeEmailAddress } from "@/app/account/actions";
import { BLOCKED_SIGNUP_EMAIL_MESSAGE, isBlockedSignupEmail } from "@/lib/platform/blocked-email-domains";

export function ChangeEmailForm({ currentEmail }: { currentEmail: string }) {
  const [email, setEmail] = useState("");
  const blocked = isBlockedSignupEmail(email);
  return (
    <section id="change-email" aria-labelledby="change-email-title">
      <h2 id="change-email-title">Change email address</h2>
      <p>Your account email is <strong>{currentEmail}</strong>. Enter a new personal email address and we will send a confirmation message to it. Your saved plans and progress stay with your account.</p>
      <form action={changeEmailAddress} className="platform-form">
        <label>
          New email address
          <input name="newEmail" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} aria-invalid={blocked} />
          {blocked ? <span role="alert" className="form-message form-message-error">{BLOCKED_SIGNUP_EMAIL_MESSAGE}</span> : null}
        </label>
        <button className="button" type="submit" disabled={blocked}>Send confirmation</button>
      </form>
    </section>
  );
}
