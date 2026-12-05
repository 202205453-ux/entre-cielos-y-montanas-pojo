import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import issue from "@/data/sansi-pocona-2026.json";
import { EDITION_THEME, ISSUE_LABEL, PRINT_COVER } from "@/lib/edition";
import { getNews } from "@/lib/news";
import styles from "../front-page.module.css";

export const metadata: Metadata = { title: "La edición de La Sansi" };

export default async function EditionPage() {
  const articles = (await getNews()).filter((article) => article.editionTitle === issue.edition.title && article.pageStart);
  return (
    <main className="container inner-page">
      <header className={`${styles.editionIntro} rise-in`}>
        <div><p className="section-label">La Sansi · {ISSUE_LABEL}</p><h1>{EDITION_THEME}</h1><p>Periódico de Pocona, Cochabamba · 18 páginas</p><Link href="#indice" className="solid-button">Ver el índice <ArrowUpRight size={17} /></Link></div>
        <Link className={styles.largePrint} href={PRINT_COVER.src} aria-label="Ampliar la portada impresa">
          <Image src={PRINT_COVER.src} alt={PRINT_COVER.alt} width={PRINT_COVER.width} height={PRINT_COVER.height} sizes="(max-width: 420px) 85vw, 350px" />
        </Link>
      </header>
      <div className="edition-page-grid" id="indice">
        <section><div className="section-top"><h2>Índice de la edición</h2></div>{articles.length ? <ol className="issue-index">{articles.map((article) => <li key={article.id}><Link href={`/noticias/${article.slug}`}><span className="index-page">{String(article.pageStart).padStart(2, "0")}</span><span>{article.title}</span><ArrowUpRight size={17} aria-hidden="true" /></Link></li>)}</ol> : <p className="muted">La edición todavía no tiene artículos publicados.</p>}</section>
        <aside className="edition-credits"><h2>Sobre esta edición</h2><p>Un recorrido por la historia, el patrimonio, la producción y la vida comunitaria de Pocona.</p><dl><dt>Lugar</dt><dd>Pocona, Cochabamba</dd><dt>Edición</dt><dd>{ISSUE_LABEL}</dd><dt>Contenido</dt><dd>17 notas en 18 páginas</dd></dl></aside>
      </div>
    </main>
  );
}
