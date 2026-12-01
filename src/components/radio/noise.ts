/** Ruídos gerados no navegador, sem arquivo de áudio. */

function makeBuffer(ctx: AudioContext, kind: "brown" | "pink") {
  const seconds = 6;
  const length = ctx.sampleRate * seconds;
  const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const data = buffer.getChannelData(ch);
    if (kind === "brown") {
      let last = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        last = (last + 0.02 * white) / 1.02;
        data[i] = last * 3.5;
      }
    } else {
      // Pink noise (Paul Kellet)
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.969 * b2 + white * 0.153852;
        b3 = 0.8665 * b3 + white * 0.3104856;
        b4 = 0.55 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.016898;
        data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
        b6 = white * 0.115926;
      }
    }
    // Suaviza a emenda do loop
    const fade = Math.floor(ctx.sampleRate * 0.05);
    for (let i = 0; i < fade; i++) {
      const k = i / fade;
      data[i] *= k;
      data[length - 1 - i] *= k;
    }
  }
  return buffer;
}

/** Cria a fonte de ruído e devolve o nó final (para ligar num ganho) e uma função de parar. */
export function startNoise(ctx: AudioContext, kind: "rain" | "brown", destination: AudioNode) {
  const src = ctx.createBufferSource();
  src.buffer = makeBuffer(ctx, kind === "brown" ? "brown" : "pink");
  src.loop = true;

  if (kind === "brown") {
    src.connect(destination);
    src.start();
    return () => {
      try {
        src.stop();
      } catch {}
      src.disconnect();
    };
  }

  /*
   * Chuva abafada, como ouvida de dentro de casa:
   * corpo grave (ruído marrom) + "chiado" da chuva bem filtrado (rosa até ~1,2 kHz),
   * sem agudos, com ondas lentas de intensidade pra não soar como estática.
   */
  const body = ctx.createBufferSource();
  body.buffer = makeBuffer(ctx, "brown");
  body.loop = true;

  const hp = ctx.createBiquadFilter();
  hp.type = "highpass";
  hp.frequency.value = 120;
  const lp = ctx.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 1200;
  lp.Q.value = 0.3;
  const lp2 = ctx.createBiquadFilter(); // segunda etapa: corta o resto do chiado
  lp2.type = "lowpass";
  lp2.frequency.value = 2400;
  lp2.Q.value = 0.3;

  const patterGain = ctx.createGain();
  patterGain.gain.value = 0.55;
  const bodyGain = ctx.createGain();
  bodyGain.gain.value = 0.45;

  // Respiração: a chuva engrossa e afina devagar (ciclo de ~14 s)
  const swell = ctx.createGain();
  swell.gain.value = 0.85;
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.07;
  const lfoDepth = ctx.createGain();
  lfoDepth.gain.value = 0.15;
  lfo.connect(lfoDepth);
  lfoDepth.connect(swell.gain);

  src.connect(hp);
  hp.connect(lp);
  lp.connect(lp2);
  lp2.connect(patterGain);
  patterGain.connect(swell);
  body.connect(bodyGain);
  bodyGain.connect(swell);
  swell.connect(destination);

  src.start();
  body.start();
  lfo.start();
  const nodes: AudioNode[] = [src, body, lfo, hp, lp, lp2, patterGain, bodyGain, swell, lfoDepth];
  return () => {
    for (const n of [src, body, lfo]) {
      try {
        n.stop();
      } catch {}
    }
    nodes.forEach((n) => n.disconnect());
  };
}
