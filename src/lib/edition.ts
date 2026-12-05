export const SITE_NAME = "La Sansi · Pocona";
export const ISSUE_LABEL = "Noviembre de 2026";
export const EDITION_THEME = "120 años de historia, producción y comunidad";
export const PRINT_COVER = {
  src: "/images/pocona/portada-impresa.webp",
  alt: "Portada impresa de La Sansi en Pocona, con los logos institucionales y una fotografía de la Kallanka de Incallajta.",
  width: 990,
  height: 1530,
};

export function normalizeSearch(text: string) {
  return text.toLocaleLowerCase("es").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

export function categorySlug(name: string) {
  return normalizeSearch(name).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export function articleHeadline(article: { slug: string; title: string; subtitle?: string | null }) {
  return article.title;
}
