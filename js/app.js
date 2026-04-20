let eventosCache = [];
let currentLightboxImages = [];
let currentLightboxIndex = 0;

document.addEventListener('DOMContentLoaded', async () => {
  eventosCache = await fetchEventos();
  renderEventos(eventosCache);
  setupFAQ();
  setupMobileMenu();
  setupNavbarScroll();
  setupEventsListModal();
  setupLightbox();
  setupModalStabilization();
});

// === MODAL STABILIZATION ===
function setupModalStabilization() {
  const overlays = document.querySelectorAll('.modal-overlay');
  overlays.forEach(overlay => {
    let isMouseDownOnOverlay = false;

    overlay.addEventListener('mousedown', (e) => {
      isMouseDownOnOverlay = (e.target === overlay);
    });

    overlay.addEventListener('mouseup', (e) => {
      if (isMouseDownOnOverlay && e.target === overlay) {
        const id = overlay.id;
        if (id === 'modalOverlay') closeModal();
        else if (id === 'modalLoginOverlay') document.getElementById('modalLoginOverlay').classList.remove('active');
        else if (id === 'modalRegisterOverlay') document.getElementById('modalRegisterOverlay').classList.remove('active');
        else if (id === 'modalInscriptionOverlay') document.getElementById('modalInscriptionOverlay').classList.remove('active');
        else if (id === 'modalEventsListOverlay') document.getElementById('modalEventsListOverlay').classList.remove('active');
        else if (id === 'modalProfileOverlay') document.getElementById('modalProfileOverlay').classList.remove('active');
        
        document.body.style.overflow = '';
      }
      isMouseDownOnOverlay = false;
    });
  });
}

// === EVENTS LIST MODAL ===
function setupEventsListModal() {
  const btnNav = document.getElementById('btnOpenEventsList');
  const btnHero = document.getElementById('btnHeroOpenEvents');
  const btnCTA = document.getElementById('btnCTAOpenEvents');
  const overlay = document.getElementById('modalEventsListOverlay');
  const close = document.getElementById('modalEventsListClose');

  const open = () => {
    renderEventsListModal();
    overlay.classList.add('active');
    document.body.style.overflow = 'hidden';
  };

  if (btnNav) btnNav.addEventListener('click', open);
  if (btnHero) btnHero.addEventListener('click', open);
  if (btnCTA) btnCTA.addEventListener('click', open);
  if (close) close.addEventListener('click', () => {
    overlay.classList.remove('active');
    document.body.style.overflow = '';
  });
}

function renderEventsListModal() {
  const grid = document.getElementById('modalEventsGrid');
  if (!grid) return;

  if (eventosCache.length === 0) {
    grid.innerHTML = '<p class="empty-text">Nenhuma trilha agendada no momento.</p>';
    return;
  }

  grid.innerHTML = eventosCache.map(evento => {
    const dif = dificuldadeLabel(evento.dificuldade);
    return `
      <div class="event-list-card" onclick="openModal('${evento.id}')">
        <div class="event-list-card__content">
          <h4 class="event-list-card__title">${evento.titulo}</h4>
          <div class="event-list-card__meta">
            <div class="meta-item">
              <svg viewBox="0 0 20 20" fill="currentColor" width="14" height="14"><path fill-rule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z"/></svg>
              <span>${formatDate(evento.data_hora)}</span>
            </div>
            <div class="meta-item">
              <svg viewBox="0 0 20 20" fill="currentColor" width="14" height="14"><path fill-rule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z"/></svg>
              <span>${evento.local}</span>
            </div>
          </div>
          <div class="event-list-card__badge-row">
            <span class="badge badge-sm ${dif.class}">${dif.label}</span>
          </div>
        </div>
        <div class="event-list-card__arrow">
          <svg viewBox="0 0 20 20" fill="currentColor" width="20" height="20"><path fill-rule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clip-rule="evenodd"/></svg>
        </div>
      </div>
    `;
  }).join('');
}

// === DETAIL MODAL ===
function openModal(eventId) {
  window.currentSelectedEventId = eventId;
  const evento = eventosCache.find(e => e.id === eventId);
  if (!evento) return;

  const dif = dificuldadeLabel(evento.dificuldade);
  const badge = document.getElementById('modalBadge');
  badge.textContent = dif.label;
  badge.className = `badge ${dif.class}`;

  document.getElementById('modalTitle').textContent = evento.titulo;
  document.getElementById('modalLocation').textContent = evento.local;
  document.getElementById('modalDate').textContent = formatDate(evento.data_hora);
  document.getElementById('modalDuration').textContent = evento.duracao;
  document.getElementById('modalDescription').textContent = evento.descricao;
  document.getElementById('modalInscritos').textContent = '0';

  // Fotos
  const gallery = document.getElementById('modalGallery');
  if (evento.fotos && evento.fotos.length > 0) {
    currentLightboxImages = evento.fotos;
    gallery.innerHTML = evento.fotos.map((url, idx) =>
      `<img src="${url}" alt="${evento.titulo}" class="modal__gallery-img" onclick="openLightbox(${idx})">`
    ).join('');
  } else {
    currentLightboxImages = [];
    gallery.innerHTML = '<span class="modal__gallery-placeholder">📸 Fotos em breve</span>';
  }

  const eventsListOverlay = document.getElementById('modalEventsListOverlay');
  if (eventsListOverlay && eventsListOverlay.classList.contains('active')) {
    eventsListOverlay.classList.remove('active');
  }

  document.getElementById('modalOverlay').classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  document.getElementById('modalOverlay').classList.remove('active');
  if (!document.querySelector('.modal-overlay.active')) {
    document.body.style.overflow = '';
  }
}

// === LIGHTBOX ===
function setupLightbox() {
  const overlay = document.getElementById('modalLightboxOverlay');
  const close = document.getElementById('lightboxClose');
  const prev = document.getElementById('lightboxPrev');
  const next = document.getElementById('lightboxNext');

  if (close) close.addEventListener('click', () => overlay.classList.remove('active'));
  if (prev) prev.addEventListener('click', () => navigateLightbox(-1));
  if (next) next.addEventListener('click', () => navigateLightbox(1));

  document.addEventListener('keydown', (e) => {
    if (!overlay.classList.contains('active')) return;
    if (e.key === 'Escape') overlay.classList.remove('active');
    if (e.key === 'ArrowLeft') navigateLightbox(-1);
    if (e.key === 'ArrowRight') navigateLightbox(1);
  });
}

function openLightbox(index) {
  currentLightboxIndex = index;
  const overlay = document.getElementById('modalLightboxOverlay');
  const img = document.getElementById('lightboxImage');
  img.src = currentLightboxImages[index];
  overlay.classList.add('active');
}

function navigateLightbox(dir) {
  currentLightboxIndex += dir;
  if (currentLightboxIndex < 0) currentLightboxIndex = currentLightboxImages.length - 1;
  if (currentLightboxIndex >= currentLightboxImages.length) currentLightboxIndex = 0;
  
  const img = document.getElementById('lightboxImage');
  img.style.opacity = '0';
  setTimeout(() => {
    img.src = currentLightboxImages[currentLightboxIndex];
    img.style.opacity = '1';
  }, 150);
}

// === UTILS ===
document.addEventListener('DOMContentLoaded', () => {
  const modalClose = document.getElementById('modalClose');
  if (modalClose) modalClose.addEventListener('click', closeModal);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const activeOverlay = document.querySelector('.modal-overlay.active');
      if (activeOverlay) {
        activeOverlay.classList.remove('active');
        if (!document.querySelector('.modal-overlay.active')) {
          document.body.style.overflow = '';
        }
      }
    }
  });
});

function setupFAQ() {
  document.querySelectorAll('.faq-item__question').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = btn.parentElement;
      const wasOpen = item.classList.contains('open');
      document.querySelectorAll('.faq-item').forEach(i => i.classList.remove('open'));
      if (!wasOpen) item.classList.add('open');
      btn.setAttribute('aria-expanded', !wasOpen);
    });
  });
}

function setupMobileMenu() {
  const toggle = document.getElementById('hamburgerBtn');
  const links = document.getElementById('navLinks');
  if (toggle && links) {
    toggle.addEventListener('click', () => {
      toggle.classList.toggle('active');
      links.classList.toggle('active');
    });
    links.querySelectorAll('a, button').forEach(el => {
      el.addEventListener('click', () => {
        toggle.classList.remove('active');
        links.classList.remove('active');
      });
    });
  }
}

function setupNavbarScroll() {
  const navbar = document.getElementById('navbar');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) navbar.classList.add('navbar--scrolled');
    else navbar.classList.remove('navbar--scrolled');
  });
}
