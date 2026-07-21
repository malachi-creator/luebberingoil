"use client";

import { useState } from "react";
import { changePasswordAction } from "@/app/actions";

export function ChangePasswordForm() {
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [pending, setPending] = useState(false);

  return (
    <form
      className="form"
      action={async (fd) => {
        setPending(true);
        setError(null);
        setSuccess(false);
        const result = await changePasswordAction(fd);
        if (result.error) {
          setError(result.error);
          setPending(false);
          return;
        }
        setSuccess(true);
        setPending(false);
      }}
    >
      <div className="form-row">
        <label htmlFor="currentPassword">Current password</label>
        <input
          id="currentPassword"
          name="currentPassword"
          type="password"
          required
          autoComplete="current-password"
        />
      </div>
      <div className="form-row">
        <label htmlFor="newPassword">New password</label>
        <input
          id="newPassword"
          name="newPassword"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
        />
      </div>
      <div className="form-row">
        <label htmlFor="confirmPassword">Confirm new password</label>
        <input
          id="confirmPassword"
          name="confirmPassword"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
        />
      </div>
      {error ? <p className="error">{error}</p> : null}
      {success ? <p className="success">Password updated.</p> : null}
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Saving…" : "Change password"}
      </button>
    </form>
  );
}
