import { AdvertisementCard } from "@/components/advertisement-card";
import { getAnnouncements, type Announcement } from "@/lib/announcements";

const sampleAds = [
  {
    sample: "blue",
    title: "Descubre Incallajta",
    message: "Conoce la Kallanka y los muros de piedra que guardan parte de la historia de Pocona.",
    image_path: "/images/pocona/page-05-x34.webp",
    image_alt: "Muros de piedra de Incallajta bajo el cielo azul.",
    link_url: "/noticias/arquitectura-monumental-y-la-kallanka-en-chillijchi",
    link_label: "Explorar Incallajta",
  },
  {
    sample: "red",
    title: "Sabores de Conda Baja",
    message: "Frutas, cosechas y productos de la feria agroproductiva, contados por quienes los cultivan.",
    image_path: "/images/pocona/page-08-x61.webp",
    image_alt: "Frutas y productos expuestos en la feria agroproductiva.",
    link_url: "/noticias/la-xvi-feria-agroproductiva-de-conda-baja-activa-el-intercambio-directo-de-cosechas",
    link_label: "Conocer la feria",
  },
  {
    sample: "blue",
    title: "Qollpana en imágenes",
    message: "Un recorrido fotográfico por el parque eólico y los paisajes que lo rodean.",
    image_path: "/images/pocona/page-06-x43.webp",
    image_alt: "Aerogeneradores del parque eólico de Qollpana entre montañas.",
    link_url: "/noticias/gigantes-de-viento-en-tierra-agricola-el-parque-eolico-de-qollpana-entre-la-energia-y-la-gestion-local#gallery-title",
    link_label: "Ver las fotografías",
  },
] as const;

export async function AnnouncementStrip({ placement, variant = "strip" }: { placement: Announcement["placement"]; variant?: "strip" | "rail" }) {
  const announcements = await getAnnouncements(placement);
  const showSamples = !announcements.length;
  if (showSamples && placement === "article") return null;

  const className = [
    "announcement-strip",
    `announcement-strip-${placement}`,
    variant === "rail" && "announcement-rail",
    showSamples && "announcement-samples",
  ].filter(Boolean).join(" ");

  return (
    <aside className={className} aria-label={showSamples ? "Publicidad de muestra" : "Publicidad"}>
      {placement === "home" && <p className="announcement-strip-label">Espacio publicitario</p>}
      {showSamples
        ? sampleAds.map((ad) => <AdvertisementCard key={ad.link_url} ad={ad} sample={ad.sample} />)
        : announcements.map((ad) => <AdvertisementCard key={ad.id} ad={ad} />)}
    </aside>
  );
}
