"use client";

import { X } from "lucide-react";
import { useState } from "react";
import { AdvertisementCard } from "@/components/advertisement-card";
import type { PublicAnnouncement } from "@/lib/announcements";

export function FloatingAdvertisement({ ad }: { ad: PublicAnnouncement }) {
  const [open, setOpen] = useState(true);
  if (!open) return null;

  return (
    <aside className="floating-advertisement" aria-label="Publicidad patrocinada">
      <div className="floating-advertisement-card">
        <button className="floating-advertisement-close" type="button" aria-label="Cerrar publicidad" onClick={() => setOpen(false)}>
          <X size={16} aria-hidden="true" />
        </button>
        <AdvertisementCard ad={ad} />
      </div>
    </aside>
  );
}
