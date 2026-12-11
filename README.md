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

Usa Firebase Auth del proyecto `eloquent-coda-jxq1s` (`firebase-config.json`). Para iniciar sesión en local, `localhost` tiene que estar en [Authentication → Settings → Authorized domains](https://console.firebase.google.com/project/eloquent-coda-jxq1s/authentication/settings). Sin él, Google responde `auth/unauthorized-domain`.

## Producción

La app publicada y su base Cloud SQL (`ai-studio-79144502`) siguen en el plan gratuito Starter Tier de AI Studio. En ese plan Google administra los permisos: no se puede modificar la instancia ni desplegar con `gcloud`. Hacerlo requiere pasar el proyecto a un plan de pago.

El `Dockerfile` sirve para desplegar en cualquier hosting de contenedores, con las variables `SQL_*` apuntando a un PostgreSQL accesible desde allí.

No borres la app en AI Studio: se llevaría la versión publicada y posiblemente sus datos.
