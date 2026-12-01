"use client";

import { useActionState } from "react";

import { changePassword } from "@/lib/actions/account";

export default function AccountPage() {
  const [state, action, pending] = useActionState(changePassword, null);
  return (
    <div className="admin-list admin-narrow">
      <div className="admin-list-head">
        <div>
          <p className="label">conta</p>
          <h1>Trocar senha</h1>
        </div>
      </div>
      <form action={action} className="admin-form" key={state?.ok ? "ok" : "form"}>
        <label className="field">
          <span>senha atual</span>
          <input name="current" type="password" autoComplete="current-password" required />
        </label>
        <label className="field">
          <span>nova senha (mín. 10 caracteres)</span>
          <input name="next" type="password" autoComplete="new-password" minLength={10} required />
        </label>
        <label className="field">
          <span>confirmar nova senha</span>
          <input name="confirm" type="password" autoComplete="new-password" minLength={10} required />
        </label>
        {state?.error && <p className="form-error">{state.error}</p>}
        {state?.ok && <p className="saved">senha trocada ✓</p>}
        <button type="submit" className="btn btn-primary" disabled={pending}>
          {pending ? "salvando…" : "trocar senha"}
        </button>
      </form>
    </div>
  );
}
