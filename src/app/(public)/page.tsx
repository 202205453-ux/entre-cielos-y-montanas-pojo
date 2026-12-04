import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowDown, ArrowUpRight, Clock3 } from "lucide-react";
import { NewsFeed } from "@/components/news-feed";
import { AnnouncementStrip } from "@/components/announcement-strip";
import { FloatingAdvertisementSlot } from "@/components/floating-advertisement-slot";
import { getFeaturedNews, getNews, summarizeNews } from "@/lib/news";
import { articleHeadline } from "@/lib/edition";

export default async function HomePage() {
  const articles = await getNews();
  const featured = getFeaturedNews(articles);
  const preferredTopics = ["planes-para-el-futuro-de-pojo", "miel-pojena-y-apicultura", "turismo-en-pojo"];
  const remaining = articles.filter((article) => article.id !== featured?.id);
  const highlights = [...remaining].sort((a, b) => {
    const position = (slug: string) => preferredTopics.includes(slug) ? preferredTopics.indexOf(slug) : preferredTopics.length;
    return Number(Boolean(a.editionTitle)) - Number(Boolean(b.editionTitle)) || position(a.slug) - position(b.slug);
  }).slice(0, 3);

  return (
    <main className="container home-page">
      {featured && <section className="cover-section rise-in" aria-labelledby="cover-label">
        <div className="cover-heading">
          <h2 id="cover-label">Portada</h2>
          <Link href="#ultimas">Todas las noticias <ArrowDown size={15} aria-hidden="true" /></Link>
        </div>
        <div className={highlights.length ? "frontpage-grid" : "frontpage-grid frontpage-single"}>
          <article className="cover-story">
            <div className="cover-copy">
              <div className="cover-meta">
                <Link className="section-label" href={`/categoria/${featured.categorySlug}`}>{featured.category}</Link>
                <span><Clock3 size={15} aria-hidden="true" /> {featured.readingTime} min</span>
              </div>
              <h3><Link href={`/noticias/${featured.slug}`}>{articleHeadline(featured)}</Link></h3>
              <p>{featured.excerpt}</p>
            </div>
            <figure className="cover-photo">
              <Image alt={featured.imageAlt} src={featured.image} fill preload sizes="(max-width: 720px) 94vw, (max-width: 1300px) 62vw, 810px" />
            </figure>
            <Link className="cover-cta" href={`/noticias/${featured.slug}`}>Leer la historia <ArrowUpRight size={18} aria-hidden="true" /></Link>
          </article>
          {highlights.length > 0 && <section className="highlights-section" aria-labelledby="highlights-label">
            <h3 id="highlights-label">También en portada</h3>
            {highlights.map((article) => (
              <article key={article.id} className="highlight-story">
                <Link href={`/noticias/${article.slug}`} className="highlight-link">
                  <span>
                    <span className="section-label">{article.category}</span>
                    <strong>{article.title}</strong>
                    <span className="highlight-time">{article.readingTime} min de lectura</span>
                  </span>
                  <span className="highlight-photo"><Image src={article.image} alt="" fill sizes="108px" /></span>
                </Link>
              </article>
            ))}
            <Link className="cover-cta" href="/edicion">Índice de la edición <ArrowUpRight size={17} aria-hidden="true" /></Link>
          </section>}
        </div>
      </section>}
      <div className="home-news-layout">
        <section id="ultimas" className="feed-section">
          <div className="section-top"><div><h2>Las noticias de Pojo</h2><p>Historias del territorio, su gente y sus proyectos.</p></div></div>
          <NewsFeed articles={articles.map(summarizeNews)} />
        </section>
        <Suspense fallback={null}><AnnouncementStrip placement="home" variant="rail" /></Suspense>
      </div>
      <Suspense fallback={null}><FloatingAdvertisementSlot /></Suspense>
    </main>
  );
}
