export const SITE_NAME = "Entre Cielos y Montañas · Pojo";
export const ISSUE_LABEL = "Diciembre de 2026";
export const EDITION_THEME = "Historias de Pojo, entre cielos y montañas";

export function normalizeSearch(text: string) {
  return text.toLocaleLowerCase("es").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

export function categorySlug(name: string) {
  return normalizeSearch(name).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export function articleHeadline(article: { slug: string; title: string; subtitle?: string | null }) {
  return article.title;
}
