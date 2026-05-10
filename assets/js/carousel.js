/* ============================================================
   NEXUS — carousel.js
   Lógica del carrusel expandible (principal y por categoría)
   ============================================================ */

function initCarousels() {
  document.querySelectorAll('.carousel').forEach(carousel => {
    const items = carousel.querySelectorAll('.carousel-item');
    if (!items.length) return;

    items.forEach(item => {
      item.addEventListener('mouseenter', () => {
        items.forEach(i => i.classList.remove('expanded'));
        item.classList.add('expanded');
      });

      item.addEventListener('mouseleave', () => {
        item.classList.remove('expanded');
      });

      // Solo agregar click handler si no tiene onclick inline (de ui-renderer)
      if (!item.getAttribute('onclick')) {
        item.addEventListener('click', () => {
          const id   = item.dataset.id;
          const slug = item.dataset.slug;
          if (id && id.includes('/')) {
            // Guardian API article
            window.location.href = `articulo.html?id=${encodeURIComponent(id)}`;
          } else if (slug) {
            // Mock-data article
            window.location.href = `articulo.html?slug=${encodeURIComponent(slug)}`;
          }
        });
      }
    });
  });
}

function renderCarouselPrincipal(containerId, noticias) {
  const container = document.getElementById(containerId);
  if (!container) return;

  container.innerHTML = noticias.map(n => `
    <div class="carousel-item" data-slug="${n.slug}">
      <img src="${n.imagen}" alt="${n.titulo}" loading="lazy">
      <div class="carousel-overlay">
        <div class="carousel-meta">
          <span class="category-tag">${n.categoria}</span>
          <h3>${n.titulo}</h3>
          <p class="meta-line">${n.autor} · ${formatearFecha(n.fecha)} · ${n.tiempoLectura}</p>
        </div>
      </div>
    </div>
  `).join('');

  initCarousels();
}

function renderCarouselCategoria(containerId, categoria) {
  const container = document.getElementById(containerId);
  if (!container) return;

  const noticias = getNoticiasPorCategoria(categoria).slice(0, 3);

  container.innerHTML = noticias.map(n => `
    <div class="carousel-item" data-slug="${n.slug}">
      <img src="${n.imagen}" alt="${n.titulo}" loading="lazy">
      <div class="carousel-overlay">
        <div class="carousel-meta">
          <span class="category-tag">${n.categoria}</span>
          <h3>${n.titulo}</h3>
          <p class="meta-line">${n.autor} · ${n.tiempoLectura}</p>
        </div>
      </div>
    </div>
  `).join('');

  initCarousels();
}

document.addEventListener('DOMContentLoaded', () => {
  initCarousels();
});
