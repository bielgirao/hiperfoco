/**
 * Rádio: cada faixa é uma "estação" com nome próprio.
 * Toca a escolhida e depois segue para a próxima da lista, em loop.
 *
 * Todas são de HoliznaCC0 (Free Music Archive), licença CC0 1.0, em `public/radio/holiznacc0/`.
 * Só use faixas CC0 ou CC BY (Pixabay não serve: a licença proíbe distribuir o arquivo
 * "standalone", que é o que uma rádio faz).
 *
 * A chuva não é estação: é um interruptor que toca baixinho por cima de qualquer uma.
 */
export type Station = {
  id: string;
  /** Nome que aparece na rádio */
  name: string;
  description: string;
  /** Título original da faixa, para o crédito */
  title: string;
  src: string;
  url: string;
};

export const RADIO_ARTIST = {
  name: "HoliznaCC0",
  url: "https://freemusicarchive.org/music/holiznacc0/",
  license: "CC0 1.0",
  licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
};

const FMA = "https://freemusicarchive.org/music/holiznacc0";
const s = (id: string, name: string, description: string, title: string, page: string): Station => ({
  id,
  name,
  description,
  title,
  src: `/radio/holiznacc0/${id}.mp3`,
  url: `${FMA}/${page}/`,
});

export const STATIONS: Station[] = [
  s("cold-salt-water", "água fria no rosto", "pra recomeçar", "Cold (Salt) Water", "ocean-memory-lo-fi-chill/cold-salt-water"),
  s("static", "café às 3h da manhã", "noturno, lento", "Static", "lo-fi-and-chill/static-1"),
  s("laundry-on-the-wire", "domingo offline", "leve, ensolarado", "Laundry On The Wire", "lazy-summer-lofi-1/laundry-on-the-wiremp3"),
  s("drifting-piano", "antes de dormir", "só piano", "Drifting Piano", "background-music/drifting-piano"),
  s("waves", "maré baixa", "devagar, em ondas", "Waves", "lazy-summer-lofi-1/wavesmp3"),
  s("warm-fuzz", "fita cassete gasta", "retrô, com chiado", "Warm Fuzz", "public-domain-lofi/warm-fuzz-lofi-retro"),
  s("still-life", "o mundo em pausa", "parado, nostálgico", "Still Life", "public-domain-lofi/still-life-lofi-chill-nostalgic"),
  s("canon-event", "o bug que me formou", "melancólico", "Canon Event", "public-domain-lofi/canon-event-lofi-sad-reflection"),
];

/**
 * Chuva: duas gravações CC0 do Freesound emendadas num loop sem costura
 * ("Relaxing Indoor Rain" + "Night Rain on an Indoor Skylight").
 */
export const RAIN_SRC = "/radio/chuva.mp3";

export const RAIN_CREDITS = [
  { title: "Relaxing Indoor Rain", author: "SamsterBirdies", url: "https://freesound.org/people/SamsterBirdies/sounds/686682/" },
  { title: "Night Rain on an Indoor Skylight", author: "el_boss", url: "https://freesound.org/people/el_boss/sounds/563088/" },
];

/**
 * Volume máximo da chuva em relação ao volume geral (a gravação já é mais baixa que a música).
 * O visitante escolhe de 0 a 100% disso no painel; começa em RAIN_DEFAULT.
 */
export const RAIN_LEVEL = 0.9;
export const RAIN_DEFAULT = 0.5;

export const SLEEP_MINUTES = 25;
