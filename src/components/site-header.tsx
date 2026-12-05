"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Bookmark, MapPin, Moon, Search, Sun, UserRound, X } from "lucide-react";
import { useReaderBookmarks } from "./reader-bookmarks";
import { setTheme, useTheme } from "./reader-storage";
import { firstName } from "@/lib/display-name";
import { ISSUE_LABEL, SITE_NAME, categorySlug, normalizeSearch } from "@/lib/edition";
import { NEWS_CATEGORIES } from "@/types/news";
import styles from "./site-header.module.css";

export type SearchStory = { slug: string; title: string; subtitle?: string | null; excerpt: string; category: string };

const mastheadTitle = "La Sansi";

export function SiteHeader({ stories }: { stories: SearchStory[] }) {
  const path = usePathname();
  const isHome = path === "/";
  const [query, setQuery] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const searchButton = useRef<HTMLButtonElement>(null);
  const theme = useTheme();
  const { account } = useReaderBookmarks();
  const accountLabel = account?.displayName ? firstName(account.displayName) : account ? "Mi cuenta" : "Iniciar sesión";
  const accountDescription = account?.displayName ? `Mi cuenta de ${account.displayName}` : account ? "Mi cuenta, sesión activa" : "Iniciar sesión";
  const normalized = normalizeSearch(query.trim());
  const results = normalized ? stories.filter((story) => normalizeSearch([story.title, story.subtitle, story.excerpt, story.category].join(" ")).includes(normalized)).slice(0, 8) : [];

  function openSearch() {
    if (!dialog.current || dialog.current.open) return;
    setQuery("");
    dialog.current.showModal();
  }

  useEffect(() => {
    function shortcut(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        openSearch();
      }
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, []);

  return (
    <header className={styles.header}>
      <div className={styles.utility}>
        <div className={`container ${styles.utilityInner}`}>
          <div className={styles.dateline}>
            <span className={styles.location}><MapPin size={15} aria-hidden="true" /> Pocona, Cochabamba</span>
            <time dateTime="2026-11">{ISSUE_LABEL}</time>
          </div>
          <div className={styles.actions}>
            <button type="button" className={styles.tool} onClick={openSearch} ref={searchButton} aria-label="Buscar noticias">
              <Search size={18} aria-hidden="true" /><span>Buscar</span>
            </button>
            <Link href="/guardadas" className={styles.tool} aria-label="Noticias guardadas" title="Noticias guardadas"><Bookmark size={17} aria-hidden="true" /></Link>
            <button type="button" className={styles.tool} onClick={() => setTheme(theme === "dark" ? "light" : "dark")} aria-label={theme === "dark" ? "Activar modo claro" : "Activar modo oscuro"}>
              <Moon className="theme-moon" size={17} aria-hidden="true" /><Sun className="theme-sun" size={17} aria-hidden="true" />
            </button>
            <Link href="/cuenta" className={`${styles.tool} ${styles.account}`} aria-label={accountDescription} title={accountDescription}>
              <UserRound size={17} aria-hidden="true" /><span>{accountLabel}</span>
            </Link>
          </div>
        </div>
      </div>
      <div className={`${styles.masthead} ${isHome ? "" : styles.compact}`}>
        <Image className={styles.institutionLogo} src="/images/umss-full.png" alt="Universidad Mayor de San Simón" width={80} height={105} />
        <div className={styles.brand}>
          {isHome ? (
            <h1 className={styles.mastheadTitle} aria-label={mastheadTitle}>
              <span aria-hidden="true">
                {Array.from(mastheadTitle, (letter, index) =>
                  letter === " " ? " " : (
                    <span key={index} className={styles.titleLetter} style={{ animationDelay: `${120 + index * 40}ms` }}>
                      {letter}
                    </span>
                  ),
                )}
              </span>
            </h1>
          ) : (
            <Link className={styles.brandLink} href="/" aria-label={SITE_NAME}>{mastheadTitle}</Link>
          )}
          {isHome && <p>120 años de Pocona <span aria-hidden="true">·</span> 1906–2026</p>}
        </div>
        <Image className={styles.institutionLogo} src="/images/comunicacion-social.png" alt="Carrera de Comunicación Social" width={88} height={88} />
      </div>
      <div className={styles.navigationBar}>
        <nav aria-label="Secciones del periódico" className={`container ${styles.navigation}`}>
          <Link href="/" aria-current={isHome ? "page" : undefined}>Portada</Link>
          {NEWS_CATEGORIES.map((name) => {
            const href = `/categoria/${categorySlug(name)}`;
            return <Link key={href} href={href} aria-current={path === href ? "page" : undefined}>{name}</Link>;
          })}
          <Link className={styles.editionLink} href="/edicion" aria-current={path === "/edicion" ? "page" : undefined}>
            La edición <ArrowUpRight size={14} aria-hidden="true" />
          </Link>
        </nav>
      </div>
      <dialog className="reader-dialog search-dialog" ref={dialog} aria-labelledby="search-label" onClose={() => searchButton.current?.focus({ preventScroll: true })}>
        <div className="dialog-heading"><h2 id="search-label">Buscar noticias</h2><button className="icon-button" type="button" aria-label="Cerrar búsqueda" onClick={() => dialog.current?.close()}><X size={20} /></button></div>
        <label className="search-field"><Search size={19} aria-hidden="true" /><span className="sr-only">Titular, tema o palabra clave</span><input autoFocus type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Prueba con «Pocona», «Incallajta» o «frutilla»" /></label>
        <div className="search-results">{!normalized && <p className="muted">Busca por titular, categoría o tema.</p>}{normalized && !results.length && <p role="status">No encontramos resultados para «{query.trim()}».</p>}{results.map((story) => <Link key={story.slug} href={`/noticias/${story.slug}`} onClick={() => dialog.current?.close()}><span><small>{story.category}</small><strong>{story.title}</strong></span><ArrowUpRight size={18} aria-hidden="true" /></Link>)}</div>
      </dialog>
    </header>
  );
}
