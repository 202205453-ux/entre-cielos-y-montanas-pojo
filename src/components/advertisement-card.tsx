import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Megaphone } from "lucide-react";

type Advertisement = {
  title: string;
  message: string;
  image_path?: string | null;
  image_alt?: string | null;
  link_url?: string | null;
  link_label?: string | null;
};

export function AdvertisementCard({ ad, preview = false, sample }: {
  ad: Advertisement;
  preview?: boolean;
  sample?: "blue" | "red";
}) {
  return (
    <section className={sample ? `advertisement-card advertisement-sample advertisement-sample-${sample}` : "advertisement-card"}>
      {ad.image_path && (
        <div className="advertisement-art">
          <Image
            src={ad.image_path}
            alt={ad.image_alt ?? ""}
            fill
            sizes={sample ? "(max-width: 540px) 92vw, (max-width: 840px) 45vw, 390px" : "(max-width: 600px) 90vw, 340px"}
          />
        </div>
      )}
      <div className="advertisement-copy">
        <p className="advertisement-label"><Megaphone size={14} aria-hidden="true" /> {sample ? "Publicidad de muestra" : "Publicidad"}</p>
        <h2>{ad.title}</h2>
        <p className="advertisement-message">{ad.message}</p>
        {ad.link_url && ad.link_label && (preview ? (
          <span className="advertisement-cta">{ad.link_label} <ArrowUpRight size={16} aria-hidden="true" /></span>
        ) : sample ? (
          <Link className="advertisement-cta" href={ad.link_url}>{ad.link_label} <ArrowUpRight size={16} aria-hidden="true" /></Link>
        ) : (
          <a className="advertisement-cta" rel="sponsored" href={ad.link_url}>{ad.link_label} <ArrowUpRight size={16} aria-hidden="true" /></a>
        ))}
      </div>
    </section>
  );
}
