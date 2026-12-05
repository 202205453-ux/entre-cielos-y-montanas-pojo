import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowDown, ArrowRight, ArrowUpRight, Clock3 } from "lucide-react";
import { NewsFeed } from "@/components/news-feed";
import { AnnouncementStrip } from "@/components/announcement-strip";
import { FloatingAdvertisementSlot } from "@/components/floating-advertisement-slot";
import { HeadlineTicker } from "@/components/headline-ticker";
import { getFeaturedNews, getNews, summarizeNews } from "@/lib/news";
import { ISSUE_LABEL, PRINT_COVER, articleHeadline } from "@/lib/edition";
import styles from "./front-page.module.css";

const preferredTopics = [
  "de-incallajta-y-quewinal-a-los-120-anos-la-ruta-historica-que-forjo-al-municipio",
  "gigantes-de-viento-en-tierra-agricola-el-parque-eolico-de-qollpana-entre-la-energia-y-la-gestion-local",
  "la-xvi-feria-agroproductiva-de-conda-baja-activa-el-intercambio-directo-de-cosechas",
];

export default async function HomePage() {
  const articles = await getNews();
  const featured = getFeaturedNews(articles);
  const remaining = articles.filter((article) => article.id !== featured?.id);
  const picks = preferredTopics.flatMap((slug) => remaining.filter((article) => article.slug === slug));
  const highlights = [...picks, ...remaining.filter((article) => !picks.includes(article))].slice(0, 3);

  return (
    <main className={`container ${styles.frontPage}`}>
      <HeadlineTicker stories={articles.slice(0, 6).map(({ slug, title, category }) => ({ slug, title, category }))} />
      <section aria-labelledby="cover-label">
        <div className={styles.sectionHeading}>
          <h2 id="cover-label">Primera plana</h2>
          <Link href="#ultimas">Todas las noticias <ArrowDown size={15} aria-hidden="true" /></Link>
        </div>
        <div className={styles.leadGrid}>
          {featured && (
            <article>
              <Link href={`/noticias/${featured.slug}`} className={styles.lead}>
                <Image src={featured.image} alt={featured.imageAlt} fill preload sizes="(max-width: 760px) 96vw, (max-width: 1300px) 70vw, 900px" />
                <div className={styles.leadCopy}>
                  <p className={styles.leadMeta}>
                    <span className={styles.leadCategory}>{featured.category}</span>
                    <span><Clock3 size={14} aria-hidden="true" /> {featured.readingTime} min de lectura</span>
                  </p>
                  <h3>{articleHeadline(featured)}</h3>
                  <p>{featured.excerpt}</p>
                  <span className={styles.leadAction}>Leer la noticia <ArrowUpRight size={17} aria-hidden="true" /></span>
                </div>
              </Link>
            </article>
          )}
          <aside className={styles.printPanel} aria-labelledby="print-edition-heading">
            <Link href="/edicion" className={styles.printPreview} aria-label="Ver la portada impresa y el índice">
              <Image src={PRINT_COVER.src} alt={PRINT_COVER.alt} width={PRINT_COVER.width} height={PRINT_COVER.height} sizes="(max-width: 760px) 112px, 185px" loading="eager" />
            </Link>
            <div className={styles.printCopy}>
              <p className="section-label">Edición conmemorativa</p>
              <h3 id="print-edition-heading">La edición impresa</h3>
              <p>{ISSUE_LABEL} · 18 páginas</p>
              <Link href="/edicion" className={styles.printAction}>Ver portada e índice <ArrowRight size={16} aria-hidden="true" /></Link>
            </div>
          </aside>
        </div>
      </section>

      <Suspense fallback={null}><AnnouncementStrip placement="home" /></Suspense>

      {highlights.length > 0 && (
        <section className={styles.highlights} aria-labelledby="highlights-label">
          <div className={styles.sectionHeading}><h2 id="highlights-label">En esta edición</h2></div>
          <div className={styles.highlightsGrid}>
            {highlights.map((article) => (
              <article key={article.id}>
                <Link href={`/noticias/${article.slug}`} className={styles.highlight}>
                  <span className={styles.thumbnail}><Image src={article.image} alt="" fill sizes="(max-width: 760px) 96px, 112px" /></span>
                  <div>
                    <p className="section-label">{article.category}</p>
                    <h3>{article.title}</h3>
                  </div>
                </Link>
              </article>
            ))}
          </div>
        </section>
      )}

      <section id="ultimas" className={styles.archive} aria-labelledby="archive-label">
        <div className={styles.sectionHeading}><h2 id="archive-label">Todas las noticias</h2></div>
        <NewsFeed articles={articles.map(summarizeNews)} />
      </section>
      <Suspense fallback={null}><FloatingAdvertisementSlot /></Suspense>
    </main>
  );
}
