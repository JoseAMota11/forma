# Forma

Atlas de biomecánica y registro de entrenamiento (PWA). React + Vite, servidor Express, Firebase Auth y Cloud SQL (PostgreSQL).

- Proyecto de Google Cloud / Firebase: `eloquent-coda-jxq1s`
- Configuración web de Firebase: `firebase-config.json`

## Desarrollo local

Necesitas [Bun](https://bun.sh), Docker y la [CLI de gcloud](https://cloud.google.com/sdk/docs/install).

### 1. Iniciar sesión en Google Cloud

```bash
gcloud auth login
```

```bash
gcloud auth application-default login
```

```bash
gcloud config set project eloquent-coda-jxq1s
```

### 2. Datos de la instancia

```bash
gcloud sql instances list --format="table(name, connectionName, region, ipAddresses[].type)"
```

Apunta el `connectionName` (`proyecto:región:instancia`). El proxy local necesita que la instancia tenga IP pública (`PRIMARY`).

```bash
gcloud sql databases list --instance=NOMBRE_INSTANCIA
```

Las variables `SQL_*` que usa el despliegue actual están en la consola, en Cloud Run → servicio → Revisiones → Variables y secretos.

### 3. Crear un usuario para la app (una sola vez)

No cambies la contraseña de usuarios que ya existan: el despliegue anterior dejaría de funcionar.

En la consola, SQL → tu instancia → Cloud SQL Studio, entra en la base de datos con el usuario propietario de las tablas (`SQL_ADMIN_USER`) y ejecuta:

```sql
CREATE USER forma_app WITH PASSWORD 'pon-aquí-una-contraseña-larga';
GRANT USAGE ON SCHEMA public TO forma_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO forma_app;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO forma_app;
```

### 4. Abrir el proxy

Déjalo corriendo en una terminal aparte, cambiando `CONNECTION_NAME`:

```bash
docker run --rm -p 127.0.0.1:5432:5432 --user "$(id -u):$(id -g)" \
  -v "$HOME/.config/gcloud/application_default_credentials.json:/creds.json:ro" \
  gcr.io/cloud-sql-connectors/cloud-sql-proxy:latest \
  --address 0.0.0.0 --credentials-file /creds.json CONNECTION_NAME
```

### 5. Arrancar la app

```bash
cp .env.example .env
```

Rellena `SQL_DB_NAME`, `SQL_USER` y `SQL_PASSWORD` en `.env`.

```bash
bun install
```

```bash
bun run dev
```

Abre http://localhost:3000. Si el inicio de sesión falla con `auth/unauthorized-domain`, añade `localhost` en Firebase → Authentication → Settings → Authorized domains.

## Despliegue en Cloud Run

Crea un servicio **nuevo** llamado `forma`; no toca el que ya exista.

### Preparación (una sola vez)

Define estas variables en la terminal con tus valores:

```bash
PROJECT=eloquent-coda-jxq1s
REGION=us-central1                      # la región de tu instancia
CONNECTION_NAME=proyecto:region:instancia
DB_NAME=nombre_de_la_base
SA=forma-run@$PROJECT.iam.gserviceaccount.com
```

```bash
gcloud services enable run.googleapis.com cloudbuild.googleapis.com artifactregistry.googleapis.com secretmanager.googleapis.com sqladmin.googleapis.com
```

Guarda la contraseña de `forma_app` como secreto (se pide sin mostrarla):

```bash
read -rsp "Contraseña SQL: " P && printf %s "$P" | gcloud secrets create forma-sql-password --data-file=- ; unset P
```

Crea la cuenta de servicio y dale acceso a la base y al secreto:

```bash
gcloud iam service-accounts create forma-run
```

```bash
gcloud projects add-iam-policy-binding $PROJECT --member="serviceAccount:$SA" --role=roles/cloudsql.client --condition=None
```

```bash
gcloud secrets add-iam-policy-binding forma-sql-password --member="serviceAccount:$SA" --role=roles/secretmanager.secretAccessor
```

### Desplegar

```bash
gcloud run deploy forma --source . --region $REGION --allow-unauthenticated \
  --service-account $SA \
  --add-cloudsql-instances $CONNECTION_NAME \
  --set-env-vars "SQL_HOST=/cloudsql/$CONNECTION_NAME,SQL_DB_NAME=$DB_NAME,SQL_USER=forma_app" \
  --set-secrets SQL_PASSWORD=forma-sql-password:latest
```

Para publicar cambios posteriores basta con:

```bash
gcloud run deploy forma --source . --region us-central1
```

(usa la región con la que lo creaste).

### Autorizar el dominio nuevo

Añade el dominio que devuelve el despliegue (sin `https://`) en Firebase → Authentication → Settings → Authorized domains. Si la API key tiene restricción por referrer (consola → APIs y servicios → Credenciales), añádelo también ahí.

## Precauciones

- No borres la app original de AI Studio ni sus recursos sin comprobar antes que no arrastran la base de datos.
- No ejecutes `drizzle-kit push` contra la base de producción sin revisar los cambios: las tablas ya tienen datos.
- La PWA instalada desde la URL antigua no se actualiza a la nueva; hay que instalarla otra vez. Los datos guardados sin iniciar sesión se quedan en el navegador bajo el dominio antiguo.
