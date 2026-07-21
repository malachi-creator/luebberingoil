"use client";

import { useState } from "react";
import { loginAction } from "@/app/actions";

export function LoginForm() {
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  return (
    <form
      className="form"
      action={async (fd) => {
        setPending(true);
        setError(null);
        const result = await loginAction(fd);
        if (result?.error) {
          setError(result.error);
          setPending(false);
        }
      }}
    >
      <div className="form-row">
        <label htmlFor="email">Email</label>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="username"
          placeholder="you@company.com"
        />
      </div>
      <div className="form-row">
        <label htmlFor="password">Password</label>
        <input
          id="password"
          name="password"
          type="password"
          required
          autoComplete="current-password"
          placeholder="Your password"
        />
      </div>
      {error ? <p className="error">{error}</p> : null}
      <button className="btn btn-lg" type="submit" disabled={pending}>
        {pending ? "Signing in…" : "Sign in"}
      </button>
      <p className="help-tip">
        Demo accounts: office / driver / admin @luebberingoil.com — password123
      </p>
    </form>
  );
}
