import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Fragment, Suspense } from "react";
import { ArrowLeft, ArrowUpRight, BookOpen, Clock3, Images } from "lucide-react";
import { notFound } from "next/navigation";
import { ArticleReader } from "@/components/article-reader";
import { AnnouncementStrip } from "@/components/announcement-strip";
import { NewsCard } from "@/components/news-card";
import { PhotoGallery } from "@/components/photo-gallery";
import { getNews, getNewsBySlug } from "@/lib/news";
import { articleHeadline } from "@/lib/edition";
import issueData from "@/data/sansi-pocona-2026.json";
import styles from "./article-page.module.css";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() { return issueData.articles.map(({ slug }) => ({ slug })); }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const article = await getNewsBySlug((await params).slug);
  return article ? { title: articleHeadline(article), description: article.excerpt } : {};
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  const articles = await getNews();
  const article = articles.find((item) => item.slug === slug);
  if (!article) notFound();
  const headline = articleHeadline(article);
  const subtitle = headline === article.title ? article.subtitle : article.title;
  const body = article.content.filter(({ text }) => text !== article.title && text !== article.excerpt);
  const opening = body.findIndex((block) => block.type === "paragraph");
  const headings = body.flatMap((block, index) => block.type === "heading" && block.text.length < 80 ? [{ id: `seccion-${index}`, text: block.text }] : []);
  const others = articles.filter((item) => item.slug !== slug);
  const related = [...others.filter((item) => item.categorySlug === article.categorySlug), ...others.filter((item) => item.categorySlug !== article.categorySlug)].slice(0, 3);
  const gallery = article.media.filter((item) => item.src !== article.image);
  const isEditorial = article.categorySlug === "editorial" || article.categorySlug === "opinion";
  const presentation = isEditorial ? "editorial" : gallery.length ? "visual" : "standard";
  const printPages = article.pageStart && article.pageEnd && article.pageEnd > article.pageStart
    ? `Páginas ${article.pageStart}–${article.pageEnd}`
    : article.pageStart ? `Página ${article.pageStart}` : null;
  const cover = (
    <figure className={styles.cover}>
      <div className={styles.photo}>
        <Image
          src={article.image}
          alt={article.imageAlt}
          fill
          preload={!isEditorial}
          sizes={isEditorial ? "(max-width: 820px) 92vw, 710px" : "(max-width: 820px) 92vw, (max-width: 1280px) 48vw, 620px"}
        />
      </div>
      {article.imageCredit && <figcaption>{article.imageCredit}</figcaption>}
    </figure>
  );

  return (
    <main className={`container ${styles.story}`} data-presentation={presentation}>
      <nav aria-label="Ubicación de la noticia" className={styles.breadcrumb}>
        <Link href="/"><ArrowLeft size={16} aria-hidden="true" /> Portada</Link>
        <span aria-hidden="true">/</span>
        <Link href={`/categoria/${article.categorySlug}`}>{article.category}</Link>
      </nav>
      <article aria-labelledby="article-title">
        <header className={styles.hero}>
          <div className={styles.intro}>
            <p className={styles.sectionName}>{article.category}</p>
            <h1 id="article-title">{headline}</h1>
            {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
            <p className={styles.deck}>{article.excerpt}</p>
            <div className={styles.byline}>
              <strong>{article.author}</strong>
              <time dateTime={article.dateTime}>{article.date}</time>
              <span><Clock3 size={15} aria-hidden="true" /> {article.readingTime} min de lectura</span>
            </div>
            {gallery.length > 0 && (
              <a className={styles.galleryJump} href="#gallery-title">
                <Images size={16} aria-hidden="true" /> Ver galería <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            )}
          </div>
          {!isEditorial && cover}
        </header>
        <ArticleReader
          key={slug}
          slug={slug}
          title={headline}
          headings={headings}
          sidebar={printPages && (
            <Link href="/edicion#indice" className={styles.printReference}>
              <BookOpen size={19} aria-hidden="true" />
              <span><strong>Edición impresa</strong><small>{printPages}</small></span>
              <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          )}
        >
          {isEditorial && opening < 0 && cover}
          {body.map((block, index) => {
            switch (block.type) {
              case "heading":
                return <h2 id={`seccion-${index}`} key={index}>{block.text}</h2>;
              case "quote":
                return <blockquote key={index}>{block.text}</blockquote>;
              case "caption":
                return <p className="story-caption" key={index}>{block.text}</p>;
              case "list":
                return (
                  <ul className="article-list" key={index}>
                    {block.text.split("\n").filter(Boolean).map((item, position) => <li key={position}>{item}</li>)}
                  </ul>
                );
              case "paragraph":
                return (
                  <Fragment key={index}>
                    <p className={index === opening ? styles.opening : undefined}>{block.text}</p>
                    {isEditorial && index === opening && cover}
                  </Fragment>
                );
            }
          })}
        </ArticleReader>
        {gallery.length > 0 && <PhotoGallery photos={gallery} />}
      </article>
      <Suspense fallback={null}><AnnouncementStrip placement="article" /></Suspense>
      {related.length > 0 && <section className="related-section"><div className="section-top"><h2>Sigue leyendo</h2></div><div className="news-grid">{related.map((item) => <NewsCard key={item.id} article={item} />)}</div></section>}
    </main>
  );
}
