/* ============================================================
   NEXUS — config.js
   Configuración centralizada del proyecto
   ============================================================ */

const NEXUS_CONFIG = {

  // ─── API Keys ───────────────────────────────
  guardianApiKey: '072063e8-cd96-4c75-942d-fe6aa319dd1e',

  // ─── Guardian API Base ──────────────────────
  guardianBaseUrl: 'https://content.guardianapis.com',

  // ─── YouTube API ────────────────────────────
  youtube: {
    apiKey:   'AIzaSyAVO2wBq6eDDpjATMDfCBKdThSmBZmNSSE',
    baseUrl:  'https://www.googleapis.com/youtube/v3',
    maxResults: 6,            // videos por categoría en multimedia.html
    maxResultsArticulo: 1,    // video dentro del artículo
    relevanceLanguage: 'es',  // priorizar resultados en español
    regionCode: 'CO',         // priorizar resultados de Colombia
  },

  // ─── Búsquedas por categoría para multimedia.html ──
  youtubeQueries: {
    'Tecnología':     'noticias tecnología inteligencia artificial',
    'Deportes':       'noticias deportes Colombia highlights',
    'Ciencia':        'descubrimientos científicos naturaleza',
    'Internacional':  'noticias internacionales mundo hoy',
    'Cultura':        'cultura latinoamericana cine música arte',
    'Economía':       'economía finanzas noticias Colombia',
    'Política':       'política noticias análisis',
    'Nacional':       'noticias Colombia hoy',
  },

  // ─── Caché (minutos) ───────────────────────
  cache: {
    portada:    30,
    categoria:  20,
    articulo:   60,
    busqueda:   10,
    // YouTube cache durations
    youtube: {
      busquedaCategoria: 60,   // minutos — se actualiza cada hora
      busquedaArticulo:  120,  // minutos — más estable, 2 horas
      detalleVideo:      240,  // minutos — datos del video, 4 horas
    },
  },

  // ─── Paginación ─────────────────────────────
  articulos: {
    porPaginaHome:      3,   // por sección en el home
    porPaginaCategoria: 9,   // en página de categoría
    carouselPrincipal:  5,   // noticias destacadas
    ticker:             8,   // titulares del ticker
    relacionadas:       3,   // sidebar del artículo
    busqueda:           12,  // resultados de búsqueda
  },

  // ─── Categorías NEXUS → Guardian ────────────
  categorias: [
    { nombre: 'Nacional',       guardianId: 'world/colombia' },
    { nombre: 'Internacional',  guardianId: 'world'          },
    { nombre: 'Política',       guardianId: 'politics'       },
    { nombre: 'Economía',       guardianId: 'business'       },
    { nombre: 'Tecnología',     guardianId: 'technology'     },
    { nombre: 'Deportes',       guardianId: 'sport'          },
    { nombre: 'Cultura',        guardianId: 'culture'        },
    { nombre: 'Ciencia',        guardianId: 'science'        },
    { nombre: 'Opinión',        guardianId: 'commentisfree'  },
  ],

  // ─── Default API params ─────────────────────
  defaultApiParams: {
    'show-fields': 'headline,trailText,byline,thumbnail,bodyText,wordcount',
    'show-elements': 'image',
    'page-size': 10,
    'order-by': 'newest'
  },

  // ─── Imágenes de respaldo ───────────────────
  imagenRespaldoBase: 'https://picsum.photos/seed',

  // ─── UI ─────────────────────────────────────
  tickerVelocidad: 28,   // segundos para un ciclo completo
};
