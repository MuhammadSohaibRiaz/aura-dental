"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { getBrowserClient } from "@/lib/supabase/browser";

export function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(
    params.get("error") === "not-allowed"
      ? "This account is not on the admin list. Ask the owner to add your email."
      : null,
  );

  return (
    <form
      className="mt-6 space-y-4"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        setError(null);
        const supabase = getBrowserClient();
        const { error: err } = await supabase.auth.signInWithPassword({ email, password });
        if (err) {
          setError(
            err.message === "Invalid login credentials" ? "Wrong email or password." : err.message,
          );
          setBusy(false);
          return;
        }
        router.replace("/admin");
        router.refresh();
      }}
    >
      <div>
        <label htmlFor="admin-email" className="text-sm font-medium text-steel-800">
          Email
        </label>
        <input
          id="admin-email"
          type="email"
          autoComplete="username"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="mt-1 h-11 w-full rounded-lg border border-steel-300 px-3 text-base focus:border-accent-600 focus:outline-none"
        />
      </div>
      <div>
        <label htmlFor="admin-password" className="text-sm font-medium text-steel-800">
          Password
        </label>
        <input
          id="admin-password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="mt-1 h-11 w-full rounded-lg border border-steel-300 px-3 text-base focus:border-accent-600 focus:outline-none"
        />
      </div>
      {error ? (
        <p role="alert" className="text-sm text-deal">
          {error}
        </p>
      ) : null}
      <button
        type="submit"
        disabled={busy}
        className="h-11 w-full rounded-full bg-accent-700 font-semibold text-white hover:bg-accent-800 disabled:opacity-60"
      >
        {busy ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
