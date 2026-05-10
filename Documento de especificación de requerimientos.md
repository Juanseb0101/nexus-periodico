**NEXUS**

Periódico Digital - Plataforma Web

**Proyecto:** Nexus - Plataforma de Periódico Digital

**Versión:** 1.0

**Fecha:** 2 de mayo de 2026

**Elaborado por:** Juan Castillo

**Contexto:** Proyecto Académico - Sin fines de lucro

**1\. Introducción y Visión del Proyecto**

Nexus es una aplicación web completa (no solo landing page) que permite a los usuarios acceder a noticias de forma dinámica y organizada. La plataforma integra contenido real obtenido a través de APIs de noticias, multimedia (imágenes y video), un sistema de registro y suscripción de usuarios, y una función de búsqueda avanzada.

**Visión**

Crear una plataforma de periodismo digital moderna, elegante y funcional que combine información noticiosa de alta calidad con una navegación intuitiva, integración multimedia y una experiencia de usuario comparable a medios digitales profesionales como The Guardian o The New York Times.

**Objetivo General**

Desarrollar una plataforma web de periódico digital académica que demuestre el funcionamiento completo de un medio de comunicación en línea: consumo de APIs de noticias en tiempo real, sistema de autenticación y suscripción, navegación por categorías, integración multimedia y búsqueda de contenido.

**2\. Requisitos Funcionales**

**2.1 Estructura de la Web (Multi-página / SPA)**

La plataforma estará organizada en las siguientes páginas principales con navegación fija en sidebar lateral izquierdo:

| **Página**            | **Ruta URL**               | **Descripción**                                                                              |
| --------------------- | -------------------------- | -------------------------------------------------------------------------------------------- |
| Inicio (Home)         | /                          | Página principal con carruseles de noticias destacadas, secciones por categoría y newsletter |
| Categoría             | /noticias/:categoria       | Listado de artículos filtrable por categoría (Nacional, Internacional, Política, etc.)       |
| Artículo              | /noticias/:categoria/:slug | Vista detallada de noticia con multimedia, artículos relacionados y compartir                |
| Multimedia            | /multimedia                | Galería de fotos y videos organizados por tema                                               |
| Búsqueda              | /buscar                    | Resultados de búsqueda con filtros por categoría, fecha y autor                              |
| Registro              | /registro                  | Formulario de creación de cuenta                                                             |
| Inicio de sesión      | /login                     | Autenticación de usuarios existentes                                                         |
| Perfil                | /perfil                    | Gestión de cuenta, noticias guardadas y preferencias                                         |
| Suscripción           | /suscripcion               | Planes de suscripción: Gratuito, Premium y Anual                                             |
| Quiénes somos         | /quienes-somos             | Información del equipo editorial y misión del medio                                          |
| Contacto              | /contacto                  | Formulario de contacto                                                                       |
| Términos y Privacidad | /terminos, /privacidad     | Páginas legales institucionales                                                              |

**2.2 Secciones de Noticias Categorizadas**

La plataforma contará con las siguientes secciones de contenido, cada una con su propia página de listado y filtros:

- **Nacional:** /noticias/nacional
- **Internacional:** /noticias/internacional
- **Política:** /noticias/politica
- **Economía:** /noticias/economia
- **Tecnología:** /noticias/tecnologia
- **Deportes:** /noticias/deportes
- **Cultura y Entretenimiento:** /noticias/cultura
- **Ciencia y Salud:** /noticias/ciencia
- **Opinión:** /noticias/opinion
- **Multimedia:** /multimedia

Cada sección de categoría incluirá:

- Listado de artículos con imagen, título, autor, fecha y tiempo estimado de lectura
- Filtros: más recientes, más leídos, esta semana
- Paginación de resultados
- Artículo destacado en formato expandido al inicio del listado

**2.3 Vista de Artículo Individual**

Cada artículo contará con los siguientes elementos:

- Etiqueta de categoría, título, bajada (trailText) y tiempo de lectura
- Nombre del autor con avatar, fecha de publicación
- Imagen o video principal en alta resolución
- Cuerpo completo del artículo (bodyText de The Guardian API)
- Galería multimedia adicional (imágenes en múltiples resoluciones)
- Sección de artículos relacionados (sidebar derecho)
- Botones de compartir en redes sociales
- Widget de suscripción al newsletter (sidebar)
- Breadcrumb de navegación (Inicio > Categoría > Artículo)

**2.4 Carruseles Interactivos (Página de Inicio)**

La página de inicio contará con dos tipos de carruseles:

**Carrusel Principal - Noticias Destacadas**

- 5 noticias destacadas en formato horizontal expandible
- La primera noticia ocupa el 60% del ancho por defecto
- Al hacer hover sobre cualquier noticia, esta se expande y revela título, descripción y metadatos
- Transición suave (CSS cubic-bezier) con efecto de zoom en imagen
- Altura fija de 400px con imágenes en formato landscape

**Carruseles por Categoría**

- Una sección por cada categoría principal (Tecnología, Deportes, Ciencia, Cultura)
- 3 artículos por categoría en formato expandible idéntico al carrusel principal
- El primer artículo de cada categoría ocupa mayor proporción inicial
- Enlace "Ver todo" que lleva a la página completa de la categoría
- Altura de 248px por carrusel de categoría

**2.5 Sistema de Búsqueda**

- Barra de búsqueda en sidebar con acceso rápido mediante tecla "/"
- Página de resultados dedicada (/buscar) con filtros por categoría, fecha y autor
- Vista previa de cada resultado con imagen, título, descripción y metadatos
- Búsqueda activada con tecla Enter o botón de búsqueda
- Mensaje amigable cuando no hay resultados

**2.6 Sistema de Registro y Autenticación (Firebase)**

La autenticación se implementará mediante Firebase Authentication, eliminando la necesidad de un backend propio. Firebase se integra directamente desde el frontend con JavaScript.

- Registro con nombre, correo electrónico y contraseña
- Inicio de sesión con correo / contraseña
- Inicio de sesión con Google (OAuth)
- Inicio de sesión con Apple (OAuth)
- Recuperación de contraseña por correo
- Protección de rutas para contenido exclusivo de suscriptores (premium)
- Perfil de usuario: noticias guardadas, preferencias de categorías y plan activo

**2.7 Sistema de Suscripción**

La plataforma ofrecerá tres planes de acceso:

| **Plan** | **Precio** | **Período**      | **Características principales**                                                                  |
| -------- | ---------- | ---------------- | ------------------------------------------------------------------------------------------------ |
| Gratuito | \$0        | Permanente       | 5 artículos/día, noticias generales, newsletter semanal, app móvil                               |
| Premium  | \$9        | Mensual          | Artículos ilimitados, contenido exclusivo, newsletter diario, sin publicidad, archivo histórico  |
| Anual    | \$79       | Anual (30% dto.) | Todo Premium + acceso anticipado, eventos exclusivos, descarga de artículos, soporte prioritario |

**2.8 Sección Multimedia**

- Galería de videos con thumbnail, título y duración. Reproducción mediante botón de play
- Galería de fotos en cuadrícula 4 columnas con efecto zoom al hover
- Videos integrados mediante YouTube Data API v3 (búsqueda por tema/keyword)
- Imágenes de respaldo: Pexels API o Pixabay API cuando la noticia no trae imagen propia

**2.9 Newsletter**

- Formulario de suscripción al final de la página de inicio (home)
- Campo de correo electrónico + botón de suscripción
- Widget compacto de newsletter en sidebar del artículo individual
- Mensaje de confirmación y política de no spam visible

**2.10 Ticker de Últimas Noticias**

- Banda animada en la parte superior del contenido (bajo el sidebar)
- Etiqueta "Ahora" en naranja seguida de titulares en desplazamiento continuo
- Alimentado con los titulares más recientes de la API

**3\. Integración de APIs de Contenido**

El contenido de la plataforma se obtendrá en tiempo real mediante APIs de terceros. No se republicará el artículo completo con fines propios; solo se mostrará titular, descripción, imagen de vista previa y enlace al artículo original, siguiendo el modelo estándar de agregadores como Google News. Al tener acceso al body completo por The Guardian API, se mostrará el cuerpo del artículo de esa fuente específicamente.

**3.1 APIs Seleccionadas**

| **API**                | **Uso**                      | **Límite gratuito**   | **Campos clave**                                                         |
| ---------------------- | ---------------------------- | --------------------- | ------------------------------------------------------------------------ |
| The Guardian API       | Fuente principal de noticias | 500 req/día           | headline, bodyText, byline, thumbnail, trailText, elements (image/video) |
| YouTube Data API v3    | Sección de videos por tema   | Cuota diaria gratuita | videoId, title, thumbnail, duration, embed                               |
| Pexels API / Pixabay   | Imágenes de respaldo         | Sin límite estricto   | src (large), photographer, alt                                           |
| Mock Data (JSON local) | Respaldo offline / prototipo | Ilimitado (local)     | Todos los campos simulados                                               |

**3.2 Estructura de Respuesta - The Guardian API (Referencia)**

Los endpoints principales que se consumirán son:

**Endpoint /search - Listado de artículos**

Parámetros: q (búsqueda), section (categoría), show-fields=thumbnail,bodyText,byline,trailText

| **Campo JSON**          | **Descripción y uso en la plataforma**                         |
| ----------------------- | -------------------------------------------------------------- |
| id                      | Identificador único del artículo (usado para construir la URL) |
| sectionId / sectionName | Categoría de la noticia                                        |
| webPublicationDate      | Fecha y hora de publicación                                    |
| webTitle                | Título del artículo                                            |
| fields.byline           | Nombre del autor                                               |
| fields.thumbnail        | URL de imagen de vista previa (460px ancho)                    |
| fields.trailText        | Descripción corta para tarjetas de noticia                     |
| fields.bodyText         | Cuerpo completo del artículo                                   |

**Endpoint /\[article-id\] - Artículo individual**

Parámetros adicionales: show-elements=image,video para obtener multimedia en múltiples resoluciones (300px, 700px, 1200px de ancho) y videos en formato MP4.

**4\. Requisitos No Funcionales**

**Rendimiento**

- Carga inicial de la página < 3 segundos en conexión estándar
- Las llamadas a la API se realizarán de forma asíncrona (async/await) para no bloquear el render
- Imágenes servidas en tamaño apropiado para el contexto (thumbnail en listados, imagen completa en artículo)

**Accesibilidad**

- Atributos alt en todas las imágenes
- Contraste de color adecuado según WCAG 2.1 AA
- Navegación funcional mediante teclado
- Etiquetas semánticas HTML5 (nav, main, article, aside, header, footer)

**SEO y Metadatos**

- Meta tags descriptivos en cada página
- Títulos de página dinámicos según la sección o artículo
- URLs amigables con slugs descriptivos

**Seguridad**

- Autenticación gestionada íntegramente por Firebase (no se almacenan contraseñas en el frontend)
- Las API keys de terceros (The Guardian, YouTube) no se expondrán directamente en el cliente en producción
- Protección de rutas premium según el estado de autenticación y plan del usuario

**Escalabilidad**

- Arquitectura preparada para migración futura a React o Next.js sin reescritura total
- Firebase Firestore como base de datos para escalar usuarios y datos guardados
- Separación clara entre capa de presentación y capa de datos (módulos JS independientes)

**5\. Diseño Visual y Estilo**

El diseño visual de Nexus está inspirado en la identidad visual de periódicos digitales de referencia, combinando la elegancia editorial de The Guardian con una estructura de navegación lateral similar a herramientas como Notion o Linear. La paleta de colores fue definida previamente por el cliente.

**5.1 Paleta de Colores**

| **Rol**                     | **Color**                       | **Hex** |
| --------------------------- | ------------------------------- | ------- |
| Background principal        | Crema grisáceo                  | #eff0f3 |
| Headline / Textos fuertes   | Negro profundo                  | #0d0d0d |
| Párrafo / Cuerpo            | Gris oscuro                     | #2a2a2a |
| Acento / CTA / Botones      | Naranja vibrante                | #ff8e3c |
| Texto sobre botón           | Negro profundo                  | #0d0d0d |
| Secundario (cards, sidebar) | Blanco puro                     | #fffffe |
| Terciario / Destacado       | Rosa-magenta                    | #d9376e |
| Sidebar fijo                | Negro profundo (igual headline) | #0d0d0d |

**5.2 Tipografía**

- Títulos y encabezados: Cormorant Garamond (serif elegante) - Google Fonts, gratuita
- Cuerpo, navegación y UI: Outfit (sans-serif limpia) - Google Fonts, gratuita
- Pesos usados: 400 (regular), 500 (medium), 600 (semibold), 700 (bold)

**5.3 Layout y Estructura Visual**

- Sidebar fijo de 230px de ancho en fondo oscuro (#0d0d0d) con navegación por secciones
- Barra de búsqueda fija al fondo del sidebar con acceso mediante tecla "/"
- Ticker de últimas noticias animado bajo la barra superior del contenido
- Contenido principal con padding generoso (36px top, 40px laterales)
- Cards con border-radius 12px, bordes sutiles y transiciones al hover
- Carruseles con efecto de expansión flex (cubic-bezier 0.4, 0, 0.2, 1)
- Diseño responsive: adaptación para móvil y tablet (sidebar colapsable)
- Gradiente de imagen a texto en carruseles: rgba(0,0,0,0.82) a transparent

**6\. Stack Tecnológico**

| **Capa**             | **Tecnología**                             | **Justificación**                                                                                        |
| -------------------- | ------------------------------------------ | -------------------------------------------------------------------------------------------------------- |
| Frontend             | HTML5 + CSS3 + JavaScript (ES6+)           | Base del desarrollador, sin curva de aprendizaje adicional. Ideal para proyecto académico de maquetación |
| Estilos              | CSS puro con variables CSS, Flexbox y Grid | Control total del diseño, sin dependencias de frameworks UI                                              |
| Tipografía           | Google Fonts (Cormorant Garamond + Outfit) | Gratuitas, de alta calidad, carga desde CDN                                                              |
| Noticias             | The Guardian Open Platform API             | Imágenes consistentes, artículo completo, 500 req/día gratis                                             |
| Videos               | YouTube Data API v3                        | Gratuita, confiable, permite búsqueda por keyword y embed                                                |
| Imágenes respaldo    | Pexels API / Pixabay API                   | Stock fotográfico de alta calidad, 100% gratuito y libre de derechos                                     |
| Autenticación        | Firebase Authentication                    | Sin backend propio, integración directa en JS, OAuth incluido                                            |
| Base de datos        | Firebase Firestore                         | NoSQL en tiempo real, plan gratuito suficiente para el proyecto                                          |
| Hosting              | Firebase Hosting                           | Gratuito, SSL automático, integración nativa con Firebase Auth                                           |
| Asistencia de código | Claude Sonnet 4.6 (Anthropic)              | Generación, revisión y debugging de código en cada etapa del desarrollo                                  |
| Datos de prueba      | Mock Data (JSON local)                     | Respaldo para desarrollo offline y presentaciones sin conexión                                           |

**7\. Roles de Usuario**

**Visitante (no registrado)**

- Acceso a 5 artículos por día (límite del plan gratuito)
- Búsqueda básica de noticias
- Visualización de la página de inicio y categorías
- Acceso a la sección de suscripción y registro

**Usuario registrado (plan gratuito)**

- Todo lo anterior sin límite de artículos
- Guardar artículos favoritos en perfil
- Personalización de categorías preferidas
- Recepción del newsletter semanal

**Suscriptor Premium**

- Acceso ilimitado a todo el contenido
- Contenido exclusivo marcado como Premium
- Newsletter diario
- Navegación sin publicidad
- Acceso al archivo histórico
- Descarga de artículos (plan Anual)

**Administrador (futuro - panel /admin)**

- Gestión de artículos propios y categorías
- Gestión de usuarios y planes de suscripción
- Moderación de comentarios
- Panel de estadísticas de lectura

**8\. Plan de Entrega y Estructura de Archivos**

**8.1 Fases de Desarrollo**

**Fase 1 - Maquetación y Layout**

- Estructura HTML de todas las páginas
- Sistema de navegación (sidebar, ticker, routing básico)
- Diseño visual completo con la paleta definida
- Carruseles expandibles funcionales con datos mock
- Formulario de newsletter (visual)
- Páginas: Home, Categoría, Artículo, Auth, Suscripción, Multimedia, Búsqueda

**Fase 2 - Integración de APIs**

- Conexión a The Guardian API (noticias reales con imágenes)
- Integración YouTube Data API v3 (sección multimedia)
- Sistema de búsqueda funcional contra la API
- Imágenes de respaldo con Pexels/Pixabay API
- Ticker alimentado con titulares reales

**Fase 3 - Autenticación y Suscripción**

- Configuración de Firebase Authentication
- Registro e inicio de sesión (correo + Google + Apple)
- Protección de rutas para contenido premium
- Perfil de usuario con artículos guardados
- Integración visual de planes de suscripción

**Fase 4 - Optimización y Entrega**

- Revisión de responsive design (móvil y tablet)
- Verificación de accesibilidad básica (alt, contraste, teclado)
- Despliegue en Firebase Hosting
- Documentación final y README

**8.2 Estructura de Archivos del Proyecto**

La organización del proyecto seguirá la siguiente estructura de carpetas:

nexus/

├── index.html (Home)

├── categoria.html (Categorías)

├── articulo.html (Vista de artículo)

├── multimedia.html

├── buscar.html

├── auth.html (Login + Registro)

├── suscripcion.html

├── quienes-somos.html

├── contacto.html

├── assets/

│ ├── css/

│ │ ├── style.css (Estilos globales y variables)

│ │ ├── components.css (Cards, carruseles, sidebar)

│ │ └── responsive.css

│ ├── js/

│ │ ├── main.js (Navegación, ticker, routing)

│ │ ├── api.js (The Guardian + YouTube API)

│ │ ├── auth.js (Firebase Authentication)

│ │ ├── carousel.js (Lógica de carruseles)

│ │ └── mock-data.js (Datos de respaldo offline)

│ └── images/

│ └── logo.svg

├── firebase.json

└── README.md

**9\. Consideraciones Adicionales**

**Modelo de acceso y paywall**

Aunque el proyecto es académico, se implementará la lógica visual de acceso diferenciado (contenido libre vs. premium) para demostrar el funcionamiento real de una plataforma de suscripción.

**Derechos de contenido**

No se republicará contenido completo con fines propios. Se seguirá el modelo de agregador: titular, descripción e imagen de vista previa con enlace al artículo original. El cuerpo completo solo se mostrará cuando la API lo permite explícitamente (The Guardian).

**Modo oscuro**

El sidebar permanece en fondo oscuro (#0d0d0d) con el resto del sitio en tema claro (#eff0f3). Queda como mejora futura implementar un modo oscuro completo para todo el sitio.

**Diseño mobile-first**

Más del 70% del tráfico de noticias proviene de dispositivos móviles. El diseño se desarrollará con enfoque responsive desde el inicio, con el sidebar colapsable en pantallas pequeñas.

**SEO**

Un periódico digital vive del tráfico orgánico. Las URLs con slugs descriptivos, meta tags dinámicos y atributos Open Graph se implementarán desde la primera fase.

**Sin dependencia de frameworks UI**

Se utilizará CSS puro sin Bootstrap, Tailwind ni frameworks similares. Esto permite demostrar dominio real del lenguaje y facilita la evaluación académica del trabajo.

**Gestión del estado con Firebase**

Firebase Firestore gestionará los favoritos, preferencias y datos de usuario sin necesidad de un servidor propio, manteniendo la simplicidad del stack frontend.

Nexus - Documento de Especificación de Requerimientos v1.0 · Proyecto Académico · 2026