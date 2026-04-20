// === PROFILE LOGIC ===

document.addEventListener('DOMContentLoaded', () => {
  setupProfileModals();
  setupProfileTabs();
  setupProfileForms();
});

function setupProfileModals() {
  const btnOpen = document.getElementById('btnMyInscriptions');
  const overlay = document.getElementById('modalProfileOverlay');
  const close = document.getElementById('modalProfileClose');

  if (btnOpen) {
    btnOpen.addEventListener('click', () => {
      overlay.classList.add('active');
      document.body.style.overflow = 'hidden';
      fetchMyInscriptions();
      fetchProfileData();
    });
  }

  if (close) {
    close.addEventListener('click', () => {
      overlay.classList.remove('active');
      document.body.style.overflow = '';
    });
  }
}

function setupProfileTabs() {
  const tabs = document.querySelectorAll('.profile-tab');
  const sections = document.querySelectorAll('.profile-section');

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.tab;
      
      tabs.forEach(t => t.classList.remove('active'));
      sections.forEach(s => s.classList.remove('active'));
      
      tab.classList.add('active');
      document.getElementById(`profile-${target}`).classList.add('active');
    });
  });
}

async function fetchProfileData() {
  const { data: { session } } = await window.supabaseClient.auth.getSession();
  if (!session) return;

  try {
    const { data: profile, error } = await window.supabaseClient
      .from('tr_users')
      .select('*')
      .eq('id', session.user.id)
      .single();

    if (error && error.code !== 'PGRST116') throw error;

    if (profile) {
      document.getElementById('profNome').value = profile.nome || '';
      document.getElementById('profWhatsapp').value = profile.whatsapp || '';
      document.getElementById('profBloco').value = profile.bloco || '';
      document.getElementById('profApto').value = profile.apartamento || '';
    }
  } catch (err) {
    console.error('Erro ao buscar perfil:', err);
  }
}

function setupProfileForms() {
  const formUpdate = document.getElementById('formUpdateProfile');
  const formPassword = document.getElementById('formChangePassword');

  if (formUpdate) {
    formUpdate.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = formUpdate.querySelector('button');
      btn.disabled = true;
      btn.textContent = 'Salvando...';

      const { data: { session } } = await window.supabaseClient.auth.getSession();
      
      const profileData = {
        id: session.user.id,
        nome: document.getElementById('profNome').value,
        whatsapp: document.getElementById('profWhatsapp').value,
        bloco: document.getElementById('profBloco').value,
        apartamento: document.getElementById('profApto').value,
      };

      const { error } = await window.supabaseClient.from('tr_users').upsert(profileData);

      if (error) {
        alert('Erro ao atualizar perfil: ' + error.message);
      } else {
        alert('Perfil atualizado com sucesso!');
      }
      btn.disabled = false;
      btn.textContent = 'Salvar Alterações';
    });
  }

  if (formPassword) {
    formPassword.addEventListener('submit', async (e) => {
      e.preventDefault();
      const newPass = document.getElementById('newPassword').value;
      const confirmPass = document.getElementById('confirmPassword').value;

      if (newPass !== confirmPass) {
        alert('As senhas não coincidem!');
        return;
      }

      const btn = formPassword.querySelector('button');
      btn.disabled = true;
      btn.textContent = 'Atualizando...';

      const { error } = await window.supabaseClient.auth.updateUser({ password: newPass });

      if (error) {
        alert('Erro ao atualizar senha: ' + error.message);
      } else {
        alert('Senha atualizada com sucesso!');
        formPassword.reset();
      }
      btn.disabled = false;
      btn.textContent = 'Atualizar Senha';
    });
  }
}

async function fetchMyInscriptions() {
  const list = document.getElementById('myInscriptionsList');
  if (!list) return;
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
