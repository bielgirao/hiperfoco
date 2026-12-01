import type { Metadata } from "next";

export const metadata: Metadata = { title: "sobre" };

export default function SobrePage() {
  return (
    <div className="column page">
      <p className="label">sobre</p>
      <h1>Um blog pra quem lê com quarenta abas abertas.</h1>
      <div className="prose">
        <p>
          Sou o Gabriel, dev, e descobri o TDAH depois de adulto. Escrevo aqui pra organizar a cabeça e porque, quando
          eu procurava textos sobre isso, quase tudo era escrito por quem não vive com ele.
        </p>
        <p>
          O site foi feito pra ser calmo: só modo escuro, letra grande, nada pulando na tela. Aperte <kbd>f</kbd> num
          texto pra entrar no modo foco e <kbd>r</kbd> pra ligar a rádio. Ela nunca toca sozinha.
        </p>
        <p>
          Meu portfólio fica em <a href="https://girao.dev">girao.dev</a>.
        </p>
      </div>
    </div>
  );
}
