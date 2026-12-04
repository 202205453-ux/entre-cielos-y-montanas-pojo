# Entre Cielos y Montañas · Pojo

Periódico digital de Pojo, Cochabamba, construido con Next.js, React, TypeScript, Tailwind CSS y Supabase. La edición inicial corresponde a **diciembre de 2026** y contiene 17 noticias y 31 fotografías extraídas del PDF entregado.

## Ejecutar la página

```bash
npm ci
npm run dev
```

Abre `http://localhost:3000`. Si el puerto está ocupado, usa `npm run dev -- --port 3001`.

Sin Supabase configurado, la portada, las 17 noticias, sus galerías, el índice, la búsqueda, los filtros, el modo oscuro y las guardadas del navegador funcionan con los archivos locales. El registro de lectores, la sincronización de guardadas, los anuncios y la publicación desde `/admin` necesitan la nueva base de datos; se conectarán en una fase posterior.

## Contenido de la edición

- `src/data/pojo-diciembre-2026.json`: textos, categorías, orden de lectura y metadatos de las 17 páginas.
- `public/images/pojo/`: 31 imágenes optimizadas para la web.
- `scripts/build-pojo-import.py`: regenera el JSON, las imágenes y el SQL desde el PDF original.
- `supabase/imports/pojo-diciembre-2026.sql`: importación repetible para la futura base de datos.

Para regenerar el contenido en otra computadora, instala PyMuPDF y Pillow y ejecuta:

```bash
py -3 scripts/build-pojo-import.py --pdf "ruta/al/Diciembre 2026.pdf"
```

El PDF contiene un marcador editorial sin completar sobre la fecha y ley de creación municipal. Se omitió ese marcador de la versión web; **no se inventó el dato**. El cliente puede proporcionar la referencia verificada para añadirla después.

## Conectar Supabase más adelante

La página está preparada para un proyecto Supabase **nuevo**. Sigue [supabase/README.md](supabase/README.md), copia `.env.example` a `.env.local` y completa `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` de ese proyecto. `.env.local` está excluido de Git.

## Publicar más adelante

El repositorio y la cuenta de Vercel se elegirán después de revisar la página. En Vercel, usa el directorio raíz `./` y configura las dos variables públicas de Supabase en los entornos que se desplegarán. El comando de compilación es `npm run build`.
