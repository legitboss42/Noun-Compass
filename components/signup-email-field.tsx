"use client";

import { useEffect, useId, useRef, useState } from "react";
import { BLOCKED_SIGNUP_EMAIL_MESSAGE, isBlockedSignupEmail } from "@/lib/platform/blocked-email-domains";

/**
 * Email input for the sign-up form. While the typed address is on a blocked
 * school domain it shows a message and disables the form's submit button.
 * The server action re-checks the address, so this is a usability layer only.
 */
export function SignupEmailField() {
  const [email, setEmail] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const messageId = useId();
  const blocked = isBlockedSignupEmail(email);

  useEffect(() => {
    const button = inputRef.current?.form?.querySelector<HTMLButtonElement>('button[type="submit"]');
    if (button) button.disabled = blocked;
  }, [blocked]);

  return (
    <label>
      Email address
      <input
        ref={inputRef}
        name="email"
        type="email"
        autoComplete="email"
        required
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        aria-invalid={blocked}
        aria-describedby={blocked ? messageId : undefined}
      />
      {blocked ? <span id={messageId} role="alert" className="form-message form-message-error">{BLOCKED_SIGNUP_EMAIL_MESSAGE}</span> : null}
    </label>
  );
}
