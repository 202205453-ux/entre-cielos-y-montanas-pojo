# La Sansi · Pocona

Periódico digital conmemorativo de Pocona, Cochabamba. La edición reúne las notas del periódico impreso **La Sansi en Pocona**, preparado por Comunicación Social de la Universidad Mayor de San Simón para los 120 años del municipio.

## Ejecutar la página

```bash
npm ci
npm run dev
```

Abre `http://localhost:3000`. Sin Supabase configurado, la portada, las 17 noticias, sus galerías, el índice, la búsqueda, los filtros, el modo oscuro y las noticias guardadas funcionan con los archivos locales. El registro de lectores, anuncios y publicación desde `/admin` necesitan la nueva base de datos.

## Contenido de la edición

- `src/data/sansi-pocona-2026.json`: textos, categorías, orden de lectura y metadatos de las 17 notas.
- `public/images/pocona/`: fotografías optimizadas extraídas del PDF.
- `public/images/umss-full.png` y `public/images/comunicacion-social.png`: logotipos institucionales de la portada.
- `scripts/build-pocona-import.py`: regenera el JSON, las imágenes y el SQL desde el PDF original.
- `supabase/imports/sansi-pocona-2026.sql`: importación repetible para la nueva base de datos.

Para regenerar el contenido:

```bash
py -3 scripts/build-pocona-import.py --pdf "ruta/al/PERIODICO UMSS_POCONA.pdf"
```

## Conectar Supabase

La aplicación está preparada para un proyecto Supabase nuevo. Copia `.env.example` a `.env.local` y completa `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. Sigue las instrucciones de [supabase/README.md](supabase/README.md) para crear tablas, políticas y el depósito de fotografías.

## Publicar

En Vercel usa el directorio raíz `./`, el comando `npm run build` y las dos variables públicas de Supabase en los entornos de despliegue. El repositorio remoto se puede agregar después de validar la edición.
