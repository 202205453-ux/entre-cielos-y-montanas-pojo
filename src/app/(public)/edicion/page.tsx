import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import issue from "@/data/pojo-diciembre-2026.json";
import { EDITION_THEME, ISSUE_LABEL } from "@/lib/edition";
import { getNews } from "@/lib/news";

export const metadata: Metadata = { title: "La edición de Pojo" };

export default async function EditionPage() {
  const articles = (await getNews()).filter((article) => article.editionTitle === issue.edition.title && article.pageStart);
  return (
    <main className="container inner-page">
      <header className="issue-cover rise-in">
        <div>
          <p className="section-label">Entre Cielos y Montañas · {ISSUE_LABEL}</p>
          <h1>{EDITION_THEME}</h1>
          <p>Periódico de Pojo, Cochabamba · 17 páginas</p>
          <Link href="#indice" className="solid-button">Ver el índice <ArrowUpRight size={17} /></Link>
        </div>
        <div className="issue-cover-photo"><Image src={issue.edition.cover_image_path} alt={issue.edition.cover_image_alt} fill sizes="(max-width: 700px) 100vw, 55vw" /></div>
      </header>
      <div className="edition-page-grid" id="indice">
        <section>
          <div className="section-top"><h2>En esta edición</h2></div>
          {articles.length ? <ol className="issue-index">
            {articles.map((article) => <li key={article.id}><Link href={`/noticias/${article.slug}`}><span className="index-page">{String(article.pageStart).padStart(2, "0")}</span><span>{article.title}</span><ArrowUpRight size={17} aria-hidden="true" /></Link></li>)}
          </ol> : <p className="muted">La edición todavía no tiene artículos publicados.</p>}
        </section>
        <aside className="edition-credits">
          <h2>Sobre esta edición</h2>
          <p>Un recorrido por las voces, el paisaje y el futuro de Pojo.</p>
          <dl><dt>Lugar</dt><dd>Pojo, Cochabamba</dd>
            <dt>Mes</dt><dd>{ISSUE_LABEL}</dd>
            <dt>Contenido</dt><dd>17 historias en 17 páginas</dd>
          </dl>
        </aside>
      </div>
    </main>
  );
}
