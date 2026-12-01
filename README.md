# hiperfoco.blog

Blog pessoal sobre ser dev com TDAH. Só dark, calmo, letra grande.
Next.js 15 + Prisma/Postgres + Auth.js, com área admin em `/admin`.

## Rodando localmente

```bash
cp .env.example .env        # preencha AUTH_SECRET, ADMIN_EMAIL e ADMIN_PASSWORD
npm install
npm run db:up               # Postgres no Docker, porta 54339
npm run db:migrate          # cria as tabelas
npm run db:seed             # cria o admin e um texto de exemplo
npm run dev
```

Site em http://localhost:3000, admin em http://localhost:3000/admin.

## Escrevendo

Os textos são markdown, escritos no admin (com prévia lado a lado e ⌘S pra salvar).
Dois elementos próprios do blog:

```md
> [!tangente] Vira uma nota na margem (no celular, uma caixa que abre no toque).

> Uma citação vira moldura com os cantos de foco.
>
> — quem disse
```

Status: **rascunho** não aparece no site. **Publicado** com data futura fica agendado
e aparece sozinho quando a data chega (o cache das páginas renova a cada 60 s).

## No site

- `f` modo foco: some tudo menos o texto, o parágrafo atual fica enquadrado.
  `t` abre a tangente do parágrafo atual, `esc` sai.
- `r` liga/desliga a rádio. Nunca toca sozinha; lembra estação e volume.
  Músicas: veja `public/radio/LEIA-ME.md`.

## Deploy

Igual ao girao.dev: Dokploy com build type **Dockerfile**. Variáveis em `.env.example`
(`DATABASE_URL`, `AUTH_SECRET`, `AUTH_TRUST_HOST=true`, `SITE_URL=https://hiperfoco.blog`
e, se quiser upload de imagens, as `S3_*`; passe `S3_PUBLIC_URL` também como build arg).
O `start` roda `prisma migrate deploy` antes de subir. Depois do primeiro deploy,
crie o admin rodando `npm run db:seed` no container com `ADMIN_EMAIL`/`ADMIN_PASSWORD`.
