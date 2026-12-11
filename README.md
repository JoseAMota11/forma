# Forma

Atlas de biomecánica y registro de entrenamiento (PWA). React + Vite, servidor Express, Firebase Auth y PostgreSQL.

## Desarrollo local

Necesitas [Bun](https://bun.sh) y Docker. La base de datos corre en tu máquina; sus datos son independientes de los de la app publicada.

La primera vez:

```bash
cp .env.example .env
```

```bash
bun install
```

```bash
bun run db:up
```

```bash
bun run db:push
```

Para arrancar la app (con la base ya levantada):

```bash
bun run dev
```

Abre http://localhost:3000. Para apagar la base sin borrar los datos:

```bash
bun run db:down
```

### Inicio de sesión

Usa Firebase Auth del proyecto `eloquent-coda-jxq1s` (`firebase-applet-config.json`). Para iniciar sesión en local, `localhost` tiene que estar en [Authentication → Settings → Authorized domains](https://console.firebase.google.com/project/eloquent-coda-jxq1s/authentication/settings). Sin él, Google responde `auth/unauthorized-domain`.

## Publicar cambios

La app publicada y su base Cloud SQL están en el plan gratuito de AI Studio. Para actualizarla:

1. `git push`
2. En AI Studio, abre la app → Settings → GitHub → **Pull changes**.
3. Revisa la vista previa y pulsa **Publish**.

Solo se publica el código; los datos de la base local no se copian.

No borres `metadata.json` ni `firebase-applet-config.json`: AI Studio los usa.
