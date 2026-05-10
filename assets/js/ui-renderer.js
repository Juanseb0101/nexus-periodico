/* ============================================================
   NEXUS — ui-renderer.js
   Renderizado dinámico de HTML para cada componente.
   Genera markup a partir del formato interno normalizado.
   Depende de: config.js, guardian-api.js
   ============================================================ */

const Renderer = (() => {
  'use strict';

  /* ─── Helpers internos ────────────────────── */

  /**
   * Asegura que una imagen nunca esté vacía o rota.
   * Usa picsum con el slug como seed si no hay thumbnail.
   */
  function _safeImage(src, slug, width = 800, height = 450) {
    if (src && src.trim() !== '') return src;
    const seed = slug || 'nexus-' + Math.random().toString(36).substr(2, 6);
    return `${NEXUS_CONFIG.imagenRespaldoBase}/${seed}/${width}/${height}`;
  }

  /**
   * Genera un enlace al artículo.
   * Si el artículo tiene un ID de Guardian, usar ?id=; si tiene slug, usar ?slug=
   */
  function _articleLink(articulo) {
    if (articulo.id && articulo.id.includes('/')) {
      return `articulo.html?id=${encodeURIComponent(articulo.id)}`;
    }
    return `articulo.html?slug=${encodeURIComponent(articulo.slug || articulo.id)}`;
  }

  /**
   * Obtiene la fecha formateada del artículo.
   */
  function _fecha(articulo) {
    if (articulo.fechaFormato) return articulo.fechaFormato;
    if (articulo.fecha) {
      if (typeof GuardianAPI !== 'undefined' && GuardianAPI.formatearFecha) {
        return GuardianAPI.formatearFecha(articulo.fecha);
      }
      return typeof formatearFecha === 'function' ? formatearFecha(articulo.fecha) : articulo.fecha;
    }
    return '';
  }

  /**
   * Obtiene el tiempo de lectura.
   */
  function _tiempoLectura(articulo) {
    return articulo.tiempoLectura || '';
  }

  /* ─── Componentes de renderizado ──────────── */

  /**
   * Genera el HTML de un ítem del carrusel expandible principal.
   * @param {Object}  articulo   - Artículo normalizado
   * @param {boolean} esPrimero  - Si es el primer ítem (featured)
   * @returns {string} HTML string
   */
  function carouselItem(articulo, esPrimero = false) {
    const imagen = _safeImage(articulo.imagen, articulo.slug);
    const link = _articleLink(articulo);
    const claseExtra = esPrimero ? ' carousel-item--featured' : '';
    const categoria = articulo.categoria || articulo.tag || '';
    const autor = articulo.autor || 'Redacción NEXUS';
    const tiempo = _tiempoLectura(articulo);
    const fecha = _fecha(articulo);
    const metaLine = [autor, fecha, tiempo].filter(Boolean).join(' · ');

    return `
      <div class="carousel-item${claseExtra}" data-slug="${articulo.slug || ''}" data-id="${articulo.id || ''}" onclick="window.location.href='${link}'">
        <img src="${imagen}" alt="${articulo.titulo}" loading="lazy">
        <div class="carousel-overlay">
          <div class="carousel-meta">
            <span class="category-tag">${categoria}</span>
            <h3>${articulo.titulo}</h3>
            <p class="meta-line">${metaLine}</p>
          </div>
        </div>
      </div>
    `;
  }

  /**
   * Genera el HTML de una card del carrusel de categoría
   * (versión compacta del carrusel principal).
   * @param {Object}  articulo  - Artículo normalizado
   * @param {boolean} esPrimero - Si es el primer ítem
   * @returns {string} HTML string
   */
  function categoryCard(articulo, esPrimero = false) {
    const imagen = _safeImage(articulo.imagen, articulo.slug);
    const link = _articleLink(articulo);
    const categoria = articulo.categoria || articulo.tag || '';
    const autor = articulo.autor || '';
    const tiempo = _tiempoLectura(articulo);
    const metaLine = [autor, tiempo].filter(Boolean).join(' · ');

    return `
      <div class="carousel-item${esPrimero ? ' carousel-item--featured' : ''}" data-slug="${articulo.slug || ''}" data-id="${articulo.id || ''}" onclick="window.location.href='${link}'">
        <img src="${imagen}" alt="${articulo.titulo}" loading="lazy">
        <div class="carousel-overlay">
          <div class="carousel-meta">
            <span class="category-tag">${categoria}</span>
            <h3>${articulo.titulo}</h3>
            <p class="meta-line">${metaLine}</p>
          </div>
        </div>
      </div>
    `;
  }

  /**
   * Genera el HTML de una card para la grilla de categorías.
   * @param {Object}  articulo   - Artículo normalizado
   * @param {boolean} destacado  - Si ocupa 2 columnas con imagen lateral
   * @returns {string} HTML string
   */
  function articleCard(articulo, destacado = false) {
    const imagen = _safeImage(articulo.imagen, articulo.slug);
    const link = _articleLink(articulo);
    const categoria = articulo.categoria || articulo.tag || '';
    const autor = articulo.autor || 'Redacción NEXUS';
    const fecha = _fecha(articulo);
    const tiempo = _tiempoLectura(articulo);

    if (destacado) {
      return `
        <a href="${link}" class="card-featured">
          <div class="card-image">
            <img src="${imagen}" alt="${articulo.titulo}" loading="lazy">
          </div>
          <div class="card-body">
            <span class="category-tag">${categoria}</span>
            <h3>${articulo.titulo}</h3>
            <p>${articulo.descripcion || ''}</p>
            <div class="card-footer">
              <span>${autor} · ${fecha}</span>
              <span>${tiempo}</span>
            </div>
          </div>
        </a>
      `;
    }

    return `
      <a href="${link}" class="card">
        <div class="card-image">
          <img src="${imagen}" alt="${articulo.titulo}" loading="lazy">
          <span class="category-tag">${categoria}</span>
          ${articulo.esPremium ? '<span class="badge badge--premium">Premium</span>' : ''}
        </div>
        <div class="card-body">
          <h4>${articulo.titulo}</h4>
          <p>${articulo.descripcion || ''}</p>
          <div class="card-footer">
            <span>${autor}</span>
            <span>${tiempo}</span>
          </div>
        </div>
      </a>
    `;
  }

  /**
   * Genera el HTML del cuerpo completo del artículo.
   * @param {Object} articulo - Artículo normalizado
   * @returns {Object} { header, hero, body, source }
   */
  function articleFull(articulo) {
    const imagen = _safeImage(articulo.imagen, articulo.slug);
    const categoria = articulo.categoria || '';
    const autor = articulo.autor || 'Redacción NEXUS';
    const fecha = _fecha(articulo);
    const tiempo = _tiempoLectura(articulo);
    const avatarSeed = autor.replace(/\s/g, '');

    const header = `
      <span class="category-tag">${categoria}</span>
      <h1>${articulo.titulo}</h1>
      <div class="article-author">
        <img src="https://picsum.photos/seed/${avatarSeed}/80/80" alt="${autor}">
        <div>
          <strong>${autor}</strong>
          <span> · ${fecha} · ${tiempo}</span>
        </div>
      </div>
    `;

    const hero = `
      <img src="${imagen}" alt="${articulo.titulo}" style="padding:0 2.5rem; border-radius: 12px;">
    `;

    // Construir cuerpo del artículo
    let bodyContent = '';
    if (articulo.cuerpo) {
      // Si tenemos bodyText de la API, dividir en párrafos
      const parrafos = articulo.cuerpo.split('\n').filter(p => p.trim().length > 0);
      if (parrafos.length > 1) {
        bodyContent = parrafos.map(p => `<p>${p}</p>`).join('');
      } else {
        // bodyText viene como un solo bloque de texto largo
        // Dividirlo en párrafos de ~3 oraciones
        const oraciones = articulo.cuerpo.split(/(?<=[.!?])\s+/);
        const grupos = [];
        for (let i = 0; i < oraciones.length; i += 3) {
          grupos.push(oraciones.slice(i, i + 3).join(' '));
        }
        bodyContent = grupos.map(g => `<p>${g}</p>`).join('');
      }
    } else if (articulo.descripcion) {
      bodyContent = `<p>${articulo.descripcion}</p>`;
    }

    // Botón para artículo original en The Guardian
    const sourceBtn = articulo.urlOriginal ? `
      <div style="margin-top: 2rem; padding-top: 1.5rem; border-top: 1px solid var(--border);">
        <a href="${articulo.urlOriginal}" target="_blank" rel="noopener noreferrer" class="btn btn-primary" style="font-family: var(--font-body);">
          Leer artículo completo en The Guardian →
        </a>
      </div>
    ` : '';

    const body = bodyContent + sourceBtn;

    return { header, hero, body };
  }

  /**
   * Genera el HTML de un ítem de artículos relacionados para el sidebar.
   * @param {Object} articulo - Artículo normalizado
   * @returns {string} HTML string
   */
  function relatedItem(articulo) {
    const imagen = _safeImage(articulo.imagen, articulo.slug, 150, 100);
    const link = _articleLink(articulo);
    const tiempo = _tiempoLectura(articulo);

    return `
      <a href="${link}" class="related-item">
        <img src="${imagen}" alt="${articulo.titulo}">
        <div>
          <h5>${articulo.titulo}</h5>
          <p class="meta-line">${tiempo}</p>
        </div>
      </a>
    `;
  }

  /**
   * Genera el HTML de un resultado de búsqueda.
   * Usa la misma estructura que articleCard pero sin formato destacado.
   * @param {Object} articulo - Artículo normalizado
   * @returns {string} HTML string
   */
  function searchResult(articulo) {
    return articleCard(articulo, false);
  }

  /* ─── Estados de UI ───────────────────────── */

  /**
   * Muestra skeleton loaders mientras carga la API.
   * @param {HTMLElement|string} contenedor - Elemento o ID del contenedor
   * @param {number}             cantidad   - Número de skeletons (default 3)
   * @param {string}             tipo       - 'carousel'|'card'|'category'|'article'|'related'
   */
  function loadingState(contenedor, cantidad = 3, tipo = 'card') {
    const el = typeof contenedor === 'string'
      ? document.getElementById(contenedor)
      : contenedor;
    if (!el) return;

    let skeletonHTML = '';

    switch (tipo) {
      case 'carousel':
        // Skeleton para carrusel principal
        for (let i = 0; i < cantidad; i++) {
          skeletonHTML += `
            <div class="carousel-item skeleton-carousel-item">
              <div class="skeleton skeleton--carousel"></div>
            </div>
          `;
        }
        break;

      case 'category':
        // Skeleton para carrusel de categoría
        for (let i = 0; i < cantidad; i++) {
          skeletonHTML += `
            <div class="carousel-item skeleton-carousel-item">
              <div class="skeleton skeleton--category-card"></div>
            </div>
          `;
        }
        break;

      case 'article':
        // Skeleton para artículo completo
        skeletonHTML = `
          <div class="skeleton-article">
            <div class="skeleton skeleton--tag"></div>
            <div class="skeleton skeleton--title"></div>
            <div class="skeleton skeleton--title-short"></div>
            <div class="skeleton skeleton--author-row">
              <div class="skeleton skeleton--avatar"></div>
              <div class="skeleton skeleton--author-text"></div>
            </div>
          </div>
        `;
        break;

      case 'article-hero':
        skeletonHTML = `
          <div class="skeleton skeleton--hero"></div>
        `;
        break;

      case 'article-body':
        skeletonHTML = `
          <div class="skeleton-article-body">
            <div class="skeleton skeleton--text-line"></div>
            <div class="skeleton skeleton--text-line"></div>
            <div class="skeleton skeleton--text-line-short"></div>
            <div class="skeleton skeleton--text-line"></div>
            <div class="skeleton skeleton--text-line"></div>
            <div class="skeleton skeleton--text-line-short"></div>
            <div class="skeleton skeleton--text-line"></div>
            <div class="skeleton skeleton--text-line"></div>
          </div>
        `;
        break;

      case 'related':
        // Skeleton para ítems de sidebar relacionados
        for (let i = 0; i < cantidad; i++) {
          skeletonHTML += `
            <div class="skeleton-related">
              <div class="skeleton skeleton--related-img"></div>
              <div>
                <div class="skeleton skeleton--related-title"></div>
                <div class="skeleton skeleton--related-meta"></div>
              </div>
            </div>
          `;
        }
        break;

      default:
        // Skeleton para cards de grilla
        for (let i = 0; i < cantidad; i++) {
          skeletonHTML += `
            <div class="skeleton-card">
              <div class="skeleton skeleton--card-img"></div>
              <div class="skeleton-card-body">
                <div class="skeleton skeleton--card-tag"></div>
                <div class="skeleton skeleton--card-title"></div>
                <div class="skeleton skeleton--card-title-short"></div>
                <div class="skeleton skeleton--card-desc"></div>
                <div class="skeleton skeleton--card-footer"></div>
              </div>
            </div>
          `;
        }
    }

    el.innerHTML = skeletonHTML;
  }

  /**
   * Muestra un mensaje de error con botón de reintentar.
   * @param {HTMLElement|string} contenedor - Elemento o ID
   * @param {string}             mensaje    - Mensaje de error
   * @param {Function}           onRetry    - Callback al hacer clic en reintentar
   */
  function errorState(contenedor, mensaje, onRetry) {
    const el = typeof contenedor === 'string'
      ? document.getElementById(contenedor)
      : contenedor;
    if (!el) return;

    const retryId = 'retry-' + Math.random().toString(36).substr(2, 8);

    el.innerHTML = `
      <div class="state-message state-message--error">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--tertiary)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="12" r="10"/>
          <line x1="15" y1="9" x2="9" y2="15"/>
          <line x1="9" y1="9" x2="15" y2="15"/>
        </svg>
        <p>${mensaje || 'Ha ocurrido un error al cargar el contenido.'}</p>
        ${onRetry ? `<button class="btn btn-outline" id="${retryId}">Reintentar</button>` : ''}
      </div>
    `;

    if (onRetry) {
      const btn = document.getElementById(retryId);
      if (btn) btn.addEventListener('click', onRetry);
    }
  }

  /**
   * Muestra estado vacío (sin resultados).
   * @param {HTMLElement|string} contenedor - Elemento o ID
   * @param {string}             mensaje    - Mensaje a mostrar
   */
  function emptyState(contenedor, mensaje) {
    const el = typeof contenedor === 'string'
      ? document.getElementById(contenedor)
      : contenedor;
    if (!el) return;

    el.innerHTML = `
      <div class="state-message state-message--empty">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="rgba(42,42,42,0.35)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="11" cy="11" r="8"/>
          <line x1="21" y1="21" x2="16.65" y2="16.65"/>
          <line x1="8" y1="11" x2="14" y2="11"/>
        </svg>
        <p>${mensaje || 'No se encontraron resultados.'}</p>
      </div>
    `;
  }

  /* ─── Componentes de Video (Fase 3) ──────── */

  /**
   * Genera el HTML de una card de video para multimedia.html.
   * @param {Object} video — Video normalizado de YouTubeAPI
   * @returns {string} HTML string
   */
  function videoCard(video) {
    if (!video) return '';

    const thumbnail = video.thumbnails.high || video.thumbnails.medium || '';
    const titulo = (video.titulo || 'Sin título')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
    const canal = (video.canal || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;');

    return `
      <div class="video-card" data-video-id="${video.id}" data-embed-url="${video.embedUrl}" data-watch-url="${video.watchUrl}" data-title="${titulo}" data-channel="${canal}" role="button" tabindex="0" aria-label="Reproducir: ${titulo}">
        <div class="video-card-thumb">
          <img src="${thumbnail}" alt="${titulo}" loading="lazy">
          <div class="video-play-btn" aria-hidden="true"></div>
        </div>
        <div class="video-card-info">
          <div class="video-card-title">${video.titulo}</div>
          <div class="video-card-channel">${video.canal}</div>
        </div>
      </div>
    `;
  }

  /**
   * Genera el HTML del modal de video fullscreen.
   * @param {Object} video — Video normalizado
   * @returns {string} HTML string
   */
  function videoModal(video) {
    if (!video) return '';

    const titulo = (video.titulo || '').replace(/"/g, '&quot;');
    const thumbnail = video.thumbnails.high || video.thumbnails.medium || '';
    const isFileProtocol = window.location.protocol === 'file:';

    // file:// → abrir directamente en YouTube (el iframe fallaría con Error 150/153)
    if (isFileProtocol) {
      window.open(video.watchUrl, '_blank', 'noopener,noreferrer');
      return '';
    }

    return `
      <div class="video-modal-overlay" id="video-modal-overlay" role="dialog" aria-modal="true" aria-label="Reproductor de video">
        <div class="video-modal-box">
          <button class="video-modal-close" id="video-modal-close" aria-label="Cerrar video">&times;</button>
          <div class="video-modal-iframe-wrap">
            <iframe
              src="${video.embedUrl}"
              title="${titulo}"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowfullscreen
              loading="lazy"
            ></iframe>
          </div>
          <div class="video-modal-info">
            <div class="video-modal-title">${video.titulo || ''}</div>
            <a href="${video.watchUrl}" target="_blank" rel="noopener noreferrer" class="video-modal-link">
              Ver en YouTube →
            </a>
          </div>
        </div>
      </div>
    `;
  }

  /**
   * Genera el HTML del bloque de video dentro de un artículo.
   * @param {Object} video — Video normalizado
   * @returns {string} HTML string
   */
  function videoEnArticulo(video) {
    if (!video) return '';

    const titulo = (video.titulo || '').replace(/"/g, '&quot;');
    const thumbnail = video.thumbnails.high || video.thumbnails.medium || '';
    const isFileProtocol = window.location.protocol === 'file:';

    // Cuando se abre desde file://, YouTube rechaza el iframe (Error 150/153)
    // porque no hay un origin HTTP válido. Mostrar thumbnail clicable como fallback.
    if (isFileProtocol) {
      return `
        <div class="article-video">
          <span class="article-video-label">Video relacionado</span>
          <a href="${video.watchUrl}" target="_blank" rel="noopener noreferrer" class="article-video-thumb-link">
            <div class="article-video-iframe-wrap" style="position:relative; cursor:pointer;">
              <img src="${thumbnail}" alt="${titulo}" style="width:100%; display:block; border-radius:8px;">
              <div class="video-play-btn" aria-hidden="true" style="position:absolute; top:50%; left:50%; transform:translate(-50%,-50%); width:68px; height:48px; background:rgba(0,0,0,0.75); border-radius:12px; display:flex; align-items:center; justify-content:center;">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="#fff"><polygon points="9.5,7.5 16.5,12 9.5,16.5"/></svg>
              </div>
            </div>
          </a>
          <div class="article-video-meta">
            <div class="article-video-meta-title">${video.titulo || ''}</div>
            <div class="article-video-meta-channel">${video.canal || ''}</div>
            <a href="${video.watchUrl}" target="_blank" rel="noopener noreferrer" class="video-modal-link" style="margin-top:0.5rem; display:inline-block;">
              Ver en YouTube →
            </a>
          </div>
        </div>
      `;
    }

    // Servido por HTTP/HTTPS: usar iframe con fallback en caso de error
    const fallbackId = 'video-fallback-' + video.id;
    return `
      <div class="article-video">
        <span class="article-video-label">Video relacionado</span>
        <div class="article-video-iframe-wrap" id="${fallbackId}-wrap">
          <iframe
            src="${video.embedUrl}"
            title="${titulo}"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowfullscreen
            loading="lazy"
            onerror="document.getElementById('${fallbackId}-wrap').innerHTML='<a href=\\'${video.watchUrl}\\' target=\\'_blank\\' rel=\\'noopener noreferrer\\' style=\\'display:block;position:relative;\\'><img src=\\'${thumbnail}\\' alt=\\'\\'  style=\\'width:100%;border-radius:8px;\\'><div style=\\'position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:68px;height:48px;background:rgba(0,0,0,.75);border-radius:12px;display:flex;align-items:center;justify-content:center;\\'><svg width=\\'24\\' height=\\'24\\' viewBox=\\'0 0 24 24\\' fill=\\'%23fff\\'><polygon points=\\'9.5,7.5 16.5,12 9.5,16.5\\'/></svg></div></a>'"
          ></iframe>
        </div>
        <div class="article-video-meta">
          <div class="article-video-meta-title">${video.titulo || ''}</div>
          <div class="article-video-meta-channel">${video.canal || ''}</div>
        </div>
      </div>
    `;
  }

  /**
   * Genera el HTML de un skeleton loader para video.
   * Mismo estilo shimmer que los skeletons de Fase 2.
   * @returns {string} HTML string
   */
  function videoSkeleton() {
    return `
      <div class="video-skeleton">
        <div class="video-skeleton-thumb"></div>
        <div class="video-skeleton-body">
          <div class="video-skeleton-line"></div>
          <div class="video-skeleton-line"></div>
        </div>
      </div>
    `;
  }

  /**
   * Genera el HTML de estado de error discreto para videos.
   * @returns {string} HTML string
   */
  function videoErrorState() {
    return `
      <div class="video-error-state">
        <p>Videos no disponibles en este momento</p>
      </div>
    `;
  }

  /* ─── Interfaz pública ────────────────────── */
  return {
    carouselItem,
    categoryCard,
    articleCard,
    articleFull,
    relatedItem,
    searchResult,
    loadingState,
    errorState,
    emptyState,
    // Fase 3 — Video
    videoCard,
    videoModal,
    videoEnArticulo,
    videoSkeleton,
    videoErrorState,
  };

})();

