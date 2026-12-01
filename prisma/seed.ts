import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();
const isProd = process.env.NODE_ENV === "production";

const SAMPLE = `Era uma terça. Eu sei que era terça porque foi a última coisa que eu soube com certeza antes de abrir o editor. O bug era pequeno, daqueles que você jura que resolve antes do almoço. Não almocei.

Quem tem TDAH conhece esse estado: o mundo some, o barulho some, a fome some. Sobra só o problema e uma clareza que parece emprestada de outra pessoa. É a parte que a gente gosta de contar — o superpoder.

> [!tangente] Sim, eu sei que hiperfoco não é termo clínico oficial. Mas é a palavra que todo mundo com TDAH entende de primeira.

## A conta chega depois

O que ninguém posta é a quarta-feira. Dormi quatorze horas. Esqueci de responder duas pessoas importantes. A pia virou um projeto paralelo. O deploy estava perfeito; eu não.

> Hiperfoco não é foco que funciona demais. É foco que não tem freio.
>
> — eu, numa quarta-feira

Hoje eu trato esses picos como trato um servidor em produção: com limites. Não é bonito, mas funciona.

- [x] alarme de 90 min com o nome "vai beber água"
- [x] commit antes de qualquer tangente
- [ ] parar quando ainda estou bem (trabalhando nisso)

Se você chegou até aqui sem abrir outra aba: obrigado. Sei que não é pouco.`;

/**
 * Cria o admin na primeira vez (ADMIN_EMAIL / ADMIN_PASSWORD).
 * Roda a cada start em produção, mas NUNCA sobrescreve a senha de um admin que já existe:
 * depois do primeiro login a senha é trocada pelo próprio painel.
 */
async function main() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password) {
    console.log("seed: ADMIN_EMAIL/ADMIN_PASSWORD não definidos, nada a fazer.");
  } else if (await prisma.user.findUnique({ where: { email } })) {
    console.log(`seed: admin ${email} já existe, senha mantida.`);
  } else {
    await prisma.user.create({
      data: { email, passwordHash: await bcrypt.hash(password, 12), name: "Gabriel" },
    });
    console.log(`seed: admin ${email} criado.`);
  }

  // Texto de exemplo só em desenvolvimento
  if (!isProd && (await prisma.post.count()) === 0) {
    await prisma.post.create({
      data: {
        slug: "o-dia-em-que-o-hiperfoco-entregou-o-projeto",
        title: "O dia em que o hiperfoco entregou o projeto — e me levou junto",
        excerpt: "Trinta horas seguidas, um deploy perfeito e uma semana inteira pra me recuperar.",
        content: SAMPLE,
        tags: ["hiperfoco", "burnout"],
        status: "published",
        publishedAt: new Date(),
      },
    });
    console.log("seed: post de exemplo criado.");
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
