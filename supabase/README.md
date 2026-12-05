# Supabase · La Sansi · Pocona

Estos archivos preparan una base Supabase nueva e independiente para el periódico digital.

## Esquema e importación

En el SQL Editor del proyecto nuevo ejecuta, en este orden:

1. `migrations/20261204101705_initial_news_schema.sql`: noticias, ediciones, autores, categorías y políticas RLS.
2. `migrations/20261204120000_editorial_covers.sql`: depósito público `portadas-sansi` para imágenes editoriales.
3. `migrations/20261204140000_reader_accounts_and_announcements.sql`: cuentas lectoras, guardadas y anuncios.
4. `imports/sansi-pocona-2026.sql`: la edición, 17 notas y sus fotografías locales.

El importador usa slugs estables y puede ejecutarse de nuevo para actualizar esta edición. Revisa antes cualquier cambio hecho desde el panel editorial.

## Conexión

Copia `.env.example` como `.env.local` en la raíz y completa la URL y la publishable key del proyecto nuevo. Nunca coloques una clave `service_role` o `secret` en variables `NEXT_PUBLIC_*` ni en Git.

## Cuenta editorial

Crea primero al administrador en **Authentication → Users**. Luego asigna su rol con el correo real:

```sql
insert into public.editorial_profiles (user_id, display_name, role)
select id, 'Administración La Sansi', 'admin'
from auth.users
where email = 'correo-real-del-administrador@ejemplo.com'
on conflict (user_id) do update
set display_name = excluded.display_name, role = excluded.role;
```

Las personas que se registren desde `/cuenta` serán lectoras y no tendrán permisos editoriales. Los anuncios se gestionan en `/admin/anuncios` cuando la conexión esté activa.
