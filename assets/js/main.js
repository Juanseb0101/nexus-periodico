/* ============================================================
   NEXUS — main.js
   Navegación, ticker, búsqueda, filtros, utilidades globales
   + Fase 2: Integración con Guardian API
   + Fase 3: Integración con YouTube Data API v3
   + Fase 4: Estado de sesión Firebase en sidebar
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
  initSidebar();
  initSearchShortcut();
  initActiveNav();
  initFilters();
  initAuthToggle();
  initNewsletterForm();
  initFirebaseAuthUI();
});

/* ===================== SIDEBAR / MOBILE ===================== */
function initSidebar() {
  const hamburger = document.querySelector('.hamburger');
  const sidebar = document.querySelector('.sidebar');
  const overlay = document.querySelector('.sidebar-overlay');

  if (!hamburger) return;

  hamburger.addEventListener('click', () => {
    sidebar.classList.toggle('open');
    overlay.classList.toggle('active');
  });

  if (overlay) {
    overlay.addEventListener('click', () => {
      sidebar.classList.remove('open');
      overlay.classList.remove('active');
    });
  }
}

/* ===================== ACTIVE NAV ===================== */
function initActiveNav() {
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.sidebar-link').forEach(link => {
    const page = link.dataset.page;
    if (page && currentPage.includes(page)) {
      link.classList.add('active');
    } else if (page === 'index' && (currentPage === '' || currentPage === 'index.html')) {
      link.classList.add('active');
    }
  });
}

/* ===================== TICKER ===================== */
/**
 * Inicializa el ticker con titulares reales de la API.
 * Si falla, usa los titulares del mock-data.js.
 */
async function initTicker() {
  const track = document.querySelector('.ticker-track');
  if (!track) return;

  let noticias = [];

  // Intentar obtener titulares de la API
  if (typeof GuardianAPI !== 'undefined') {
    try {
      noticias = await GuardianAPI.getPortada(NEXUS_CONFIG.articulos.ticker);
    } catch (e) {
      console.warn('[Ticker] Usando mock-data como fallback');
    }
  }

  // Fallback a mock-data
  if (!noticias.length) {
    noticias = typeof getNoticiasDestacadas === 'function'
      ? getNoticiasDestacadas(8)
      : [];
  }

  if (!noticias.length) return;

  const items = noticias.map(n =>
    `<span class="ticker-item">
      <span class="ticker-dot"></span>
      <span class="ticker-cat">${n.categoria}</span>
      ${n.titulo}
    </span>`
  ).join('');

  track.innerHTML = items + items;

  // Ajustar velocidad del ticker
  if (typeof NEXUS_CONFIG !== 'undefined') {
    track.style.animationDuration = NEXUS_CONFIG.tickerVelocidad + 's';
  }
}

/* ===================== SEARCH SHORTCUT ===================== */
function initSearchShortcut() {
  const searchInput = document.querySelector('.sidebar-search-input input');
  if (!searchInput) return;

  document.addEventListener('keydown', e => {
    if (e.key === '/' && document.activeElement.tagName !== 'INPUT' && document.activeElement.tagName !== 'TEXTAREA') {
      e.preventDefault();
      searchInput.focus();
    }
  });

  searchInput.addEventListener('keydown', e => {
    if (e.key === 'Enter') {
      const q = searchInput.value.trim();
      if (q) window.location.href = `buscar.html?q=${encodeURIComponent(q)}`;
    }
  });
}

/* ===================== FILTERS ===================== */
function initFilters() {
  document.querySelectorAll('.filters').forEach(group => {
    const buttons = group.querySelectorAll('.filter-btn');
    buttons.forEach(btn => {
      btn.addEventListener('click', () => {
        buttons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        const filter = btn.dataset.filter;
        if (typeof onFilterChange === 'function') {
          onFilterChange(filter);
        }
      });
    });
  });
}

/* ===================== AUTH TOGGLE ===================== */
function initAuthToggle() {
  const toggleBtns = document.querySelectorAll('.auth-toggle button');
  const loginForm = document.getElementById('login-form');
  const registerForm = document.getElementById('register-form');

  if (!toggleBtns.length || !loginForm || !registerForm) return;

  toggleBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      toggleBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      if (btn.dataset.tab === 'login') {
        loginForm.style.display = 'block';
        registerForm.style.display = 'none';
      } else {
        loginForm.style.display = 'none';
        registerForm.style.display = 'block';
      }
    });
  });
}

/* ===================== NEWSLETTER ===================== */
function initNewsletterForm() {
  document.querySelectorAll('.newsletter-form').forEach(form => {
    form.addEventListener('submit', e => {
      e.preventDefault();
      const input = form.querySelector('input');
      if (input && input.value.trim()) {
        const btn = form.querySelector('button');
        btn.textContent = '¡Suscrito!';
        btn.style.background = 'var(--button)';
        btn.style.color = 'var(--button-text)';
        input.value = '';
        setTimeout(() => {
          btn.textContent = 'Suscribirse';
          btn.style.background = '';
          btn.style.color = '';
        }, 2500);
      }
    });
  });
}

/* ===================== RENDER HELPERS (Fase 1 compat) ===================== */
function renderCards(containerId, noticias) {
  const container = document.getElementById(containerId);
  if (!container) return;

  if (typeof Renderer !== 'undefined') {
    container.innerHTML = noticias.map(n => Renderer.articleCard(n, false)).join('');
  } else {
    container.innerHTML = noticias.map(n => `
      <a href="articulo.html?slug=${n.slug}" class="card">
        <div class="card-image">
          <img src="${n.imagen}" alt="${n.titulo}" loading="lazy">
          <span class="category-tag">${n.categoria}</span>
          ${n.esPremium ? '<span class="badge badge--premium">Premium</span>' : ''}
        </div>
        <div class="card-body">
          <h4>${n.titulo}</h4>
          <p>${n.descripcion}</p>
          <div class="card-footer">
            <span>${n.autor}</span>
            <span>${n.tiempoLectura}</span>
          </div>
        </div>
      </a>
    `).join('');
  }
}

function renderFeaturedCard(containerId, noticia) {
  const container = document.getElementById(containerId);
  if (!container || !noticia) return;

  if (typeof Renderer !== 'undefined') {
    container.innerHTML = Renderer.articleCard(noticia, true);
  } else {
    container.innerHTML = `
      <a href="articulo.html?slug=${noticia.slug}" class="card-featured">
        <div class="card-image">
          <img src="${noticia.imagen}" alt="${noticia.titulo}" loading="lazy">
        </div>
        <div class="card-body">
          <span class="category-tag">${noticia.categoria}</span>
          <h3>${noticia.titulo}</h3>
          <p>${noticia.descripcion}</p>
          <div class="card-footer">
            <span>${noticia.autor} · ${formatearFecha(noticia.fecha)}</span>
            <span>${noticia.tiempoLectura}</span>
          </div>
        </div>
      </a>
    `;
  }
}

function setDynamicDate() {
  const el = document.querySelector('.page-header__date');
  if (!el) return;
  const opciones = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
  el.textContent = new Date().toLocaleDateString('es-CO', opciones);
}

/* ===================== FASE 2 — FUNCIONES DE CARGA ===================== */

/**
 * Carga la portada principal con API real.
 * Muestra skeleton loaders durante la carga.
 */
async function cargarPortada() {
  const container = document.getElementById('carousel-principal');
  if (!container) return;

  // Mostrar skeleton loader
  if (typeof Renderer !== 'undefined') {
    Renderer.loadingState(container, 5, 'carousel');
  }

  try {
    let noticias = [];

    if (typeof GuardianAPI !== 'undefined') {
      noticias = await GuardianAPI.getPortada();
    }

    // Fallback a mock-data
    if (!noticias.length) {
      noticias = typeof getNoticiasDestacadas === 'function'
        ? getNoticiasDestacadas(5)
        : [];
    }

    if (!noticias.length) {
      if (typeof Renderer !== 'undefined') {
        Renderer.errorState(container, 'No se pudieron cargar las noticias destacadas.', cargarPortada);
      }
      return;
    }

    // Renderizar con Renderer o carousel.js
    if (typeof Renderer !== 'undefined') {
      container.innerHTML = noticias.map((n, i) =>
        Renderer.carouselItem(n, i === 0)
      ).join('');
    } else {
      renderCarouselPrincipal('carousel-principal', noticias);
      return;
    }

    // Re-inicializar la lógica de expansión del carousel
    if (typeof initCarousels === 'function') {
      initCarousels();
    }

  } catch (error) {
    console.error('[cargarPortada] Error:', error);
    // Último fallback
    const mock = typeof getNoticiasDestacadas === 'function'
      ? getNoticiasDestacadas(5)
      : [];
    if (mock.length) {
      if (typeof renderCarouselPrincipal === 'function') {
        renderCarouselPrincipal('carousel-principal', mock);
      }
    }
  }
}

/**
 * Carga las secciones de categorías del home en paralelo.
 */
async function cargarSeccionesCategorias() {
  const secciones = [
    { id: 'carousel-tech',    nombre: 'Tecnología' },
    { id: 'carousel-sports',  nombre: 'Deportes' },
    { id: 'carousel-science', nombre: 'Ciencia' },
    { id: 'carousel-culture', nombre: 'Cultura' }
  ];

  // Mostrar skeletons en todas las secciones
  secciones.forEach(sec => {
    const container = document.getElementById(sec.id);
    if (container && typeof Renderer !== 'undefined') {
      Renderer.loadingState(container, 3, 'category');
    }
  });

  // Cargar todas en paralelo con Promise.all
  const promesas = secciones.map(async sec => {
    const container = document.getElementById(sec.id);
    if (!container) return;

    try {
      let noticias = [];

      if (typeof GuardianAPI !== 'undefined') {
        const result = await GuardianAPI.getCategoria(
          sec.nombre, 1,
          NEXUS_CONFIG.articulos.porPaginaHome
        );
        noticias = result.articulos || [];
      }

      // Fallback a mock-data
      if (!noticias.length) {
        noticias = typeof getNoticiasPorCategoria === 'function'
          ? getNoticiasPorCategoria(sec.nombre).slice(0, 3)
          : [];
      }

      if (noticias.length) {
        if (typeof Renderer !== 'undefined') {
          container.innerHTML = noticias.map((n, i) =>
            Renderer.categoryCard(n, i === 0)
          ).join('');
        } else if (typeof renderCarouselCategoria === 'function') {
          renderCarouselCategoria(sec.id, sec.nombre);
          return;
        }

        // Re-inicializar carousel
        if (typeof initCarousels === 'function') {
          initCarousels();
        }
      }

    } catch (error) {
      console.warn(`[cargarSeccion] Error en ${sec.nombre}:`, error);
      // Fallback silencioso a mock-data
      if (typeof renderCarouselCategoria === 'function') {
        renderCarouselCategoria(sec.id, sec.nombre);
      }
    }
  });

  await Promise.all(promesas);
}

/**
 * Carga la página de una categoría con artículos de la API.
 * @param {string} categoria - Nombre de la categoría en español
 * @param {number} pagina    - Número de página
 */
async function cargarPaginaCategoria(categoria, pagina = 1) {
  const featuredContainer = document.getElementById('featured-container');
  const cardsContainer = document.getElementById('cards-container');
  if (!cardsContainer) return;

  // Mostrar skeletons
  if (typeof Renderer !== 'undefined') {
    if (featuredContainer) {
      featuredContainer.innerHTML = `
        <div class="skeleton-card" style="grid-column: span 2;">
          <div class="skeleton skeleton--card-img" style="height: 320px;"></div>
          <div class="skeleton-card-body">
            <div class="skeleton skeleton--card-tag"></div>
            <div class="skeleton skeleton--card-title"></div>
            <div class="skeleton skeleton--card-desc"></div>
          </div>
        </div>
      `;
    }
    Renderer.loadingState(cardsContainer, 8, 'card');
  }

  try {
    let resultado = { articulos: [], total: 0, paginas: 1 };

    if (typeof GuardianAPI !== 'undefined') {
      resultado = await GuardianAPI.getCategoria(categoria, pagina);
    }

    let noticias = resultado.articulos;

    // Fallback a mock-data
    if (!noticias.length) {
      noticias = typeof getNoticiasPorCategoria === 'function'
        ? getNoticiasPorCategoria(categoria)
        : [];
      if (!noticias.length) {
        noticias = typeof NOTICIAS !== 'undefined' ? NOTICIAS.slice(0, 7) : [];
      }
    }

    if (!noticias.length) {
      if (typeof Renderer !== 'undefined') {
        Renderer.emptyState(cardsContainer, `No se encontraron noticias en "${categoria}".`);
      }
      if (featuredContainer) featuredContainer.innerHTML = '';
      return;
    }

    // Renderizar
    if (typeof Renderer !== 'undefined') {
      if (featuredContainer) {
        featuredContainer.innerHTML = Renderer.articleCard(noticias[0], true);
      }
      cardsContainer.innerHTML = noticias.slice(1).map(n =>
        Renderer.articleCard(n, false)
      ).join('');
    } else {
      if (featuredContainer) renderFeaturedCard('featured-container', noticias[0]);
      renderCards('cards-container', noticias.slice(1));
    }

    // Renderizar paginación
    renderPaginacion(cardsContainer, categoria, pagina, resultado.paginas);

  } catch (error) {
    console.error(`[cargarPaginaCategoria] Error en ${categoria}:`, error);
    // Fallback a mock-data
    const mock = typeof getNoticiasPorCategoria === 'function'
      ? getNoticiasPorCategoria(categoria)
      : (typeof NOTICIAS !== 'undefined' ? NOTICIAS.slice(0, 7) : []);
    if (mock.length) {
      if (featuredContainer) renderFeaturedCard('featured-container', mock[0]);
      renderCards('cards-container', mock.slice(1));
    }
  }
}

/**
 * Renderiza botones de paginación Anterior/Siguiente.
 */
function renderPaginacion(container, categoria, paginaActual, totalPaginas) {
  if (totalPaginas <= 1) return;

  const paginacionHTML = `
    <div class="pagination" style="display: flex; justify-content: center; gap: 1rem; padding: 2rem 0; grid-column: 1 / -1;">
      ${paginaActual > 1
        ? `<button class="btn btn-outline" onclick="cargarPaginaCategoria('${categoria}', ${paginaActual - 1}); window.scrollTo(0, 0);">← Anterior</button>`
        : ''
      }
      <span style="display: flex; align-items: center; font-size: 0.875rem; color: rgba(42,42,42,0.55);">
        Página ${paginaActual} de ${totalPaginas}
      </span>
      ${paginaActual < totalPaginas
        ? `<button class="btn btn-outline" onclick="cargarPaginaCategoria('${categoria}', ${paginaActual + 1}); window.scrollTo(0, 0);">Siguiente →</button>`
        : ''
      }
    </div>
  `;

  container.insertAdjacentHTML('beforeend', paginacionHTML);
}

/**
 * Carga un artículo completo por su ID de Guardian.
 * @param {string} articleId - ID del artículo
 */
async function cargarArticulo(articleId) {
  const headerEl = document.getElementById('article-header');
  const heroEl = document.getElementById('article-hero');
  const bodyEl = document.getElementById('article-body');
  const relatedEl = document.getElementById('related-articles');

  // Mostrar skeletons
  if (typeof Renderer !== 'undefined') {
    if (headerEl) Renderer.loadingState(headerEl, 1, 'article');
    if (heroEl) Renderer.loadingState(heroEl, 1, 'article-hero');
    if (bodyEl) Renderer.loadingState(bodyEl, 1, 'article-body');
    if (relatedEl) Renderer.loadingState(relatedEl, 3, 'related');
  }

  try {
    let articulo = null;

    if (typeof GuardianAPI !== 'undefined') {
      articulo = await GuardianAPI.getArticulo(articleId);
    }

    if (!articulo) {
      // Intentar con mock-data por slug
      const slug = articleId.split('/').pop();
      articulo = typeof getNoticiasPorSlug === 'function' ? getNoticiasPorSlug(slug) : null;
    }

    if (!articulo) {
      if (typeof Renderer !== 'undefined' && bodyEl) {
        Renderer.errorState(bodyEl, 'No se pudo cargar el artículo.', () => cargarArticulo(articleId));
      }
      return;
    }

    // Actualizar título del documento
    document.title = `NEXUS — ${articulo.titulo}`;

    // Actualizar breadcrumb
    const bcCat = document.getElementById('breadcrumb-cat');
    if (bcCat) {
      const catName = articulo.categoria || articulo.categoriaId || '';
      bcCat.textContent = catName;
      bcCat.href = `categoria.html?cat=${encodeURIComponent(catName)}`;
    }
    const bcTitle = document.getElementById('breadcrumb-title');
    if (bcTitle) {
      bcTitle.textContent = articulo.titulo.length > 50
        ? articulo.titulo.substring(0, 50) + '…'
        : articulo.titulo;
    }

    // Renderizar artículo
    if (typeof Renderer !== 'undefined') {
      const rendered = Renderer.articleFull(articulo);
      if (headerEl) headerEl.innerHTML = rendered.header;
      if (heroEl) heroEl.innerHTML = rendered.hero;
      if (bodyEl) bodyEl.innerHTML = rendered.body;
    } else {
      // Fallback simple
      if (headerEl) {
        headerEl.innerHTML = `
          <span class="category-tag">${articulo.categoria || ''}</span>
          <h1>${articulo.titulo}</h1>
          <div class="article-author">
            <img src="https://picsum.photos/seed/${(articulo.autor || '').replace(/\s/g,'')}/80/80" alt="${articulo.autor || ''}">
            <div>
              <strong>${articulo.autor || 'Redacción NEXUS'}</strong>
              <span> · ${articulo.fechaFormato || articulo.fecha || ''} · ${articulo.tiempoLectura || ''}</span>
            </div>
          </div>
        `;
      }
      if (heroEl) {
        heroEl.innerHTML = `<img src="${articulo.imagen}" alt="${articulo.titulo}" style="padding:0 2.5rem;">`;
      }
      if (bodyEl) {
        bodyEl.innerHTML = `<p>${articulo.cuerpo || articulo.descripcion || ''}</p>`;
      }
    }

    // Cargar artículos relacionados
    cargarRelacionadas(articulo, relatedEl);

    // Fase 3 — Buscar video relacionado (NO bloquea el render del artículo)
    cargarVideoEnArticulo(articulo.titulo, articulo.slug);

  } catch (error) {
    console.error('[cargarArticulo] Error:', error);
    if (typeof Renderer !== 'undefined' && bodyEl) {
      Renderer.errorState(bodyEl, 'Error al cargar el artículo. Por favor, intenta de nuevo.', () => cargarArticulo(articleId));
    }
  }
}

/**
 * Carga artículos relacionados en el sidebar.
 */
async function cargarRelacionadas(articulo, container) {
  if (!container) return;

  try {
    let relacionadas = [];

    if (typeof GuardianAPI !== 'undefined' && articulo.categoriaId) {
      relacionadas = await GuardianAPI.getRelacionadas(articulo.categoriaId, articulo.id);
    }

    // Fallback a mock-data
    if (!relacionadas.length && typeof NOTICIAS !== 'undefined') {
      relacionadas = NOTICIAS
        .filter(n => n.categoria === articulo.categoria && n.id !== articulo.id)
        .slice(0, 3);
    }

    if (relacionadas.length) {
      if (typeof Renderer !== 'undefined') {
        container.innerHTML = relacionadas.map(n => Renderer.relatedItem(n)).join('');
      } else {
        container.innerHTML = relacionadas.map(n => `
          <a href="articulo.html?slug=${n.slug}" class="related-item">
            <img src="${n.imagen}" alt="${n.titulo}">
            <div>
              <h5>${n.titulo}</h5>
              <p class="meta-line">${n.tiempoLectura || ''}</p>
            </div>
          </a>
        `).join('');
      }
    }

  } catch (error) {
    console.warn('[cargarRelacionadas] Error:', error);
  }
}

/* ===================== FASE 3 — VIDEO EN ARTÍCULO ===================== */

/**
 * Carga un video de YouTube relacionado con el artículo.
 * Función separada y asíncrona para no bloquear la carga del artículo.
 * Si YouTube falla o no hay resultados, oculta el contenedor silenciosamente.
 *
 * @param {string} titulo — Título del artículo
 * @param {string} slug   — Slug del artículo (para caché)
 */
async function cargarVideoEnArticulo(titulo, slug) {
  const container = document.getElementById('article-video-container');
  if (!container) return;

  // Verificar que YouTubeAPI esté disponible
  if (typeof YouTubeAPI === 'undefined') {
    container.style.display = 'none';
    return;
  }

  try {
    // Mostrar skeleton pequeño mientras busca
    if (typeof Renderer !== 'undefined') {
      container.innerHTML = Renderer.videoSkeleton();
    }

    // Buscar video relacionado (puede tardar)
    const video = await YouTubeAPI.buscarPorTitulo(titulo);

    if (video && typeof Renderer !== 'undefined') {
      container.innerHTML = Renderer.videoEnArticulo(video);
    } else {
      // Sin video: ocultar el contenedor silenciosamente
      container.style.display = 'none';
    }
  } catch (error) {
    // Un fallo en YouTube NUNCA debe afectar la visualización del artículo
    console.warn('[cargarVideoEnArticulo] Error (no crítico):', error);
    container.style.display = 'none';
  }
}

/**
 * Ejecuta búsqueda con la API de Guardian.
 * @param {string} query - Término de búsqueda
 */
async function manejarBusqueda(query) {
  const countEl = document.getElementById('search-count');
  const gridEl = document.getElementById('search-results-grid');
  if (!gridEl) return;

  // Mostrar skeletons
  if (typeof Renderer !== 'undefined') {
    Renderer.loadingState(gridEl, 6, 'card');
    if (countEl) countEl.textContent = 'Buscando...';
  }

  try {
    let resultado = { articulos: [], total: 0 };

    if (typeof GuardianAPI !== 'undefined') {
      resultado = await GuardianAPI.buscar(query);
    }

    let articulos = resultado.articulos;

    // Fallback a mock-data
    if (!articulos.length) {
      if (typeof buscarNoticias === 'function') {
        articulos = buscarNoticias(query);
        resultado.total = articulos.length;
      }
    }

    // Mostrar resultados
    if (countEl) {
      countEl.textContent = resultado.total > 0
        ? `${resultado.total} resultado${resultado.total > 1 ? 's' : ''} para "${query}"`
        : `No se encontraron resultados para "${query}"`;
    }

    if (articulos.length) {
      if (typeof Renderer !== 'undefined') {
        gridEl.innerHTML = articulos.map(n => Renderer.searchResult(n)).join('');
      } else {
        renderCards('search-results-grid', articulos);
      }
    } else {
      if (typeof Renderer !== 'undefined') {
        Renderer.emptyState(gridEl, `No se encontraron resultados para "${query}". Intenta con otros términos.`);
      } else {
        gridEl.innerHTML = `<p style="color: rgba(42,42,42,0.55); text-align: center; padding: 2rem;">No se encontraron resultados.</p>`;
      }
    }

  } catch (error) {
    console.error('[manejarBusqueda] Error:', error);
    // Fallback a mock-data
    if (typeof buscarNoticias === 'function') {
      const results = buscarNoticias(query);
      renderCards('search-results-grid', results);
      if (countEl) {
        countEl.textContent = results.length
          ? `${results.length} resultado${results.length > 1 ? 's' : ''} para "${query}"`
          : `No se encontraron resultados para "${query}"`;
      }
    }
  }
}

/* ===================== FASE 4 — FIREBASE AUTH UI ===================== */

/**
 * Inicializa la detección del estado de sesión Firebase
 * para actualizar el sidebar en todas las páginas.
 * Solo se ejecuta si Firebase está cargado.
 */
function initFirebaseAuthUI() {
  // Verificar que Firebase esté disponible (no todas las páginas lo cargan)
  if (typeof fbAuth === 'undefined') return;

  fbAuth.onAuthStateChanged((user) => {
    actualizarSidebarAuth(user);
  });
}

/**
 * Actualiza el sidebar mostrando el estado de sesión.
 * @param {Object|null} user — Usuario de Firebase Auth
 */
function actualizarSidebarAuth(user) {
  const loginLink = document.querySelector('.sidebar-link[data-page="auth"]');
  const userItem  = document.getElementById('sidebar-user');

  if (user) {
    // Ocultar "Iniciar sesión", mostrar usuario
    if (loginLink) loginLink.style.display = 'none';
    if (userItem) {
      userItem.style.display = 'flex';
      const avatarEl = document.getElementById('sidebar-avatar');
      const nameEl   = document.getElementById('sidebar-username');
      if (avatarEl) {
        avatarEl.textContent = (user.displayName?.[0] || user.email[0]).toUpperCase();
      }
      if (nameEl) {
        nameEl.textContent = user.displayName?.split(' ')[0] || 'Mi perfil';
      }
    }
  } else {
    // Mostrar "Iniciar sesión", ocultar usuario
    if (loginLink) loginLink.style.display = '';
    if (userItem)  userItem.style.display  = 'none';
  }
}
