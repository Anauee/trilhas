// === PROFILE / MY INSCRIPTIONS LOGIC ===

document.addEventListener('DOMContentLoaded', () => {
  setupProfileModals();
});

function setupProfileModals() {
  const btnOpen = document.getElementById('btnMyInscriptions');
  const overlay = document.getElementById('modalMyInscriptionsOverlay');
  const close = document.getElementById('modalMyInscriptionsClose');

  if (btnOpen) {
    btnOpen.addEventListener('click', () => {
      overlay.classList.add('active');
      document.body.style.overflow = 'hidden';
      fetchMyInscriptions();
    });
  }

  if (close) {
    close.addEventListener('click', () => {
      overlay.classList.remove('active');
      document.body.style.overflow = '';
    });
  }

  if (overlay) {
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) {
        overlay.classList.remove('active');
        document.body.style.overflow = '';
      }
    });
  }
}

async function fetchMyInscriptions() {
  const list = document.getElementById('myInscriptionsList');
  list.innerHTML = '<p class="loading-text">Carregando...</p>';

  try {
    const { data: { session } } = await window.supabaseClient.auth.getSession();
    if (!session) return;

    const { data, error } = await window.supabaseClient
      .from('tr_inscricoes')
      .select(`
        id,
        status,
        tr_events (
          titulo,
          data_hora,
          local
        )
      `)
      .eq('user_id', session.user.id)
      .order('created_at', { ascending: false });

    if (error) throw error;

    if (!data || data.length === 0) {
      list.innerHTML = '<p class="empty-text">Você ainda não se inscreveu em nenhuma trilha.</p>';
      return;
    }

    list.innerHTML = data.map(insc => `
      <div class="inscricao-card">
        <div class="inscricao-card__info">
          <h4>${insc.tr_events.titulo}</h4>
          <p>${new Date(insc.tr_events.data_hora).toLocaleDateString('pt-BR')} - ${insc.tr_events.local}</p>
        </div>
        <div class="inscricao-card__status">
          <span class="badge badge-${insc.status === 'ativa' ? 'facil' : 'dificil'}">${insc.status}</span>
        </div>
      </div>
    `).join('');

  } catch (err) {
    console.error('Erro ao buscar inscrições:', err);
    list.innerHTML = '<p class="error-text">Erro ao carregar inscrições.</p>';
  }
}
