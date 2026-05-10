/* ============================================================
   NEXUS — youtube-api.js
   Módulo de integración con YouTube Data API v3
   Depende de: config.js, cache.js
   ============================================================ */

const YouTubeAPI = (() => {
  'use strict';

  /* ─── Configuración interna ───────────────── */

  function _getConfig() {
    return {
      apiKey:            NEXUS_CONFIG.youtube.apiKey,
      baseUrl:           NEXUS_CONFIG.youtube.baseUrl,
      maxResults:        NEXUS_CONFIG.youtube.maxResults,
      maxResultsArticulo:NEXUS_CONFIG.youtube.maxResultsArticulo,
      relevanceLanguage: NEXUS_CONFIG.youtube.relevanceLanguage,
      regionCode:        NEXUS_CONFIG.youtube.regionCode,
    };
  }

  /* ─── Funciones auxiliares ─────────────────── */

  /**
   * Limpia el título de un artículo para usarlo como consulta de YouTube.
   * Elimina caracteres especiales y palabras comunes irrelevantes,
   * luego toma máximo las primeras 7 palabras significativas.
   *
   * @param {string} titulo — Título del artículo original
   * @returns {string} — Consulta limpia para YouTube
   *
   * Ejemplo:
   *   Input:  "Formula One: Kimi Antonelli wins F1 Miami GP – as it happened"
   *   Output: "Formula One Kimi Antonelli wins F1 Miami"
   */
  function limpiarTituloParaBusqueda(titulo) {
    if (!titulo) return '';

    // 1. Eliminar caracteres especiales
    let limpio = titulo
      .replace(/[–—|:«»""''"\u2018\u2019\u201C\u201D]/g, ' ')
      .replace(/[^\w\sáéíóúñüÁÉÍÓÚÑÜ]/g, ' ');

    // 2. Eliminar palabras comunes que no ayudan en la búsqueda
    const stopWords = [
      'as it happened', 'live', 'review', 'opinion', 'analysis',
      'first look', 'breaking', 'update', 'latest', 'exclusive',
      'watch', 'video', 'podcast', 'newsletter', 'the', 'a', 'an',
      'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of',
      'with', 'by', 'from', 'is', 'are', 'was', 'were', 'be',
      'been', 'being', 'have', 'has', 'had', 'do', 'does', 'did',
      'will', 'would', 'could', 'should', 'may', 'might', 'shall',
      'can', 'it', 'its', 'this', 'that', 'these', 'those'
    ];

    // Eliminar frases multipalabra primero
    const multiWordStop = ['as it happened', 'first look'];
    multiWordStop.forEach(phrase => {
      limpio = limpio.replace(new RegExp(phrase, 'gi'), ' ');
    });

    // Dividir en palabras y filtrar
    const palabras = limpio
      .split(/\s+/)
      .filter(w => w.length > 1)
      .filter(w => !stopWords.includes(w.toLowerCase()));

    // 3. Tomar máximo 7 palabras
    return palabras.slice(0, 7).join(' ').trim();
  }

  /**
   * Genera una clave de caché basada en un slug de artículo.
   * @param {string} titulo — Título del artículo
   * @returns {string}
   */
  function _slugFromTitle(titulo) {
    return (titulo || '')
      .toLowerCase()
      .replace(/[^\w\s]/g, '')
      .replace(/\s+/g, '-')
      .substring(0, 60);
  }

  /**
   * Normaliza un resultado crudo de YouTube al formato interno de NEXUS.
   * @param {Object} rawVideo — Resultado crudo del endpoint search.list
   * @returns {Object} — Video normalizado
   */
  function normalizeVideo(rawVideo) {
    if (!rawVideo) return null;

    const videoId = typeof rawVideo.id === 'object'
      ? rawVideo.id.videoId
      : rawVideo.id;

    const snippet = rawVideo.snippet || {};

    return {
      id:            videoId,
      titulo:        snippet.title || 'Sin título',
      canal:         snippet.channelTitle || '',
      descripcion:   snippet.description || '',
      fechaPublicacion: snippet.publishedAt || '',
      thumbnails: {
        medium: snippet.thumbnails?.medium?.url || '',
        high:   snippet.thumbnails?.high?.url   || '',
        maxres: snippet.thumbnails?.maxres?.url  || null,
      },
      embedUrl: `https://www.youtube.com/embed/${videoId}?rel=0&modestbranding=1&autoplay=0`,
      watchUrl: `https://www.youtube.com/watch?v=${videoId}`,
    };
  }

  /* ─── Fetch con manejo de errores ─────────── */

  /**
   * Realiza una petición a YouTube Data API v3.
   * @param {string}  endpoint   — e.g. '/search'
   * @param {Object}  params     — Parámetros de consulta
   * @param {string}  cacheKey   — Clave para el caché
   * @param {number}  cacheDur   — Duración en minutos
   * @returns {Promise<Object|null>}
   */
  async function _fetchYouTube(endpoint, params = {}, cacheKey = '', cacheDur = 60) {

    // 1. Verificar caché primero (CRÍTICO: 100 búsquedas/día)
    if (cacheKey) {
      const cached = CacheManager.get(cacheKey);
      if (cached) {
        console.log(`[YouTubeAPI] Caché hit: ${cacheKey}`);
        return cached;
      }
    }

    // 2. Construir URL
    const config = _getConfig();
    const url = new URL(endpoint, config.baseUrl);

    // Agregar API key
    url.searchParams.set('key', config.apiKey);

    // Agregar parámetros específicos
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null) {
        url.searchParams.set(k, v);
      }
    });

    // 3. Fetch con timeout de 6 segundos
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 6000);

      const response = await fetch(url.toString(), {
        signal: controller.signal
      });
      clearTimeout(timeoutId);

      // Manejar errores HTTP
      if (response.status === 403) {
        console.warn('[YouTubeAPI] Quota excedida (403). Intentando caché expirada...');
        if (cacheKey) {
          const stale = CacheManager.getStale(cacheKey);
          if (stale) return stale;
        }
        return null;
      }

      if (response.status === 400) {
        console.error('[YouTubeAPI] YouTube API key no configurada en config.js o parámetros inválidos (400).');
        return null;
      }

      if (!response.ok) {
        console.warn(`[YouTubeAPI] Error HTTP ${response.status}`);
        throw new Error(`HTTP_ERROR_${response.status}`);
      }

      const data = await response.json();

      // 4. Guardar en caché
      if (cacheKey && data) {
        CacheManager.set(cacheKey, data, cacheDur);
      }

      return data;

    } catch (error) {
      // Timeout
      if (error.name === 'AbortError') {
        console.warn('[YouTubeAPI] Timeout (>6s). Intentando caché expirada...');
      }

      // Sin conexión
      if (error.message === 'Failed to fetch' || error.name === 'TypeError') {
        console.warn('[YouTubeAPI] Sin conexión a internet.');
      }

      // Intentar caché expirada como fallback
      if (cacheKey) {
        const stale = CacheManager.getStale(cacheKey);
        if (stale) {
          console.log(`[YouTubeAPI] Usando caché expirada para: ${cacheKey}`);
          return stale;
        }
      }

      // No romper la página — retornar null silenciosamente
      return null;
    }
  }

  /* ─── API Pública ─────────────────────────── */

  /**
   * Busca videos por categoría para multimedia.html.
   * Traduce el nombre de categoría en español al query de búsqueda
   * usando NEXUS_CONFIG.youtubeQueries.
   *
   * @param {string} categoria — Nombre de la categoría (ej: 'Tecnología')
   * @returns {Promise<Array>} — Array de videos normalizados (vacío si falla)
   */
  async function buscarPorCategoria(categoria) {
    const config = _getConfig();
    const query = NEXUS_CONFIG.youtubeQueries[categoria];

    if (!query) {
      console.warn(`[YouTubeAPI] No hay query definida para categoría: "${categoria}"`);
      return [];
    }

    const cacheKey = `yt_cat_${categoria.toLowerCase().replace(/\s+/g, '_')}`;
    const cacheDur = NEXUS_CONFIG.cache.youtube.busquedaCategoria;

    const params = {
      part:              'snippet',
      type:              'video',
      q:                 query,
      videoEmbeddable:   'true',      // CRÍTICO: solo videos embebibles
      videoDuration:     'medium',    // 4-20 min (noticias reales)
      maxResults:        config.maxResults,
      relevanceLanguage: config.relevanceLanguage,
      regionCode:        config.regionCode,
      order:             'date',
    };

    try {
      const data = await _fetchYouTube(
        `${config.baseUrl}/search`,
        params,
        cacheKey,
        cacheDur
      );

      if (!data || !data.items || !data.items.length) {
        return [];
      }

      return data.items.map(normalizeVideo).filter(Boolean);

    } catch (error) {
      console.warn(`[YouTubeAPI] buscarPorCategoria("${categoria}") error:`, error);
      return [];
    }
  }

  /**
   * Busca un video relacionado con el título de un artículo.
   * Limpia el título para mejorar la relevancia de los resultados.
   *
   * @param {string} tituloNoticia — Título del artículo de The Guardian
   * @returns {Promise<Object|null>} — Video normalizado o null
   */
  async function buscarPorTitulo(tituloNoticia) {
    if (!tituloNoticia) return null;

    const config = _getConfig();
    const queryLimpia = limpiarTituloParaBusqueda(tituloNoticia);

    if (!queryLimpia || queryLimpia.length < 3) {
      return null;
    }

    const slug = _slugFromTitle(tituloNoticia);
    const cacheKey = `yt_art_${slug}`;
    const cacheDur = NEXUS_CONFIG.cache.youtube.busquedaArticulo;

    const params = {
      part:              'snippet',
      type:              'video',
      q:                 queryLimpia,
      videoEmbeddable:   'true',      // CRÍTICO: solo videos embebibles
      videoDuration:     'any',       // artículo puede tener video corto
      maxResults:        config.maxResultsArticulo,
      relevanceLanguage: config.relevanceLanguage,
      regionCode:        config.regionCode,
    };

    try {
      const data = await _fetchYouTube(
        `${config.baseUrl}/search`,
        params,
        cacheKey,
        cacheDur
      );

      if (!data || !data.items || !data.items.length) {
        return null;
      }

      return normalizeVideo(data.items[0]);

    } catch (error) {
      console.warn(`[YouTubeAPI] buscarPorTitulo error:`, error);
      return null;
    }
  }

  /* ─── Interfaz pública ────────────────────── */
  return {
    buscarPorCategoria,
    buscarPorTitulo,
    normalizeVideo,
    limpiarTituloParaBusqueda,
  };

})();
