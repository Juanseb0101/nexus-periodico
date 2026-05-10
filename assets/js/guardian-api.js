/* ============================================================
   NEXUS — guardian-api.js
   Módulo de integración con The Guardian Open Platform API
   Depende de: config.js, cache.js, mock-data.js
   ============================================================ */

const GuardianAPI = (() => {
  'use strict';

  /* ─── Configuración interna ───────────────── */

  function _getConfig() {
    return {
      apiKey:  NEXUS_CONFIG.guardianApiKey,
      baseUrl: NEXUS_CONFIG.guardianBaseUrl,
      defaultParams: NEXUS_CONFIG.defaultApiParams
    };
  }

  /**
   * Mapa de categorías NEXUS (español) → secciones Guardian (inglés)
   */
  function _getCategoriaMap() {
    const map = {};
    NEXUS_CONFIG.categorias.forEach(c => {
      map[c.nombre] = c.guardianId;
    });
    return map;
  }

  /* ─── Funciones auxiliares ─────────────────── */

  /**
   * Formatea una fecha ISO a formato legible en español.
   * "2026-04-28T14:30:00Z" → "28 de abril de 2026"
   */
  function formatearFecha(isoString) {
    if (!isoString) return '';
    try {
      const date = new Date(isoString);
      const opciones = { year: 'numeric', month: 'long', day: 'numeric' };
      return date.toLocaleDateString('es-CO', opciones);
    } catch (e) {
      return isoString;
    }
  }

  /**
   * Calcula el tiempo estimado de lectura.
   * @param {number|string} wordcount 
   * @returns {string} "5 min lectura"
   */
  function calcularTiempoLectura(wordcount) {
    const palabras = parseInt(wordcount) || 0;
    const minutos = Math.max(1, Math.ceil(palabras / 200));
    return `${minutos} min lectura`;
  }

  /**
   * Extrae las URLs de imágenes de los elements de la API.
   * @param {Array} elements 
   * @returns {Array<{url: string, width: number}>}
   */
  function extraerImagenes(elements) {
    if (!elements || !Array.isArray(elements)) return [];

    const imagenes = [];
    elements.forEach(el => {
      if (el.type === 'image' && el.assets) {
        el.assets.forEach(asset => {
          if (asset.file) {
            imagenes.push({
              url:   asset.file,
              width: parseInt(asset.typeData?.width) || 0
            });
          }
        });
      }
    });

    // Ordenar por ancho (mayor primero)
    imagenes.sort((a, b) => b.width - a.width);
    return imagenes.map(img => img.url);
  }

  /**
   * Normaliza un artículo crudo de The Guardian al formato interno de NEXUS.
   * Compatible con el formato de mock-data.js.
   */
  function normalizeArticle(rawArticle) {
    const fields = rawArticle.fields || {};
    const slug = rawArticle.id ? rawArticle.id.split('/').pop() : 'articulo';
    const thumbnail = fields.thumbnail || null;
    const imagen = thumbnail || `${NEXUS_CONFIG.imagenRespaldoBase}/${slug}/800/450`;

    return {
      id:            rawArticle.id,
      slug:          slug,
      titulo:        fields.headline || rawArticle.webTitle || 'Sin título',
      categoria:     rawArticle.sectionName || '',
      categoriaId:   rawArticle.sectionId || '',
      autor:         fields.byline || 'Redacción NEXUS',
      fecha:         rawArticle.webPublicationDate || '',
      fechaFormato:  formatearFecha(rawArticle.webPublicationDate),
      tiempoLectura: calcularTiempoLectura(fields.wordcount),
      descripcion:   fields.trailText || '',
      cuerpo:        fields.bodyText || '',
      imagen:        imagen,
      imagenes:      extraerImagenes(rawArticle.elements),
      urlOriginal:   rawArticle.webUrl || '',
      esPremium:     false,
      // Campos extra para compatibilidad con mock-data
      tag:           rawArticle.sectionName || ''
    };
  }

  /* ─── Fetch con manejo de errores ─────────── */

  /**
   * Realiza una petición a The Guardian API con manejo robusto de errores.
   * @param {string}  endpoint   - Ruta relativa (e.g., '/search')
   * @param {Object}  params     - Parámetros de consulta adicionales
   * @param {string}  cacheKey   - Clave para el caché
   * @param {number}  cacheDur   - Duración del caché en minutos
   * @returns {Promise<Object>}  - Respuesta de la API parseada
   */
  async function _fetchGuardian(endpoint, params = {}, cacheKey = '', cacheDur = 20) {

    // 1. Verificar caché primero
    if (cacheKey) {
      const cached = CacheManager.get(cacheKey);
      if (cached) {
        return cached;
      }
    }

    // 2. Construir URL
    const config = _getConfig();
    const url = new URL(endpoint, config.baseUrl);
    
    // Params por defecto
    url.searchParams.set('api-key', config.apiKey);
    Object.entries(config.defaultParams).forEach(([k, v]) => {
      if (!params.hasOwnProperty(k)) {
        url.searchParams.set(k, v);
      }
    });
    
    // Params específicos
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null) {
        url.searchParams.set(k, v);
      }
    });

    // 3. Fetch con timeout de 5 segundos
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);

      const response = await fetch(url.toString(), {
        signal: controller.signal
      });
      clearTimeout(timeoutId);

      // Manejar errores HTTP
      if (response.status === 401) {
        console.error('[GuardianAPI] API Key inválida (401). Revisa config.js.');
        throw new Error('API_KEY_INVALID');
      }

      if (response.status === 429) {
        console.warn('[GuardianAPI] Límite de solicitudes alcanzado (429). Usando caché expirada.');
        // Intentar usar caché expirada
        if (cacheKey) {
          const stale = CacheManager.getStale(cacheKey);
          if (stale) return stale;
        }
        throw new Error('RATE_LIMIT');
      }

      if (!response.ok) {
        throw new Error(`HTTP_ERROR_${response.status}`);
      }

      const data = await response.json();
      const result = data.response;

      // 4. Guardar en caché
      if (cacheKey && result) {
        CacheManager.set(cacheKey, result, cacheDur);
      }

      return result;

    } catch (error) {
      // Timeout (AbortError)
      if (error.name === 'AbortError') {
        console.warn('[GuardianAPI] Timeout (>5s). Usando fallback.');
      }

      // Sin conexión
      if (error.message === 'Failed to fetch' || error.name === 'TypeError') {
        console.warn('[GuardianAPI] Sin conexión a internet. Usando fallback.');
      }

      // Para errores 429, intentar caché expirada
      if (error.message === 'RATE_LIMIT' && cacheKey) {
        const stale = CacheManager.getStale(cacheKey);
        if (stale) return stale;
      }

      // Re-lanzar para que el llamador maneje con mock-data
      throw error;
    }
  }

  /* ─── Funciones de la API pública ─────────── */

  /**
   * Obtiene las noticias más recientes para el carrusel principal.
   * Prioriza noticias con thumbnail disponible.
   * @param {number} cantidad - Número de noticias (default 5)
   * @returns {Promise<Array>} - Array de artículos normalizados
   */
  async function getPortada(cantidad) {
    const pageSize = cantidad || NEXUS_CONFIG.articulos.carouselPrincipal;
    const cacheKey = `portada_${pageSize}`;
    const cacheDur = NEXUS_CONFIG.cache.portada;

    try {
      const result = await _fetchGuardian('/search', {
        'page-size':    pageSize + 5, // pedir extras para filtrar sin thumbnail
        'order-by':     'newest',
        'show-fields':  'headline,trailText,byline,thumbnail,wordcount',
        'show-elements': 'image'
      }, cacheKey, cacheDur);

      if (!result || !result.results) {
        throw new Error('NO_RESULTS');
      }

      // Priorizar artículos con thumbnail
      let articulos = result.results.map(normalizeArticle);
      const conImagen = articulos.filter(a => a.imagen && !a.imagen.includes('picsum'));
      const sinImagen = articulos.filter(a => !a.imagen || a.imagen.includes('picsum'));

      articulos = [...conImagen, ...sinImagen].slice(0, pageSize);
      return articulos;

    } catch (error) {
      console.warn('[GuardianAPI] getPortada fallback a mock-data:', error.message);
      // Fallback a mock-data.js
      if (typeof getNoticiasDestacadas === 'function') {
        return getNoticiasDestacadas(pageSize);
      }
      return typeof NOTICIAS !== 'undefined' ? NOTICIAS.slice(0, pageSize) : [];
    }
  }

  /**
   * Obtiene noticias de una categoría específica.
   * @param {string} categoria - Nombre de la categoría en español
   * @param {number} pagina    - Número de página (default 1)
   * @param {number} pageSize  - Artículos por página (opcional)
   * @returns {Promise<{articulos: Array, total: number, paginas: number}>}
   */
  async function getCategoria(categoria, pagina = 1, pageSize) {
    const map = _getCategoriaMap();
    const seccion = map[categoria] || categoria.toLowerCase();
    const size = pageSize || NEXUS_CONFIG.articulos.porPaginaCategoria;
    const cacheKey = `cat_${seccion}_p${pagina}_s${size}`;
    const cacheDur = NEXUS_CONFIG.cache.categoria;

    try {
      const result = await _fetchGuardian('/search', {
        'section':      seccion,
        'page':         pagina,
        'page-size':    size,
        'order-by':     'newest',
        'show-fields':  'headline,trailText,byline,thumbnail,wordcount',
        'show-elements': 'image'
      }, cacheKey, cacheDur);

      if (!result || !result.results) {
        throw new Error('NO_RESULTS');
      }

      return {
        articulos: result.results.map(normalizeArticle),
        total:     result.total || 0,
        paginas:   result.pages || 1
      };

    } catch (error) {
      console.warn(`[GuardianAPI] getCategoria(${categoria}) fallback:`, error.message);
      // Fallback a mock-data.js
      if (typeof getNoticiasPorCategoria === 'function') {
        const mock = getNoticiasPorCategoria(categoria);
        return {
          articulos: mock.length ? mock : (typeof NOTICIAS !== 'undefined' ? NOTICIAS.slice(0, size) : []),
          total:     mock.length || 0,
          paginas:   1
        };
      }
      return { articulos: [], total: 0, paginas: 1 };
    }
  }

  /**
   * Obtiene un artículo completo por su ID.
   * @param {string} articleId - ID del artículo (e.g., "technology/2026/may/01/...")
   * @returns {Promise<Object>} - Artículo normalizado
   */
  async function getArticulo(articleId) {
    const cacheKey = `art_${articleId.replace(/\//g, '_')}`;
    const cacheDur = NEXUS_CONFIG.cache.articulo;

    try {
      const result = await _fetchGuardian(`/${articleId}`, {
        'show-fields':   'headline,trailText,byline,thumbnail,bodyText,wordcount',
        'show-elements': 'image,video'
      }, cacheKey, cacheDur);

      if (!result || !result.content) {
        throw new Error('NO_CONTENT');
      }

      return normalizeArticle(result.content);

    } catch (error) {
      console.warn(`[GuardianAPI] getArticulo(${articleId}) fallback:`, error.message);
      // Intentar buscar por slug en mock-data
      const slug = articleId.split('/').pop();
      if (typeof getNoticiasPorSlug === 'function') {
        const mock = getNoticiasPorSlug(slug);
        if (mock) return mock;
      }
      // Devolver el primer artículo mock como último recurso
      return typeof NOTICIAS !== 'undefined' ? NOTICIAS[0] : null;
    }
  }

  /**
   * Búsqueda de texto libre contra la API.
   * @param {string} query     - Término de búsqueda
   * @param {Object} filtros   - Filtros opcionales { seccion, desde, hasta }
   * @returns {Promise<{articulos: Array, total: number}>}
   */
  async function buscar(query, filtros = {}) {
    const size = NEXUS_CONFIG.articulos.busqueda;
    const cacheKey = `busq_${query}_${JSON.stringify(filtros)}`;
    const cacheDur = NEXUS_CONFIG.cache.busqueda;

    const params = {
      'q':            query,
      'page-size':    size,
      'order-by':     'relevance',
      'show-fields':  'headline,trailText,byline,thumbnail,wordcount',
      'show-elements': 'image'
    };

    // Filtros opcionales
    if (filtros.seccion) {
      const map = _getCategoriaMap();
      params['section'] = map[filtros.seccion] || filtros.seccion;
    }
    if (filtros.desde) {
      params['from-date'] = filtros.desde; // YYYY-MM-DD
    }
    if (filtros.hasta) {
      params['to-date'] = filtros.hasta;
    }

    try {
      const result = await _fetchGuardian('/search', params, cacheKey, cacheDur);

      if (!result || !result.results) {
        throw new Error('NO_RESULTS');
      }

      return {
        articulos: result.results.map(normalizeArticle),
        total:     result.total || 0
      };

    } catch (error) {
      console.warn(`[GuardianAPI] buscar("${query}") fallback:`, error.message);
      if (typeof buscarNoticias === 'function') {
        const mock = buscarNoticias(query);
        return { articulos: mock, total: mock.length };
      }
      return { articulos: [], total: 0 };
    }
  }

  /**
   * Obtiene artículos relacionados (misma sección, excluyendo el actual).
   * @param {string} seccion   - ID de sección Guardian
   * @param {string} excludeId - ID del artículo a excluir
   * @returns {Promise<Array>} - Array de artículos normalizados
   */
  async function getRelacionadas(seccion, excludeId) {
    const cantidad = NEXUS_CONFIG.articulos.relacionadas;
    const cacheKey = `rel_${seccion}_ex_${(excludeId || '').replace(/\//g, '_')}`;
    const cacheDur = NEXUS_CONFIG.cache.categoria;

    try {
      const result = await _fetchGuardian('/search', {
        'section':      seccion,
        'page-size':    cantidad + 2, // pedir extras para compensar la exclusión
        'order-by':     'newest',
        'show-fields':  'headline,trailText,byline,thumbnail,wordcount',
        'show-elements': 'image'
      }, cacheKey, cacheDur);

      if (!result || !result.results) {
        throw new Error('NO_RESULTS');
      }

      let articulos = result.results
        .map(normalizeArticle)
        .filter(a => a.id !== excludeId);

      return articulos.slice(0, cantidad);

    } catch (error) {
      console.warn('[GuardianAPI] getRelacionadas fallback:', error.message);
      // Fallback a mock-data
      if (typeof NOTICIAS !== 'undefined') {
        return NOTICIAS
          .filter(n => n.id !== excludeId)
          .slice(0, cantidad);
      }
      return [];
    }
  }

  /* ─── Interfaz pública ────────────────────── */
  return {
    getPortada,
    getCategoria,
    getArticulo,
    buscar,
    getRelacionadas,
    // Exportar utilidades para uso externo
    formatearFecha,
    calcularTiempoLectura,
    normalizeArticle
  };

})();
