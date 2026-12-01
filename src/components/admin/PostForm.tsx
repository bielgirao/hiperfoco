"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef, useState } from "react";

import { Markdown } from "@/components/Markdown";
import { deletePost, savePost } from "@/lib/actions/posts";
import { countWords, readingMinutes, slugify } from "@/lib/text";

type PostInput = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  tags: string;
  status: "draft" | "published";
  publishedAt: string; // ISO ou ""
};

const EMPTY: Omit<PostInput, "id"> = {
  title: "",
  slug: "",
  excerpt: "",
  content: "",
  tags: "",
  status: "draft",
  publishedAt: "",
};

/** ISO -> valor de <input type="datetime-local"> no fuso do navegador */
function toLocalInput(iso: string) {
  if (!iso) return "";
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

const SNIPPETS = {
  tangente: "\n\n> [!tangente] Escreva a tangente aqui.\n\n",
  citacao: "\n\n> Uma frase que merece moldura.\n>\n> — quem disse\n\n",
  checklist: "\n\n- [x] feito\n- [ ] ainda não\n\n",
  secao: "\n\n## Nova seção\n\n",
};

export function PostForm({ post, saved }: { post?: PostInput; saved?: boolean }) {
  const initial = post ?? { id: "", ...EMPTY };
  const [state, action, pending] = useActionState(savePost, null);
  const [title, setTitle] = useState(initial.title);
  const [slug, setSlug] = useState(initial.slug);
  const [slugTouched, setSlugTouched] = useState(Boolean(post));
  const [content, setContent] = useState(initial.content);
  const [status, setStatus] = useState(initial.status);
  const [publishedLocal, setPublishedLocal] = useState(toLocalInput(initial.publishedAt));
  const [view, setView] = useState<"split" | "write" | "preview">("split");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [dirty, setDirty] = useState(false);
  const textRef = useRef<HTMLTextAreaElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const errors = state?.fieldErrors ?? {};
  const words = countWords(content);

  // Cmd/Ctrl+S salva
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "s") {
        e.preventDefault();
        formRef.current?.requestSubmit();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Aviso ao sair com alterações não salvas
  useEffect(() => {
    if (!dirty) return;
    const onBefore = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", onBefore);
    return () => window.removeEventListener("beforeunload", onBefore);
  }, [dirty]);

  function insert(text: string) {
    const el = textRef.current;
    if (!el) return;
    const { selectionStart: s, selectionEnd: e } = el;
    const next = content.slice(0, s) + text + content.slice(e);
    setContent(next);
    setDirty(true);
    requestAnimationFrame(() => {
      el.focus();
      el.selectionStart = el.selectionEnd = s + text.length;
    });
  }

  async function upload(file: File) {
    setUploading(true);
    setUploadError(null);
    try {
      const body = new FormData();
      body.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Falha no upload.");
      insert(`\n\n![${file.name.replace(/\.[^.]+$/, "")}](${data.url})\n\n`);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Falha no upload.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <form ref={formRef} action={action} className="editor" onInput={() => setDirty(true)} onSubmit={() => setDirty(false)}>
      <input type="hidden" name="id" value={initial.id} />
      <input type="hidden" name="content" value={content} />
      <input type="hidden" name="publishedAt" value={publishedLocal ? new Date(publishedLocal).toISOString() : ""} />

      <div className="editor-bar">
        <Link href="/admin" className="label">
          ← textos
        </Link>
        <div className="editor-actions">
          {saved && !dirty && !state && <span className="saved">salvo ✓</span>}
          {state?.error && <span className="form-error">{state.error}</span>}
          {Object.keys(errors).length > 0 && <span className="form-error">confira os campos destacados</span>}
          {post && status === "published" && (
            <Link href={`/${post.slug}`} target="_blank" className="btn">
              ver no site ↗
            </Link>
          )}
          <select name="status" value={status} onChange={(e) => setStatus(e.target.value as PostInput["status"])} className="btn">
            <option value="draft">rascunho</option>
            <option value="published">publicado</option>
          </select>
          <button type="submit" className="btn btn-primary" disabled={pending}>
            {pending ? "salvando…" : "salvar"} <kbd>⌘S</kbd>
          </button>
        </div>
      </div>

      <div className="editor-meta">
        <label className={`field field-title${errors.title ? " has-error" : ""}`}>
          <span className="sr">título</span>
          <input
            name="title"
            placeholder="Título do texto"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (!slugTouched) setSlug(slugify(e.target.value));
            }}
            required
          />
          {errors.title && <em>{errors.title}</em>}
        </label>
        <label className={`field field-dek${errors.excerpt ? " has-error" : ""}`}>
          <span className="sr">linha de apoio</span>
          <textarea
            name="excerpt"
            rows={2}
            placeholder="Linha de apoio: aparece em itálico abaixo do título e na lista."
            defaultValue={initial.excerpt}
            required
          />
          {errors.excerpt && <em>{errors.excerpt}</em>}
        </label>
        <div className="editor-fields">
          <label className={`field${errors.slug ? " has-error" : ""}`}>
            <span>slug</span>
            <input
              name="slug"
              value={slug}
              onChange={(e) => {
                setSlug(e.target.value);
                setSlugTouched(true);
              }}
            />
            {errors.slug && <em>{errors.slug}</em>}
          </label>
          <label className="field">
            <span>tags (vírgula)</span>
            <input name="tags" placeholder="hiperfoco, rotina" defaultValue={initial.tags} />
          </label>
          <label className={`field${errors.publishedAt ? " has-error" : ""}`}>
            <span>publicar em</span>
            <input type="datetime-local" value={publishedLocal} onChange={(e) => setPublishedLocal(e.target.value)} />
            {errors.publishedAt && <em>{errors.publishedAt}</em>}
          </label>
        </div>
      </div>

      <div className="editor-toolbar">
        <div className="tool-group">
          <button type="button" onClick={() => insert(SNIPPETS.secao)}>
            seção
          </button>
          <button type="button" onClick={() => insert(SNIPPETS.tangente)}>
            <span className="dot" /> tangente
          </button>
          <button type="button" onClick={() => insert(SNIPPETS.citacao)}>
            citação
          </button>
          <button type="button" onClick={() => insert(SNIPPETS.checklist)}>
            checklist
          </button>
          <button type="button" onClick={() => fileRef.current?.click()} disabled={uploading}>
            {uploading ? "enviando…" : "imagem / áudio"}
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="image/*,audio/*"
            hidden
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void upload(f);
              e.target.value = "";
            }}
          />
        </div>
        <div className="tool-group">
          <span className="mono-xs">
            {words} palavras · {readingMinutes(content)} min
          </span>
          <div className="view-switch" role="tablist" aria-label="Modo de edição">
            {(["write", "split", "preview"] as const).map((v) => (
              <button key={v} type="button" role="tab" aria-selected={view === v} onClick={() => setView(v)}>
                {v === "write" ? "escrever" : v === "split" ? "lado a lado" : "prévia"}
              </button>
            ))}
          </div>
        </div>
      </div>
      {uploadError && <p className="form-error">{uploadError}</p>}
      {errors.content && <p className="form-error">{errors.content}</p>}

      <div className={`editor-panes view-${view}`}>
        <textarea
          ref={textRef}
          className="editor-text"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder={"Escreva em markdown.\n\n> [!tangente] vira nota na margem\n> uma citação vira moldura de foco"}
          spellCheck
        />
        <div className="editor-preview prose" aria-label="Prévia">
          {content.trim() ? <Markdown source={content} /> : <p className="mono-xs">A prévia aparece aqui.</p>}
        </div>
      </div>

      {post && (
        <div className="danger-zone">
          <button
            type="submit"
            formAction={deletePost}
            formNoValidate
            className="btn btn-danger"
            onClick={(e) => {
              if (!confirm("Apagar este texto de vez? Não dá pra desfazer.")) e.preventDefault();
            }}
          >
            apagar texto
          </button>
        </div>
      )}
    </form>
  );
}
