# UCA LUPA - Extensión de la web [uca.edu.sv](https://uca.edu.sv/)

Página web de uso para estudiantes de la Universidad Centroamericana José Simeón Cañas (UCA) para **reportes**, **anuncios** y **rewards**.

UCA LUPA es una propuesta de modernización del sitio institucional. Reúne en un solo lugar la información del campus, los anuncios estudiantiles, el programa de puntos UCA LUPA y los canales para reportar problemas del campus y objetos perdidos.

> **Sitio publicado en GitHub Pages** 

---

## Contenido

- [Tecnologías](#tecnologías)
- [Páginas](#páginas)
- [Patrón de organización: package-by-feature](#patrón-de-organización-package-by-feature)
- [Ejemplo visual de la organización](#ejemplo-visual-de-la-organización)
- [Estructura de carpetas](#estructura-de-carpetas)
- [Ejecutar el proyecto localmente](#ejecutar-el-proyecto-localmente)

---

## Tecnologías

| Tecnología | Uso |
| --- | --- |
| HTML | Estructura de cada página, ubicada en la raíz del proyecto. |
| CSS | Estilos por sección, con variables globales de diseño. |
| JavaScript | Módulos nativos (ES Modules) sin librerías ni dependencias externas. |
| JSON | Datos de cada sección: carrusel, noticias, objetos, recompensas y más. |
| WebP | Formato de las imágenes para reducir el peso de la página. |


---

## Páginas

| Archivo | Página | Descripción |
| --- | --- | --- |
| `index.html` | Inicio | Carrusel de destacados, eventos y noticias, y la sección "Toma nota". |
| `anuncios.html` | Anuncios | Galería de anuncios con animación de aparición y convocatorias. |
| `rewards.html` | Rewards | Programa UCA LUPA Puntos: cómo funciona, recompensas y niveles. |
| `mi-perfil.html` | Mi perfil | Saldo de puntos, nivel, código QR para caja, canjes y movimientos. |
| `reportes.html` | Reportes | Acceso a reportes generales del campus y a objetos perdidos. |
| `reportar.html` | Reportar problema | Formulario para reportar problemas en el campus. |
| `objetos-perdidos.html` | Objetos perdidos | Catálogo de objetos encontrados con filtros por categoría, lugar y facultad. |
| `publicar-objeto-perdido.html` | Publicar objeto | Formulario para publicar un objeto encontrado en el campus. |

---

## Patrón de organización: package-by-feature

El proyecto utiliza el patrón **package-by-feature** (organización por funcionalidad). En lugar de agrupar los archivos por tipo (una carpeta para todo el CSS, otra para todo el JavaScript y otra para todas las imágenes), el código se agrupa por **sección o funcionalidad** de la web.

Cada sección tiene su propia carpeta y dentro de ella guarda todo lo que necesita para funcionar:

- **`.css`**: los estilos de esa sección.
- **`.js`**: la lógica de esa sección.
- **`data/`**: los archivos JSON con la información que se muestra.
- **`images/`**: las imágenes que usa únicamente esa sección.

Los archivos **HTML** de cada página se ubican en la **raíz** del proyecto. Cada página solo enlaza los estilos y scripts de las secciones que utiliza.
---

## Ejemplo visual de la organización

Ejemplo con la página de inicio y su carrusel:

```
uca-lupa/
├── index.html                      HTML de la página en la raíz
│
├── core/                           Base global del sitio
│   ├── styles/
│   └── scripts/
│
├── shared/                         Elementos reutilizables entre páginas
│   ├── layout/
│   │   ├── navbar/
│   │   └── footer/
│   └── components/
│
└── features/                       Páginas y sus secciones
    └── home/
        ├── home.js                 Punto de entrada de la página
        └── carousel/               Sección: carrusel
            ├── carousel.css        Estilos de la sección
            ├── carousel.js         Lógica de la sección
            ├── data/
            │   └── carousel.json   Datos del carrusel
            └── images/
                ├── tutorias-acompanamiento.webp
                └── buho-animado.gif
```

El mismo esquema se repite en cada sección del proyecto: su CSS, su JS, su carpeta `data/` y su carpeta `images/`.

---

## Estructura de carpetas

### Carpetas principales

| Carpeta | Descripción |
| --- | --- |
| `core/` | Base global del sitio: variables de diseño (colores, tipografía, tamaños), reinicio de estilos, estilos base y utilidades de JavaScript que usa todo el proyecto. |
| `features/` | Contiene las páginas del sitio. Cada página tiene su carpeta con sus secciones y componentes propios. |
| `shared/` | Elementos reutilizables que comparten varias páginas: el layout global, los componentes y los datos comunes. |
| `data/` | Carpeta presente dentro de cada sección. Contiene los archivos JSON con los datos que se muestran en la web. |
| `images/` | Carpeta presente dentro de cada sección. Guarda las imágenes que usa esa sección, en formato WebP. |

### `core/`

| Carpeta | Contenido |
| --- | --- |
| `core/styles/` | `variables.css` (colores, tipografía Arial, tamaños y tiempos de animación), `reset.css` (reinicio de estilos del navegador) y `base.css` (estilos generales, contenedores y accesibilidad). |
| `core/scripts/` | Utilidades globales: carga de JSON, carga de plantillas HTML, formato de fechas, búsqueda sin tildes, manejo de estado de filtros, enlaces externos en pestaña nueva y texto con formato desde JSON. |

### `features/`

| Carpeta | Página | Secciones |
| --- | --- | --- |
| `features/home/` | `index.html` | `carousel/`, `events-news/`, `take-note/` |
| `features/announcements/` | `anuncios.html` | `gallery/`, `calls/` |
| `features/rewards/` | `rewards.html` | `hero/`, `how-it-works/`, `catalog/`, `levels/`, `join/` |
| `features/profile/` | `mi-perfil.html` | `summary/`, `wallet/`, `redeem/`, `movements/` |
| `features/reports/` | `reportes.html`, `reportar.html`, `publicar-objeto-perdido.html` | `hero/`, `overview/`, `form-switch/`, `form-flow/`, `campus-report-form/`, `lost-item-form/`, `receipt/` |
| `features/lost-items/` | `objetos-perdidos.html` | `sidebar/`, `gallery/` |

### `shared/`

`shared/` reúne todo lo que se usa en más de una página, para no duplicar código.

| Carpeta | Contenido |
| --- | --- |
| `shared/layout/` | Elementos de uso global presentes en todas las páginas: el **navbar** (barra superior, buscador, menú con submenú de UCA LUPA y menú lateral en teléfono) y el **footer** (acreditaciones, aviso de privacidad, redes sociales y datos de contacto). Cada uno tiene su HTML, CSS, JS, `data/` e `images/`. |
| `shared/components/` | Componentes reutilizables que usan distintas páginas (detallados abajo). |
| `shared/data/` | Datos compartidos entre páginas, como la lista de lugares del campus. |

### `shared/components/`

| Componente | Descripción |
| --- | --- |
| `button/` | Estilos de botones con sus variantes. |
| `count-up/` | Animación de números que suben hasta su valor final. |
| `custom-select/` | Select personalizado que se abre sobre el formulario, con variante de paleta de colores. |
| `date-picker/` | Calendario personalizado para elegir fechas. |
| `form-field/` | Estilos de campos de formulario con estados válido e inválido. |
| `icon-badge/` | Íconos dentro de círculos de color. |
| `image-upload/` | Carga de una o varias imágenes con vista previa. |
| `progress-bar/` | Barra de progreso animada. |
| `reveal/` | Animación de aparición al hacer scroll. |
| `reward-card/` | Tarjeta de recompensa usada en Rewards y Mi perfil. |
| `section-title/` | Título de sección con líneas decorativas. |

---

