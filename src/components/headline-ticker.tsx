"use client";

import { useState } from "react";
import Link from "next/link";
import { Newspaper, Pause, Play } from "lucide-react";
import type { NewsSummary } from "@/types/news";
import styles from "./headline-ticker.module.css";

export function HeadlineTicker({ stories }: { stories: Pick<NewsSummary, "slug" | "title" | "category">[] }) {
  const [paused, setPaused] = useState(false);
  if (!stories.length) return null;

  const canLoop = stories.length > 1;
  const action = paused ? "Reanudar titulares" : "Pausar titulares";

  return (
    <section className={styles.ticker} aria-labelledby="headline-ticker-label" data-loop={canLoop || undefined} data-paused={paused || undefined}>
      <h2 id="headline-ticker-label" className={styles.label}><Newspaper size={16} aria-hidden="true" /> Titulares</h2>
      <div className={styles.viewport}>
        <div className={styles.track}>
          {(canLoop ? [false, true] : [false]).map((copy) => (
            <ul key={String(copy)} className={copy ? `${styles.list} ${styles.repeat}` : styles.list} aria-hidden={copy || undefined}>
              {stories.map((story) => (
                <li key={story.slug}>
                  <Link className={styles.link} href={`/noticias/${story.slug}`} tabIndex={copy ? -1 : undefined} prefetch={false}>
                    <span className={styles.category}>{story.category}</span>
                    <span>{story.title}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
      {canLoop && (
        <button className={styles.control} type="button" aria-label={action} title={action} onClick={() => setPaused(!paused)}>
          {paused ? <Play size={16} aria-hidden="true" /> : <Pause size={16} aria-hidden="true" />}
        </button>
      )}
    </section>
  );
}
