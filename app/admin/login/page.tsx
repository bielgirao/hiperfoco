"use client";

import { useActionState } from "react";

import { login } from "@/lib/actions/auth";

export default function LoginPage() {
  const [error, action, pending] = useActionState(login, null);
  return (
    <main className="login">
      <form action={action} className="login-card">
        <p className="label">admin · hiperfoco.blog</p>
        <h1>Entrar</h1>
        <label className="field">
          <span>e-mail</span>
          <input name="email" type="email" autoComplete="username" required autoFocus />
        </label>
        <label className="field">
          <span>senha</span>
          <input name="password" type="password" autoComplete="current-password" required />
        </label>
        {error && <p className="form-error">{error}</p>}
        <button type="submit" className="btn btn-primary" disabled={pending}>
          {pending ? "entrando…" : "entrar"}
        </button>
      </form>
    </main>
  );
}
