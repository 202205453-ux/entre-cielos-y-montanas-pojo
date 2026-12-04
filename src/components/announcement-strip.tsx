import { AdvertisementCard } from "@/components/advertisement-card";
import { getAnnouncements, type Announcement } from "@/lib/announcements";

const sampleAds = [
  {
    sample: "honey",
    title: "Miel de Pojo",
    message: "Conoce el trabajo de los apicultores del valle y la miel que producen en Villa Esperanza.",
    image_path: "/images/pojo/page-09-x860.webp",
    image_alt: "Panal de miel presentado en una feria de Pojo.",
    link_url: "/noticias/miel-pojena-y-apicultura",
    link_label: "Conoce su historia",
  },
  {
    sample: "tourism",
    title: "Escápate a Pojo",
    message: "Descubre cascadas, aguas termales y paisajes verdes para tu próxima visita.",
    image_path: "/images/pojo/page-14-x944.webp",
    image_alt: "Visitante ante una cascada rodeada de vegetación en Pojo.",
    link_url: "/noticias/turismo-en-pojo",
    link_label: "Explorar Pojo",
  },
] as const;

export async function AnnouncementStrip({ placement, variant = "strip" }: { placement: Announcement["placement"]; variant?: "strip" | "rail" }) {
  const announcements = await getAnnouncements(placement);
  if (!announcements.length && placement === "article") return null;

  return (
    <aside className={`announcement-strip announcement-strip-${placement}${variant === "rail" ? " announcement-rail" : ""}`} aria-label={announcements.length ? "Publicidad" : "Publicidad de muestra"}>
      {announcements.length ? announcements.map((ad) => <AdvertisementCard key={ad.id} ad={ad} />) :
        sampleAds.map((ad) => <AdvertisementCard key={ad.sample} ad={ad} sample={ad.sample} />)}
    </aside>
  );
}
