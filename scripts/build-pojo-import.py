"""Build the local Pojo edition and a repeatable Supabase import from its PDF.

Run with: py -3 scripts/build-pojo-import.py --pdf "path/to/Diciembre 2026.pdf"
Requires PyMuPDF and Pillow. The source has one story per page.
"""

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
DEFAULT_PDF = Path(r"C:\Users\RoDriGo\Downloads\Diciembre 2026.pdf")
DATA_PATH = ROOT / "src/data/pojo-diciembre-2026.json"
SQL_PATH = ROOT / "supabase/imports/pojo-diciembre-2026.sql"
IMAGE_DIR = ROOT / "public/images/pojo"

CATEGORIES = [
    {"name": "Historia", "slug": "historia", "description": "Origen y memoria de Pojo.", "sort_order": 1},
    {"name": "Comunidad", "slug": "comunidad", "description": "Personas y vida cotidiana en Pojo.", "sort_order": 2},
    {"name": "Economía", "slug": "economia", "description": "Agricultura, ferias y producción local.", "sort_order": 3},
    {"name": "Territorio", "slug": "territorio", "description": "Caminos, geografía y límites municipales.", "sort_order": 4},
    {"name": "Patrimonio", "slug": "patrimonio", "description": "Arquitectura y paisaje construido.", "sort_order": 5},
    {"name": "Cultura", "slug": "cultura", "description": "Fiestas, leyendas y gastronomía.", "sort_order": 6},
    {"name": "Turismo", "slug": "turismo", "description": "Lugares y recorridos por Pojo.", "sort_order": 7},
    {"name": "Servicios", "slug": "servicios", "description": "Salud, educación y justicia.", "sort_order": 8},
    {"name": "Infraestructura", "slug": "infraestructura", "description": "Obras y planes para el municipio.", "sort_order": 9},
]

# The text-box indices were reviewed against all 17 rendered pages. Page 12
# and page 16 continue a sentence across columns, so their boxes are joined.
STORIES = [
    {"page": 1, "title": "La historia escondida entre sus cerros", "slug": "historia-escondida-entre-los-cerros", "category": "historia", "format": "chronicle", "deck": 0, "body": [2, 3], "cover_index": 1, "alt": "Arco de bienvenida a Pojo con montañas al fondo."},
    {"page": 2, "title": "El huerto de mil sabores que saca adelante a la frontera cochabambina", "slug": "huerto-de-mil-sabores", "category": "comunidad", "format": "editorial", "deck": 0, "body": [2], "cover_index": 0, "alt": "Frutas de Pojo exhibidas en una feria local."},
    {"page": 3, "title": "Pojo, un huerto de mil sabores que pide ser escuchado", "slug": "pojo-pide-ser-escuchado", "category": "comunidad", "format": "reportage", "excerpt": "La producción agrícola de Pojo convive con pedidos urgentes de caminos, salud y justicia.", "body": [5, 4], "cover_index": 0, "alt": "Cultivos y montañas del municipio de Pojo.", "featured": True},
    {"page": 4, "title": "En la puerta este de Cochabamba: guía completa para llegar hasta Pojo", "slug": "como-llegar-a-pojo", "category": "territorio", "format": "guide", "excerpt": "A 20 kilómetros de Santa Cruz, Pojo reúne siete pisos ecológicos entre serranías frías y bosques húmedos de yungas.", "body": [1], "cover_index": 0, "alt": "Camino entre las montañas verdes rumbo a Pojo."},
    {"page": 5, "title": "Paredes de adobe, techos de teja y balcones de madera: así luce el pueblo de Pojo", "slug": "arquitectura-del-pueblo-de-pojo", "category": "patrimonio", "format": "reportage", "deck": 0, "body": [2, 3], "cover_index": 0, "alt": "Plaza y arquitectura tradicional del pueblo de Pojo."},
    {"page": 6, "title": "Autoridades de la Alcaldía y dirigentes campesinos: quienes guían el municipio", "slug": "autoridades-y-dirigentes-de-pojo", "category": "comunidad", "format": "profile", "deck": 2, "body": [4], "cover_index": 0, "alt": "Autoridades municipales y dirigentes reunidos en Pojo."},
    {"page": 7, "title": "Gran parte de Pojo está dentro del Parque Carrasco y aún espera definir límites con sus vecinos", "slug": "parque-carrasco-y-limites-de-pojo", "category": "territorio", "format": "reportage", "deck": 3, "body": [5, 6], "quote": 7, "cover_index": 0, "alt": "Calles de Pojo rodeadas por el relieve del municipio."},
    {"page": 8, "title": "De la manzana a la pitahaya: las frutas que mantienen firme la economía de Pojo", "slug": "frutas-y-economia-de-pojo", "category": "economia", "format": "reportage", "deck": 2, "body": [4], "cover_index": 0, "alt": "Árbol frutal cultivado en Pojo."},
    {"page": 9, "title": "42 apicultores venden miel pojeña en tres departamentos, pero piden frenar los químicos", "slug": "miel-pojena-y-apicultura", "category": "economia", "format": "news", "deck": 2, "body": [4, 5], "cover_index": 0, "alt": "Frascos de miel producida en Pojo expuestos en una feria."},
    {"page": 10, "title": "Villa Esperanza celebró con éxito la primera feria del durazno y la miel", "slug": "feria-del-durazno-y-la-miel", "category": "economia", "format": "chronicle", "deck": 3, "body": [5], "cover_index": 2, "alt": "Productores muestran frutas y miel en Villa Esperanza."},
    {"page": 11, "title": "Fe, música y reencuentro: Pojo celebra a lo grande a su patrono San Miguel Arcángel", "slug": "san-miguel-arcangel-en-pojo", "category": "cultura", "format": "chronicle", "excerpt": "Las calles de Pojo se llenan de música y devoción cada 29 de septiembre.", "body": [0, 2], "cover_index": 0, "alt": "Imagen festiva de San Miguel Arcángel en Pojo."},
    {"page": 12, "title": "El cabrito de Challhuani y los frutos frescos: los sabores que identifican a Pojo", "slug": "sabores-y-cabrito-de-pojo", "category": "cultura", "format": "reportage", "deck": 3, "body": [5, 6], "cover_index": 0, "alt": "Plato de cabrito acompañado de alimentos tradicionales de Pojo."},
    {"page": 13, "title": "Jóvenes que se van a buscar trabajo y falta de hospital: dos urgencias en Pojo", "slug": "jovenes-y-salud-en-pojo", "category": "servicios", "format": "reportage", "deck": 2, "body": [4, 5], "cover_index": 0, "alt": "Edificio de atención médica del municipio de Pojo."},
    {"page": 14, "title": "Yungas, aguas termales y paisajes verdes: los lugares turísticos por descubrir en Pojo", "slug": "turismo-en-pojo", "category": "turismo", "format": "guide", "deck": 3, "body": [5], "cover_index": 0, "alt": "Cascada en el paisaje verde del municipio de Pojo."},
    {"page": 15, "title": "Leyenda: el guardián de la neblina en los cerros de Pojo", "slug": "guardian-de-la-neblina", "category": "cultura", "format": "chronicle", "deck": 3, "body": [5, 6], "cover_index": 0, "alt": "Monumento entre árboles y montañas de Pojo."},
    {"page": 16, "title": "Justicia a dos horas de viaje: la falta de Fiscalía y el problema de los arreglos internos", "slug": "justicia-a-dos-horas-de-viaje", "category": "servicios", "format": "reportage", "deck": 2, "body": [4, 5], "cover_index": 0, "alt": "Edificio del Ministerio Público al que deben acudir vecinos de Pojo."},
    {"page": 17, "title": "Asfaltar la entrada de 3,3 kilómetros y construir represas: los planes para el futuro de Pojo", "slug": "planes-para-el-futuro-de-pojo", "category": "infraestructura", "format": "news", "deck": 3, "body": [5], "cover_index": 0, "alt": "Arco de ingreso a Pojo al comienzo del camino municipal."},
]

EDITION = {
    "title": "Entre Cielos y Montañas · Pojo",
    "slug": "entre-cielos-y-montanas-pojo-diciembre-2026",
    "issue_number": None,
    "subtitle": "Historias, territorio y futuro de Pojo",
    "locality": "Pojo, Cochabamba · Bolivia",
    "issue_date": "2026-12-01",
    "page_count": 17,
    "editorial_credits": [],
}


def clean(value: str) -> str:
    value = unicodedata.normalize("NFC", value.replace("\u00ad", ""))
    for glyph, letters in {"ﬁ": "fi", "ﬂ": "fl", "ﬀ": "ff", "ﬃ": "ffi", "ﬄ": "ffl"}.items():
        value = value.replace(glyph, letters)
    value = re.sub(r"(?<=[^\W\d_])-[ \t]*\n\s*(?=[^\W\d_])", "", value)
    value = re.sub(r"\s+", " ", value).strip()
    value = re.sub(r"\.\s+\.", ".", value)
    return re.sub(r"^\.\s*", "", value)


def paragraphs(value: str) -> list[str]:
    # Reflow PDF line wraps, then break long columns at sentence boundaries.
    sentences = re.split(r"(?<=[.!?])\s+(?=[A-ZÁÉÍÓÚÑ«])", value)
    result: list[str] = []
    current: list[str] = []
    words = 0
    for sentence in sentences:
        if not sentence:
            continue
        size = len(sentence.split())
        if current and words + size > 90:
            result.append(" ".join(current))
            current, words = [], 0
        current.append(sentence)
        words += size
    if current:
        result.append(" ".join(current))
    return result


def sql_text(value: str | None) -> str:
    return "NULL" if value is None else "'" + value.replace("'", "''") + "'"


def build_data(pdf: pymupdf.Document) -> dict:
    if len(pdf) != 17:
        raise ValueError(f"Expected 17 pages, found {len(pdf)}")
    IMAGE_DIR.mkdir(parents=True, exist_ok=True)
    articles = []
    unique_images: set[str] = set()
    edition_cover = None
    for order, story in enumerate(STORIES, 1):
        page_number = story["page"]
        page = pdf[page_number - 1]
        blocks = [item[4] for item in page.get_text("blocks", sort=False)]
        body = clean("\n".join(blocks[index] for index in story["body"]))
        if page_number == 1:
            # The PDF contains an unresolved editorial placeholder, not a fact.
            body = re.sub(r"\s*\(\[Insertar fecha y ley de creación municipal\]\)", "", body)
        if not body or len(body.split()) < 80:
            raise ValueError(f"Incomplete article on page {page_number}")
        deck_ids = story.get("deck")
        if isinstance(deck_ids, int):
            deck_ids = [deck_ids]
        excerpt = story.get("excerpt") or clean(" ".join(blocks[index] for index in deck_ids or []))
        if not excerpt:
            raise ValueError(f"Missing excerpt on page {page_number}")
        content = [{"type": "paragraph", "text": item} for item in paragraphs(body)]
        if "quote" in story:
            content.append({"type": "quote", "text": clean(blocks[story["quote"]])})

        media = []
        seen: set[int] = set()
        for info in page.get_image_info(xrefs=True):
            xref = info.get("xref", 0)
            if not xref or xref in seen or info["width"] < 160 or info["height"] < 100:
                continue
            seen.add(xref)
            path = f"/images/pojo/page-{page_number:02d}-x{xref}.webp"
            target = ROOT / "public" / path.lstrip("/")
            if not target.exists():
                extracted = pdf.extract_image(xref)
                image = Image.open(BytesIO(extracted["image"])).convert("RGB")
                image.thumbnail((1600, 1600), Image.Resampling.LANCZOS)
                image.save(target, "WEBP", quality=84, method=6)
            media.append({
                "path": path,
                "alt_text": f"Fotografía de Pojo incluida en la página {page_number} de la edición.",
                "caption": "",
            })
            unique_images.add(path)
        if not media or story["cover_index"] >= len(media):
            raise ValueError(f"Cover photograph missing on page {page_number}")
        cover = media.pop(story["cover_index"])
        cover["alt_text"] = story["alt"]
        media.insert(0, cover)
        if page_number == 1:
            edition_cover = cover
        articles.append({
            "id": order,
            "slug": story["slug"],
            "title": story["title"],
            "subtitle": None,
            "excerpt": excerpt,
            "category": story["category"],
            "category_name": next(c["name"] for c in CATEGORIES if c["slug"] == story["category"]),
            "format": story["format"],
            "language": "es",
            "page_start": page_number,
            "page_end": page_number,
            "display_order": order,
            "is_featured": bool(story.get("featured")),
            "published_at": "2026-12-01T12:00:00-04:00",
            "date": "Diciembre de 2026",
            "date_time": "2026-12-01",
            "reading_time": max(1, round(len(body.split()) / 220)),
            "image": cover["path"],
            "image_alt": story["alt"],
            "image_credit": "Entre Cielos y Montañas · Pojo, diciembre de 2026",
            "content": content,
            "media": media,
        })
    if edition_cover is None:
        raise ValueError("Missing edition photograph")
    return {
        "edition": {**EDITION, "cover_image_path": edition_cover["path"], "cover_image_alt": edition_cover["alt_text"]},
        "categories": CATEGORIES,
        "author": {"display_name": "Redacción Entre Cielos y Montañas", "slug": "redaccion-entre-cielos-y-montanas"},
        "articles": articles,
        "source_pdf": "Diciembre 2026.pdf",
        "media_count": len(unique_images),
    }


def build_sql(data: dict) -> str:
    edition = data["edition"]
    sql = [
        "-- Importación repetible de la edición Entre Cielos y Montañas · Pojo, diciembre de 2026.",
        "-- Ejecutar después de supabase/migrations/20261204101705_initial_news_schema.sql.",
        "-- Las imágenes están incluidas en public/images/pojo y se guardan como rutas locales.",
        "begin;",
        "",
        "insert into public.categories (name, slug, description, sort_order, is_active)",
        "values",
    ]
    sql.append(",\n".join(
        "  (" + ", ".join([
            sql_text(category["name"]), sql_text(category["slug"]), sql_text(category["description"]),
            str(category["sort_order"]), "true",
        ]) + ")"
        for category in data["categories"]
    ))
    sql.extend([
        "on conflict (slug) do update set",
        "  name = excluded.name, description = excluded.description,",
        "  sort_order = excluded.sort_order, is_active = true;",
        "",
        "insert into public.authors (display_name, slug, is_active)",
        f"values ({sql_text(data['author']['display_name'])}, {sql_text(data['author']['slug'])}, true)",
        "on conflict (slug) do update set display_name = excluded.display_name, is_active = true;",
        "",
        "insert into public.editions (title, slug, issue_number, subtitle, locality, issue_date, page_count, cover_image_path, cover_image_alt, editorial_credits, status, published_at)",
        "values (",
        f"  {sql_text(edition['title'])}, {sql_text(edition['slug'])}, {edition['issue_number'] if edition['issue_number'] is not None else 'NULL'},",
        f"  {sql_text(edition['subtitle'])}, {sql_text(edition['locality'])}, {sql_text(edition['issue_date'])}::date, {edition['page_count']},",
        f"  {sql_text(edition['cover_image_path'])}, {sql_text(edition['cover_image_alt'])},",
        f"  {sql_text(json.dumps(edition['editorial_credits'], ensure_ascii=False))}::jsonb, 'published', now()",
        ")",
        "on conflict (slug) do update set",
        "  title = excluded.title, issue_number = excluded.issue_number, subtitle = excluded.subtitle,",
        "  locality = excluded.locality, issue_date = excluded.issue_date, page_count = excluded.page_count,",
        "  cover_image_path = excluded.cover_image_path, cover_image_alt = excluded.cover_image_alt,",
        "  editorial_credits = excluded.editorial_credits;",
        "",
        "with source (category_slug, title, slug, subtitle, excerpt, content, format, language, cover_image_path, cover_image_alt, page_start, page_end, display_order, is_featured) as (",
        "  values",
    ])
    article_values = []
    for article in data["articles"]:
        article_values.append("    (" + ", ".join([
            sql_text(article["category"]), sql_text(article["title"]), sql_text(article["slug"]),
            sql_text(article["subtitle"]), sql_text(article["excerpt"]),
            sql_text(json.dumps(article["content"], ensure_ascii=False)), sql_text(article["format"]),
            sql_text(article["language"]), sql_text(article["image"]), sql_text(article["image_alt"]),
            str(article["page_start"]), str(article["page_end"]), str(article["display_order"]),
            "true" if article["is_featured"] else "false",
        ]) + ")")
    sql.append(",\n".join(article_values))
    sql.extend([
        ")",
        "insert into public.articles (category_id, title, slug, subtitle, excerpt, content, format, language, cover_image_path, cover_image_alt, status, is_featured, published_at)",
        "select c.id, s.title, s.slug, s.subtitle, s.excerpt, s.content::jsonb, s.format, s.language, s.cover_image_path, s.cover_image_alt, 'published', s.is_featured, now()",
        "from source s join public.categories c on c.slug = s.category_slug",
        "on conflict (slug) do update set",
        "  category_id = excluded.category_id, title = excluded.title, subtitle = excluded.subtitle,",
        "  excerpt = excluded.excerpt, content = excluded.content, format = excluded.format, language = excluded.language,",
        "  cover_image_path = excluded.cover_image_path, cover_image_alt = excluded.cover_image_alt;",
        "",
        "insert into public.article_authors (article_id, author_id, author_order, contribution)",
        "select a.id, au.id, 0, 'Crédito colectivo de la edición'",
        "from public.articles a cross join public.authors au",
        f"where a.slug in ({', '.join(sql_text(a['slug']) for a in data['articles'])})",
        f"  and au.slug = {sql_text(data['author']['slug'])}",
        "on conflict (article_id, author_id) do update set author_order = excluded.author_order, contribution = excluded.contribution;",
        "",
        "insert into public.edition_articles (edition_id, article_id, page_start, page_end, display_order, is_cover_story)",
        "select e.id, a.id, s.page_start, s.page_end, s.display_order, s.is_cover_story",
        "from (values",
    ])
    sql.append(",\n".join(
        "  (" + ", ".join([
            sql_text(article["slug"]), str(article["page_start"]), str(article["page_end"]),
            str(article["display_order"]), "true" if article["is_featured"] else "false",
        ]) + ")"
        for article in data["articles"]
    ))
    sql.extend([
        ") as s(article_slug, page_start, page_end, display_order, is_cover_story)",
        "join public.editions e on e.slug = " + sql_text(edition["slug"]),
        "join public.articles a on a.slug = s.article_slug",
        "on conflict (edition_id, article_id) do update set",
        "  page_start = excluded.page_start, page_end = excluded.page_end,",
        "  display_order = excluded.display_order, is_cover_story = excluded.is_cover_story;",
        "",
        "insert into public.article_media (article_id, storage_path, alt_text, caption, display_order)",
        "select a.id, s.storage_path, s.alt_text, nullif(s.caption, ''), s.display_order",
        "from (values",
    ])
    media_values = []
    for article in data["articles"]:
        for display_order, item in enumerate(article["media"]):
            media_values.append("  (" + ", ".join([
                sql_text(article["slug"]), sql_text(item["path"]), sql_text(item["alt_text"]),
                sql_text(item["caption"]), str(display_order),
            ]) + ")")
    sql.append(",\n".join(media_values))
    sql.extend([
        ") as s(article_slug, storage_path, alt_text, caption, display_order)",
        "join public.articles a on a.slug = s.article_slug",
        "on conflict (article_id, display_order) do update set",
        "  storage_path = excluded.storage_path, alt_text = excluded.alt_text, caption = excluded.caption;",
        "",
        "commit;",
        "",
        f"-- A fresh import creates one edition and {len(data['articles'])} published articles.",
    ])
    return "\n".join(sql) + "\n"


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--pdf", type=Path, default=DEFAULT_PDF)
    args = parser.parse_args()
    if not args.pdf.exists():
        raise FileNotFoundError(f"Source PDF not found: {args.pdf}")
    with pymupdf.open(args.pdf) as pdf:
        data = build_data(pdf)
    DATA_PATH.parent.mkdir(parents=True, exist_ok=True)
    SQL_PATH.parent.mkdir(parents=True, exist_ok=True)
    DATA_PATH.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    SQL_PATH.write_text(build_sql(data), encoding="utf-8")
    print(f"Prepared {len(data['articles'])} articles, {data['media_count']} images, and SQL import.")


if __name__ == "__main__":
    main()
