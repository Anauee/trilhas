let eventosCache = [];

document.addEventListener('DOMContentLoaded', async () => {
  eventosCache = await fetchEventos();
  renderEventos(eventosCache);
  setupFAQ();
  setupMobileMenu();
  setupNavbarScroll();
});

// === MODAL ===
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
    gallery.innerHTML = evento.fotos.map(url =>
      `<img src="${url}" alt="${evento.titulo}" class="modal__gallery-img">`
    ).join('');
  } else {
    gallery.innerHTML = '<span class="modal__gallery-placeholder">📸 Fotos em breve</span>';
  }

  document.getElementById('modalOverlay').classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  document.getElementById('modalOverlay').classList.remove('active');
  document.body.style.overflow = '';
}

// Attach event listeners after DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  const modalClose = document.getElementById('modalClose');
  if (modalClose) modalClose.addEventListener('click', closeModal);

  const modalOverlay = document.getElementById('modalOverlay');
  if (modalOverlay) {
    modalOverlay.addEventListener('click', (e) => {
      if (e.target === modalOverlay) closeModal();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });
});

// === FAQ ACCORDION ===
function setupFAQ() {
  document.querySelectorAll('.faq-item__question').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = btn.parentElement;
      const wasOpen = item.classList.contains('open');
      document.querySelectorAll('.faq-item').forEach(i => i.classList.remove('open'));
      if (!wasOpen) item.classList.add('open');
      
      // Update aria-expanded
      btn.setAttribute('aria-expanded', !wasOpen);
    });
  });
}

// === MOBILE MENU ===
function setupMobileMenu() {
  const toggle = document.getElementById('hamburgerBtn');
  const links = document.getElementById('navLinks');
  
  if (toggle && links) {
    toggle.addEventListener('click', () => {
      toggle.classList.toggle('active');
      links.classList.toggle('active'); // CSS uses .active for mobile menu
    });

    links.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        toggle.classList.remove('active');
        links.classList.remove('active');
      });
    });
  }
}

// === NAVBAR SCROLL ===
function setupNavbarScroll() {
  const navbar = document.getElementById('navbar');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      navbar.classList.add('navbar--scrolled');
    } else {
      navbar.classList.remove('navbar--scrolled');
    }
  });
}
