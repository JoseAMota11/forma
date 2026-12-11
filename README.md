# Forma

**Atlas de biomecánica y técnica para entrenar fuerza.** Forma es una aplicación web para aprender a hacer bien cada ejercicio, planificar rutinas y llevar el registro de tus entrenamientos.

Tocas un músculo en el mapa del cuerpo, ves qué ejercicios lo trabajan, estudias la técnica con una figura animada y anotas tus series.

![Atlas: mapa muscular y catálogo de ejercicios](docs/screenshots/atlas.png)

## Qué puedes hacer

- **Explorar 53 ejercicios** filtrando por músculo, equipo, nivel o tipo (compuesto o aislamiento), con buscador y favoritos.
- **Aprender la técnica** de cada uno: animación por fases, pasos, tempo, respiración, errores frecuentes y cómo corregirlos.
- **Progresar por niveles** con 7 escaleras que van de la variante más sencilla a la más avanzada.
- **Armar rutinas** y ver cuántas series recibe cada músculo.
- **Registrar entrenamientos** con carga, series, repeticiones y RPE; la app estima tu repetición máxima (1RM).
- Usarla en **español o inglés**, con tema claro u oscuro, e **instalarla en el teléfono** como una app.

No hace falta crear una cuenta: tus datos se guardan en el navegador. Si inicias sesión con Google, se sincronizan entre dispositivos.

## Pantallas

### Guía de ejercicio

Figura animada con el ángulo de la articulación en vivo, vista 3D, control de velocidad y los músculos que trabajan.

![Guía de técnica de la prensa de piernas](docs/screenshots/ejercicio.png)

### Progresiones

Cada escalera conecta variantes del mismo movimiento. Los ejercicios que marcas como dominados quedan sellados.

![Escaleras de progresión](docs/screenshots/progresiones.png)

### Rutinas

Crea tu sesión o parte de una plantilla, y revisa en el mapa cómo se reparte el volumen.

![Constructor de rutinas y mapa de volumen](docs/screenshots/rutinas.png)

### Registro

Tu historial, el tonelaje acumulado y los ejercicios dominados. *(Los datos de la captura son de ejemplo.)*

![Registro de entrenamientos](docs/screenshots/registro.png)

### Tema oscuro y móvil

| Tema oscuro | En el teléfono |
|---|---|
| <img src="docs/screenshots/tema-oscuro.png" alt="Atlas en tema oscuro" width="560"> | <img src="docs/screenshots/movil.png" alt="Atlas en un teléfono" width="220"> |

## Tecnologías

| Parte | Con qué está hecha |
|---|---|
| Interfaz | React, TypeScript, Vite, Tailwind CSS, Zustand, Motion |
| Servidor | Express |
| Base de datos | PostgreSQL con Drizzle ORM (Cloud SQL en producción) |
| Inicio de sesión | Firebase Auth (Google) |
| Instalación y uso sin conexión | PWA con `vite-plugin-pwa` |

### Qué se guarda en la base de datos

Solo los datos de quienes inician sesión: usuario, progreso por ejercicio (nivel, favoritos, notas), rutinas y registro de entrenamientos. El catálogo de ejercicios vive en el código.

### Estructura

```
src/
  components/   Pantallas y figuras animadas
  data/         Catálogo de ejercicios
  i18n/         Textos en español e inglés
  lib/poses.ts  Posiciones de las animaciones
  store/        Estado y sincronización
  db/           Esquema y consultas
server.ts       API y servidor web
```

### Agregar un ejercicio

1. Añade la entrada en `src/data/exercises.ts`.
2. Añade su traducción en `src/i18n/exercisesEs.ts`.
3. Si la figura genérica de su patrón de movimiento no le queda bien, crea su pose en `src/lib/poses.ts`.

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
