import { cache } from "react";

import { prisma } from "@/lib/prisma";

/** Topo da home. `lead` aceita markdown simples (links, negrito). */
export type HomeContent = { label: string; title: string; lead: string };
/** Página sobre. `body` é markdown, igual aos textos. */
export type AboutContent = { label: string; title: string; body: string };

export const HOME_DEFAULT: HomeContent = {
  label: "oi, eu sou o Gabriel",
  title: "O mundo some. Sobra só o problema. Escrevo sobre o que acontece antes e depois disso.",
  lead:
    "Sou dev e tenho TDAH. O hiperfoco já me fez entregar projetos impossíveis e esquecer de almoçar por três dias. " +
    "Aqui escrevo sobre foco, esquecimento, rotina e as gambiarras que funcionam pra mim — devagar, sem pressa de terminar.",
};

export const ABOUT_DEFAULT: AboutContent = {
  label: "sobre",
  title: "Um blog pra quem lê com quarenta abas abertas.",
  body: `Sou o Gabriel, dev, e descobri o TDAH depois de adulto. Escrevo aqui pra organizar a cabeça e porque, quando eu procurava textos sobre isso, quase tudo era escrito por quem não vive com ele.

O site foi feito pra ser calmo: só modo escuro, letra grande, nada pulando na tela. Aperte **f** num texto pra entrar no modo foco e **r** pra ligar a rádio. Ela nunca toca sozinha.

Meu portfólio fica em [girao.dev](https://girao.dev).`,
};

async function read<T extends object>(key: string, fallback: T): Promise<T> {
  const row = await prisma.siteContent.findUnique({ where: { key } });
  const value = row?.value;
  if (!value || typeof value !== "object" || Array.isArray(value)) return fallback;
  return { ...fallback, ...(value as Partial<T>) };
}

export const getHomeContent = cache(() => read<HomeContent>("home", HOME_DEFAULT));
export const getAboutContent = cache(() => read<AboutContent>("about", ABOUT_DEFAULT));
