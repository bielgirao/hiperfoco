"use client";

import { useActionState, useState } from "react";

import { Markdown } from "@/components/Markdown";
import { saveAboutContent, saveHomeContent, type ContentState } from "@/lib/actions/content";
import type { AboutContent, HomeContent } from "@/lib/content";

function Status({ state, pending }: { state: ContentState; pending: boolean }) {
  return (
    <div className="content-status">
      {state?.error && <span className="form-error">{state.error}</span>}
      {state?.ok && !pending && <span className="saved">salvo ✓</span>}
      <button type="submit" className="btn btn-primary" disabled={pending}>
        {pending ? "salvando…" : "salvar"}
      </button>
    </div>
  );
}

export function HomeForm({ initial }: { initial: HomeContent }) {
  const [state, action, pending] = useActionState(saveHomeContent, null);
  const [v, setV] = useState(initial);
  return (
    <form action={action} className="content-card">
      <div className="content-card-head">
        <div>
          <p className="label">home · topo</p>
          <p className="mono-xs">O texto que abre a página inicial, antes da lista de textos.</p>
        </div>
        <Status state={state} pending={pending} />
      </div>
      <div className="content-grid">
        <div className="admin-form">
          <label className="field">
            <span>rótulo pequeno</span>
            <input name="label" value={v.label} onChange={(e) => setV({ ...v, label: e.target.value })} />
          </label>
          <label className="field">
            <span>título</span>
            <textarea name="title" rows={3} value={v.title} onChange={(e) => setV({ ...v, title: e.target.value })} required />
          </label>
          <label className="field">
            <span>parágrafo (markdown simples: **negrito**, [link](url))</span>
            <textarea name="lead" rows={6} value={v.lead} onChange={(e) => setV({ ...v, lead: e.target.value })} />
          </label>
        </div>
        <div className="content-preview" aria-label="Prévia">
          <p className="label">{v.label}</p>
          <h1 className="content-preview-title">{v.title}</h1>
          <div className="lead">
            <Markdown source={v.lead} />
          </div>
        </div>
      </div>
    </form>
  );
}

export function AboutForm({ initial }: { initial: AboutContent }) {
  const [state, action, pending] = useActionState(saveAboutContent, null);
  const [v, setV] = useState(initial);
  return (
    <form action={action} className="content-card">
      <div className="content-card-head">
        <div>
          <p className="label">página sobre</p>
          <p className="mono-xs">Aparece em /sobre. O corpo aceita o mesmo markdown dos textos.</p>
        </div>
        <Status state={state} pending={pending} />
      </div>
      <div className="content-grid">
        <div className="admin-form">
          <label className="field">
            <span>rótulo pequeno</span>
            <input name="label" value={v.label} onChange={(e) => setV({ ...v, label: e.target.value })} />
          </label>
          <label className="field">
            <span>título</span>
            <textarea name="title" rows={2} value={v.title} onChange={(e) => setV({ ...v, title: e.target.value })} required />
          </label>
          <label className="field">
            <span>texto (markdown)</span>
            <textarea
              name="body"
              rows={14}
              className="mono-area"
              value={v.body}
              onChange={(e) => setV({ ...v, body: e.target.value })}
            />
          </label>
        </div>
        <div className="content-preview" aria-label="Prévia">
          <p className="label">{v.label}</p>
          <h1 className="content-preview-title">{v.title}</h1>
          <div className="prose">
            <Markdown source={v.body} />
          </div>
        </div>
      </div>
    </form>
  );
}
