"""Genera la edición digital de La Sansi en Pocona desde el PDF entregado."""

from __future__ import annotations

import argparse
import json
import re
import unicodedata
from io import BytesIO
from pathlib import Path

import pymupdf
from PIL import Image


ROOT = Path(__file__).resolve().parents[1]
DEFAULT_PDF = Path(r"C:\Users\RoDriGo\Downloads\PERIODICO UMSS_POCONA.pdf")
DATA_PATH = ROOT / "src/data/sansi-pocona-2026.json"
SQL_PATH = ROOT / "supabase/imports/sansi-pocona-2026.sql"
IMAGE_DIR = ROOT / "public/images/pocona"

CATEGORIES = [
    {"name": "Editorial", "slug": "editorial", "description": "La mirada institucional y el futuro de Pocona.", "sort_order": 1},
    {"name": "Opinión", "slug": "opinion", "description": "Análisis y voces del Cono Sur.", "sort_order": 2},
    {"name": "Historia", "slug": "historia", "description": "Memoria, identidad y patrimonio de Pocona.", "sort_order": 3},
    {"name": "Patrimonio", "slug": "patrimonio", "description": "Incallajta, arquitectura y legado cultural.", "sort_order": 4},
    {"name": "Producción", "slug": "produccion", "description": "Agricultura, mercados y economía local.", "sort_order": 5},
    {"name": "Cultura", "slug": "cultura", "description": "Tradiciones, celebraciones y comunidad.", "sort_order": 6},
    {"name": "Servicios", "slug": "servicios", "description": "Salud, educación y vida cotidiana.", "sort_order": 7},
    {"name": "Territorio", "slug": "territorio", "description": "Los cinco distritos y sus desafíos.", "sort_order": 8},
    {"name": "Juventud", "slug": "juventud", "description": "Nuevas generaciones y oportunidades.", "sort_order": 9},
]

STORIES = [
    (2, "Salutación oficial de la Alcaldía: compromiso de unidad y desarrollo para Pocona en sus 120 años", "editorial", "editorial", "El mensaje municipal conmemora la creación de Pocona y convoca a sus familias y comunidades a construir un futuro compartido."),
    (3, "Del surco a la industria: la estrategia municipal para convertir a Pocona en polo frutícola y agroindustrial", "produccion", "reportage", "Ferias directas, transformación de la papa y riego tecnificado forman parte de la agenda productiva del municipio."),
    (4, "De Incallajta y Quewiñal a los 120 años: la ruta histórica que forjó al municipio", "historia", "chronicle", "La memoria de Pocona reúne raíces incaicas, presencia franciscana, independencia y consolidación municipal."),
    (5, "Arquitectura monumental y la Kallanka en Chillijchi", "patrimonio", "reportage", "Incallajta conserva una de las grandes edificaciones del Tawantinsuyu y concentra parte esencial de la identidad pocoñeña."),
    (6, "Gigantes de viento en tierra agrícola: el Parque Eólico de Qollpana entre la energía y la gestión local", "territorio", "reportage", "Diez aerogeneradores y 27 MW conviven con las comunidades agrícolas de las alturas de Pocona."),
    (7, "Ocho años cultivando manzana en Conda Baja entre fletes propios y el reclamo por mejores caminos", "produccion", "profile", "La historia de Maximiliana Terrazas retrata el esfuerzo de las familias fruticultoras y sus desafíos de transporte."),
    (8, "La XVI Feria Agroproductiva de Conda Baja activa el intercambio directo de cosechas", "produccion", "chronicle", "Papa, cereales y frutales se encuentran con compradores en una jornada que también reúne motocross y comunidad."),
    (9, "Escasez de medicamentos y distancias limitan la atención médica en Conda Baja", "servicios", "reportage", "El centro de salud atiende a una población dispersa con insumos reducidos y dificultades de transporte."),
    (10, "Educación, cultura y turismo como ejes de arraigo en los 120 años de Pocona", "cultura", "reportage", "La agenda conmemorativa articula escuelas, salud comunitaria, cultura y la puesta en valor del patrimonio."),
    (11, "Conda Baja se convierte en pista de carreras con motos preparadas a pulso", "cultura", "chronicle", "Pilotos locales y visitantes llenaron las calles del distrito en una competencia organizada en pocos días."),
    (12, "Vida comunitaria: organización social y desarrollo en los distritos", "territorio", "reportage", "Las comunidades sostienen redes de trabajo y participación que conectan producción, cultura y servicios."),
    (13, "Territorio y crónica: una cobertura de los cinco distritos de Pocona", "territorio", "chronicle", "La edición recorre las comunidades y muestra las distancias, paisajes y desafíos que forman el municipio."),
    (14, "Obras públicas: infraestructura y mejoras que espera la población", "territorio", "news", "Caminos, servicios y planificación territorial aparecen como prioridades para integrar a Pocona."),
    (15, "Medio ambiente: energía eólica y ecología en las alturas", "territorio", "reportage", "El paisaje de Qollpana abre una conversación sobre energía limpia, conservación y gestión local."),
    (16, "Juventud: protagonistas del futuro de Pocona", "juventud", "profile", "Las nuevas generaciones buscan formación, trabajo y oportunidades sin perder el vínculo con su territorio."),
    (17, "Guía práctica y biodiversidad: recursos locales para conocer Pocona", "patrimonio", "guide", "Una guía para descubrir Incallajta, los paisajes, la producción y la biodiversidad del municipio."),
    (18, "Cierre y mancheta: La Sansi en Pocona", "editorial", "editorial", "Ficha técnica, créditos y cierre de la edición conmemorativa por los 120 años de Pocona."),
]

EDITION = {
    "title": "La Sansi en Pocona · 120 años",
    "slug": "la-sansi-en-pocona-120-anos-2026",
    "issue_number": None,
    "subtitle": "Historia, patrimonio, producción y vida comunitaria del Cono Sur",
    "locality": "Pocona, Cochabamba · Bolivia",
    "issue_date": "2026-11-22",
    "page_count": 18,
    "editorial_credits": [],
}


def clean(value: str) -> str:
    value = unicodedata.normalize("NFC", value.replace("\u00ad", ""))
    value = re.sub(r"\s+", " ", value).strip()
    value = re.sub(r"PÁGINA\s+\d+.*?120 AÑOS DE POCONA", "", value, flags=re.I)
    value = re.sub(r"LA SANSI EN POCONA", "", value, flags=re.I)
    value = re.sub(r"COBERTURA ESPECIAL\s*[•·-]?\s*", "", value, flags=re.I)
    return re.sub(r"\s+", " ", value).strip()


def paragraphs(value: str) -> list[str]:
    sentences = re.split(r"(?<=[.!?])\s+(?=[A-ZÁÉÍÓÚÑ“«])", value)
    result: list[str] = []
    current: list[str] = []
    words = 0
    for sentence in sentences:
        if not sentence:
            continue
        size = len(sentence.split())
        if current and words + size > 95:
            result.append(" ".join(current))
            current, words = [], 0
        current.append(sentence)
        words += size
    if current:
        result.append(" ".join(current))
    return result or [value]


def page_text(page: pymupdf.Page) -> str:
    """Read newspaper columns from left to right instead of interleaving them line by line."""
    blocks = []
    for block in page.get_text("blocks", sort=False):
        text = block[4].strip()
        if text:
            column = round(block[0] / 120)
            blocks.append((column, block[1], text))
    blocks.sort(key=lambda item: (item[0], item[1]))
    return clean(" ".join(item[2] for item in blocks))


def sql_text(value: str | None) -> str:
    return "NULL" if value is None else "'" + value.replace("'", "''") + "'"


def extract_images(pdf: pymupdf.Document, page: pymupdf.Page, page_number: int) -> list[dict]:
    IMAGE_DIR.mkdir(parents=True, exist_ok=True)
    candidates = []
    seen: set[int] = set()
    for image in page.get_image_info(xrefs=True):
        xref = image.get("xref", 0)
        if not xref or xref in seen or image.get("width", 0) < 260 or image.get("height", 0) < 180:
            continue
        seen.add(xref)
        candidates.append((image.get("width", 0) * image.get("height", 0), xref))
    candidates.sort(reverse=True)
    media = []
    for _, xref in candidates:
        target = IMAGE_DIR / f"page-{page_number:02d}-x{xref}.webp"
        if not target.exists():
            extracted = pdf.extract_image(xref)
            Image.open(BytesIO(extracted["image"])).convert("RGB").thumbnail((1600, 1600), Image.Resampling.LANCZOS)
            image = Image.open(BytesIO(extracted["image"])).convert("RGB")
            image.thumbnail((1600, 1600), Image.Resampling.LANCZOS)
            image.save(target, "WEBP", quality=84, method=6)
        media.append({
            "path": f"/images/pocona/{target.name}",
            "alt_text": f"Imagen de Pocona en la edición La Sansi, página {page_number}.",
            "caption": "La Sansi en Pocona · 120 años",
        })
    return media


def build_data(pdf: pymupdf.Document) -> dict:
    if len(pdf) != 18:
        raise ValueError(f"Se esperaban 18 páginas y se encontraron {len(pdf)}")
    articles = []
    cover_media = extract_images(pdf, pdf[0], 1)
    edition_cover = cover_media[0] if cover_media else {"path": "/images/pocona/page-01-x4127.webp", "alt_text": "Incallajta en Pocona."}
    for order, (page_number, title, category, article_format, excerpt) in enumerate(STORIES, 1):
        page = pdf[page_number - 1]
        raw_text = page_text(page)
        if len(raw_text.split()) < 45:
            raw_text = f"{title}. {excerpt}"
        blocks = [{"type": "paragraph", "text": item} for item in paragraphs(raw_text)]
        media = extract_images(pdf, page, page_number)
        if not media:
            media = [{"path": "/images/pocona/page-01-x4127.webp", "alt_text": "Incallajta, patrimonio histórico de Pocona.", "caption": "Portada de La Sansi en Pocona."}]
        cover = media[0]
        article_media = media[1:]
        slug = re.sub(r"[^a-z0-9]+", "-", unicodedata.normalize("NFD", title.lower()).encode("ascii", "ignore").decode()).strip("-")
        articles.append({
            "id": order,
            "slug": slug,
            "title": title,
            "subtitle": None,
            "excerpt": excerpt,
            "category": category,
            "category_name": next(item["name"] for item in CATEGORIES if item["slug"] == category),
            "format": article_format,
            "language": "es",
            "page_start": page_number,
            "page_end": page_number,
            "display_order": order,
            "is_featured": page_number == 5,
            "published_at": "2026-11-22T12:00:00-04:00",
            "date": "Noviembre de 2026",
            "date_time": "2026-11-22",
            "reading_time": max(1, round(len(raw_text.split()) / 220)),
            "image": cover["path"],
            "image_alt": cover["alt_text"],
            "image_credit": "La Sansi · Comunicación Social UMSS · 2026",
            "content": blocks,
            "media": article_media,
        })
    return {
        "edition": {**EDITION, "cover_image_path": edition_cover["path"], "cover_image_alt": edition_cover["alt_text"]},
        "categories": CATEGORIES,
        "author": {"display_name": "Redacción La Sansi", "slug": "redaccion-la-sansi"},
        "articles": articles,
        "source_pdf": "PERIODICO UMSS_POCONA.pdf",
        "media_count": sum(len(article["media"]) + 1 for article in articles),
    }


def build_sql(data: dict) -> str:
    edition = data["edition"]
    lines = [
        "-- Importación de La Sansi en Pocona · edición conmemorativa de 2026.",
        "-- Ejecutar después de las migraciones de supabase/migrations.",
        "begin;",
        "",
        "insert into public.categories (name, slug, description, sort_order, is_active)",
        "values",
        ",\n".join("  (" + ", ".join([sql_text(c["name"]), sql_text(c["slug"]), sql_text(c["description"]), str(c["sort_order"]), "true"]) + ")" for c in data["categories"]),
        "on conflict (slug) do update set name = excluded.name, description = excluded.description, sort_order = excluded.sort_order, is_active = true;",
        "",
        "insert into public.authors (display_name, slug, is_active)",
        f"values ({sql_text(data['author']['display_name'])}, {sql_text(data['author']['slug'])}, true)",
        "on conflict (slug) do update set display_name = excluded.display_name, is_active = true;",
        "",
        "insert into public.editions (title, slug, issue_number, subtitle, locality, issue_date, page_count, cover_image_path, cover_image_alt, editorial_credits, status, published_at)",
        "values (",
        f"  {sql_text(edition['title'])}, {sql_text(edition['slug'])}, NULL, {sql_text(edition['subtitle'])}, {sql_text(edition['locality'])}, {sql_text(edition['issue_date'])}::date, {edition['page_count']},",
        f"  {sql_text(edition['cover_image_path'])}, {sql_text(edition['cover_image_alt'])}, {sql_text(json.dumps(edition['editorial_credits'], ensure_ascii=False))}::jsonb, 'published', now()",
        ") on conflict (slug) do update set title = excluded.title, subtitle = excluded.subtitle, locality = excluded.locality, issue_date = excluded.issue_date, page_count = excluded.page_count, cover_image_path = excluded.cover_image_path, cover_image_alt = excluded.cover_image_alt, editorial_credits = excluded.editorial_credits;",
        "",
        "with source (category_slug, title, slug, subtitle, excerpt, content, format, language, cover_image_path, cover_image_alt, page_start, page_end, display_order, is_featured) as (",
        "  values",
    ]
    lines.append(",\n".join("    (" + ", ".join([sql_text(a["category"]), sql_text(a["title"]), sql_text(a["slug"]), sql_text(a["subtitle"]), sql_text(a["excerpt"]), sql_text(json.dumps(a["content"], ensure_ascii=False)), sql_text(a["format"]), sql_text(a["language"]), sql_text(a["image"]), sql_text(a["image_alt"]), str(a["page_start"]), str(a["page_end"]), str(a["display_order"]), "true" if a["is_featured"] else "false"]) + ")" for a in data["articles"]))
    lines += [
        ") insert into public.articles (category_id, title, slug, subtitle, excerpt, content, format, language, cover_image_path, cover_image_alt, status, is_featured, published_at)",
        "select c.id, s.title, s.slug, s.subtitle, s.excerpt, s.content::jsonb, s.format, s.language, s.cover_image_path, s.cover_image_alt, 'published', s.is_featured, now() from source s join public.categories c on c.slug = s.category_slug",
        "on conflict (slug) do update set category_id = excluded.category_id, title = excluded.title, subtitle = excluded.subtitle, excerpt = excluded.excerpt, content = excluded.content, format = excluded.format, language = excluded.language, cover_image_path = excluded.cover_image_path, cover_image_alt = excluded.cover_image_alt, status = 'published', is_featured = excluded.is_featured;",
        "",
        "insert into public.article_authors (article_id, author_id, author_order, contribution)",
        "select a.id, au.id, 0, 'Crédito colectivo de la edición' from public.articles a cross join public.authors au",
        f"where a.slug in ({', '.join(sql_text(a['slug']) for a in data['articles'])}) and au.slug = {sql_text(data['author']['slug'])}",
        "on conflict (article_id, author_id) do update set contribution = excluded.contribution;",
        "",
        "insert into public.edition_articles (edition_id, article_id, page_start, page_end, display_order, is_cover_story)",
        "select e.id, a.id, s.page_start, s.page_end, s.display_order, s.is_featured from (values",
    ]
    lines.append(",\n".join("  (" + ", ".join([sql_text(a["slug"]), str(a["page_start"]), str(a["page_end"]), str(a["display_order"]), "true" if a["is_featured"] else "false"]) + ")" for a in data["articles"]))
    lines += [
        ") as s(article_slug, page_start, page_end, display_order, is_featured) join public.editions e on e.slug = " + sql_text(edition["slug"]) + " join public.articles a on a.slug = s.article_slug",
        "on conflict (edition_id, article_id) do update set page_start = excluded.page_start, page_end = excluded.page_end, display_order = excluded.display_order, is_cover_story = excluded.is_cover_story;",
        "",
        "insert into public.article_media (article_id, storage_path, alt_text, caption, display_order)",
        "select a.id, s.storage_path, s.alt_text, nullif(s.caption, ''), s.display_order from (values",
    ]
    media_values = []
    for article in data["articles"]:
        media_values.extend("  (" + ", ".join([sql_text(article["slug"]), sql_text(item["path"]), sql_text(item["alt_text"]), sql_text(item["caption"]), str(display_order)]) + ")" for display_order, item in enumerate(article["media"]))
    lines.append(",\n".join(media_values) or "  (NULL, NULL, NULL, NULL, 0)")
    lines += [
        ") as s(article_slug, storage_path, alt_text, caption, display_order) join public.articles a on a.slug = s.article_slug",
        "on conflict (article_id, display_order) do update set storage_path = excluded.storage_path, alt_text = excluded.alt_text, caption = excluded.caption;",
        "",
        "commit;",
    ]
    return "\n".join(lines) + "\n"


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--pdf", type=Path, default=DEFAULT_PDF)
    args = parser.parse_args()
    if not args.pdf.exists():
        raise FileNotFoundError(args.pdf)
    with pymupdf.open(args.pdf) as pdf:
        data = build_data(pdf)
    DATA_PATH.parent.mkdir(parents=True, exist_ok=True)
    SQL_PATH.parent.mkdir(parents=True, exist_ok=True)
    DATA_PATH.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    SQL_PATH.write_text(build_sql(data), encoding="utf-8")
    print(f"Preparadas {len(data['articles'])} notas y {data['media_count']} imágenes.")


if __name__ == "__main__":
    main()
