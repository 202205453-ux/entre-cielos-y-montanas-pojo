"use client";

import Link from "next/link";
import { useActionState, useEffect, useState } from "react";
import { saveAnnouncement } from "@/app/admin/anuncios/actions";
import { AdvertisementCard } from "@/components/advertisement-card";
import { editorialPhotoUrl } from "@/lib/editorial-photo";
import type { Announcement } from "@/lib/announcements";

export function AnnouncementForm({ announcement }: { announcement?: Announcement }) {
  const [error, action, pending] = useActionState(saveAnnouncement.bind(null, announcement?.id ?? null), "");
  const [fields, setFields] = useState({
    title: announcement?.title ?? "",
    message: announcement?.message ?? "",
    placement: announcement?.placement ?? "home",
    link: announcement?.link_url ?? "",
    label: announcement?.link_label ?? "",
    imageAlt: announcement?.image_alt ?? "",
  });
  const [active, setActive] = useState(announcement?.is_active ?? false);
  const [removePhoto, setRemovePhoto] = useState(false);
  const [localPhoto, setLocalPhoto] = useState("");
  const previewPhoto = localPhoto || (removePhoto ? null : editorialPhotoUrl(announcement?.image_path ?? null));

  useEffect(() => {
    if (localPhoto) return () => URL.revokeObjectURL(localPhoto);
  }, [localPhoto]);

  function field<K extends keyof typeof fields>(key: K, value: typeof fields[K]) {
    setFields((current) => ({ ...current, [key]: value }));
  }

  return (
    <section className="editor-fields" aria-labelledby="announcement-form-title">
      <div className="announcement-form-title">
        <h2 id="announcement-form-title">{announcement ? "Editar anuncio" : "Nuevo anuncio"}</h2>
        {announcement && <Link className="outline-button" href="/admin/anuncios">Cancelar</Link>}
      </div>
      <form className="editor-form" action={action}>
        <input type="hidden" name="version" value={announcement?.updated_at ?? ""} />
        <label>Título<input name="title" value={fields.title} onChange={(e) => field("title", e.target.value)} maxLength={100} required /></label>
        <label>Mensaje<textarea name="message" rows={3} value={fields.message} onChange={(e) => field("message", e.target.value)} maxLength={280} required /></label>
        <div className="editor-field">
          <label htmlFor="ad-placement">Ubicación</label>
          <select id="ad-placement" name="placement" value={fields.placement} onChange={(e) => field("placement", e.target.value === "home" ? "home" : "article")}>
            <option value="home">Portada</option>
            <option value="article">Detalle de noticia</option>
          </select>
        </div>
        <label>Enlace opcional<input name="link" placeholder="https://…" value={fields.link} onChange={(e) => field("link", e.target.value)} maxLength={2048} /></label>
        {fields.link && <label>Texto del botón<input name="label" placeholder="Más información" value={fields.label} onChange={(e) => field("label", e.target.value)} maxLength={45} required /></label>}
        <label>
          Imagen opcional
          <input name="photo" type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => {
            const file = event.target.files?.[0];
            setLocalPhoto(file ? URL.createObjectURL(file) : "");
          }} />
          <small>JPG, PNG o WebP de hasta 5 MB. Puedes usar un afiche o un banner.</small>
        </label>
        <label>Descripción de la imagen<input name="imageAlt" value={fields.imageAlt} onChange={(e) => field("imageAlt", e.target.value)} maxLength={220} /></label>
        {announcement?.image_path && <label className="check-field"><input type="checkbox" name="removePhoto" checked={removePhoto} onChange={(e) => setRemovePhoto(e.target.checked)} /> Quitar imagen actual</label>}
        <label className="check-field"><input type="checkbox" name="active" checked={active} onChange={(e) => setActive(e.target.checked)} /> Publicar en el sitio</label>
        <details className="advertisement-preview" open>
          <summary>Vista previa · {fields.placement === "home" ? "Portada" : "Detalle de noticia"}</summary>
          <AdvertisementCard preview ad={{
            title: fields.title.trim() || "Título del anuncio",
            message: fields.message.trim() || "Aquí aparecerá el mensaje de tu anuncio.",
            image_path: previewPhoto,
            image_alt: fields.imageAlt,
            link_url: fields.link.trim(),
            link_label: fields.label.trim() || "Más información",
          }} />
        </details>
        {error && <p className="form-error" role="alert">{error}</p>}
        <button type="submit" className="solid-button" disabled={pending}>{pending ? "Guardando…" : active ? "Publicar anuncio" : "Guardar como borrador"}</button>
      </form>
    </section>
  );
}
