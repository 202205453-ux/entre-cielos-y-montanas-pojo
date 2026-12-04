# Supabase · Entre Cielos y Montañas · Pojo

Estos archivos preparan una base **nueva e independiente**. Todavía no se han ejecutado en un proyecto remoto.

## Esquema e importación

Cuando esté creado el proyecto Supabase, ejecuta en este orden desde su SQL Editor:

1. `migrations/20261204101705_initial_news_schema.sql`: noticias, ediciones, autores, categorías y políticas RLS.
2. `migrations/20261204120000_editorial_covers.sql`: depósito público `portadas-pojo` para imágenes editoriales.
3. `migrations/20261204140000_reader_accounts_and_announcements.sql`: guardadas por lector y anuncios.
4. `imports/pojo-diciembre-2026.sql`: una edición, 17 noticias y 31 fotografías referenciadas como archivos locales del sitio.

El importador usa slugs estables y se puede volver a ejecutar. Una nueva ejecución actualiza los textos originales de esta edición, por lo que conviene revisar cualquier edición posterior hecha desde el panel antes de repetirlo.

## Conexión de la aplicación

Copia `.env.example` como `.env.local` en la raíz y completa la URL y la **publishable key** del proyecto nuevo. Reinicia Next.js. No incluyas claves `service_role` o `secret` en variables `NEXT_PUBLIC_*` ni en el repositorio.

## Cuenta editorial

Crea primero a la persona administradora en **Authentication → Users**. Después asígnale el rol editorial desde el SQL Editor con su correo real:

```sql
insert into public.editorial_profiles (user_id, display_name, role)
select id, 'Administración Pojo', 'admin'
from auth.users
where email = 'correo-real-del-administrador@ejemplo.com'
on conflict (user_id) do update
set display_name = excluded.display_name, role = excluded.role;
```

La cuenta solo tendrá acceso al panel si la consulta encuentra al usuario. Las personas que se registran desde `/cuenta` son lectoras y no reciben permisos editoriales.

## Registro de lectores

Habilita correo y registro en Supabase Auth. Si activas confirmación de correo, usa `{{ .Token }}` en la plantilla de confirmación para que los lectores ingresen el código de seis dígitos en la página:

```html
<h2>Confirma tu cuenta en Entre Cielos y Montañas</h2>
<p>Ingresa este código en la pantalla de registro:</p>
<p><strong>{{ .Token }}</strong></p>
```

Las guardadas de invitados permanecen en el navegador. Con una sesión iniciada se sincronizan en la tabla protegida por RLS. Los anuncios se administran desde `/admin/anuncios` cuando la nueva base esté conectada.
