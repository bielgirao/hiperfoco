const WORDS_PER_MINUTE = 220;

export function countWords(markdown: string) {
  return markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/[#>*_`\[\]()!-]/g, " ")
    .split(/\s+/)
    .filter(Boolean).length;
}

export function readingMinutes(markdown: string) {
  return Math.max(1, Math.round(countWords(markdown) / WORDS_PER_MINUTE));
}

export function wordsPerMinute() {
  return WORDS_PER_MINUTE;
}

export function slugify(input: string) {
  return input
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

const dateFmt = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  timeZone: "America/Sao_Paulo",
});

/** "24 nov 2026" */
export function formatDate(date: Date) {
  return dateFmt.format(date).replace(/\./g, "").replace(/ de /g, " ");
}
