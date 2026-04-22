// === ADMIN LOGIC ===

let allEvents = [];
let allInscriptions = [];
let allUsers = [];

document.addEventListener('DOMContentLoaded', async () => {
  const isAdmin = await checkAdmin();
  if (!isAdmin) {
    document.getElementById('adminLoading').style.display = 'none';
    document.getElementById('adminError').style.display = 'block';
    return;
  }

  document.getElementById('adminLoading').style.display = 'none';
  document.getElementById('adminContent').style.display = 'block';
  
  await fetchAllData();
  setupAdminEventListeners();
});

async function checkAdmin() {
  const { data: { session } } = await window.supabaseClient.auth.getSession();
  if (!session) return false;

  const { data, error } = await window.supabaseClient
    .from('tr_admins')
    .select('id')
    .eq('user_id', session.user.id)
    .single();

  return !!data;
}

async function fetchAllData() {
  // Fetch Events
  const { data: events, error: eError } = await window.supabaseClient
    .from('tr_events')
    .select('*, tr_inscricoes(count)')
    .order('data_hora', { ascending: false });

  if (!eError) allEvents = events;

  // Fetch Inscriptions
  const { data: inscripts, error: iError } = await window.supabaseClient
    .from('tr_inscricoes')
    .select(`
      *,
      tr_events(titulo),
      tr_users(nome, whatsapp, morador, bloco, apartamento),
      tr_grupos(nome_grupo, tr_grupo_membros(nome))
    `)
    .order('created_at', { ascending: false });

  if (!iError) allInscriptions = inscripts;

  // Fetch Users Count
  const { count: userCount, error: uError } = await window.supabaseClient
    .from('tr_users')
    .select('*', { count: 'exact', head: true });

  if (!uError) {
    document.getElementById('statUsers').textContent = userCount;
  }

  updateDashboard();
  renderAllTabs();
}

function updateDashboard() {
  const activeEvents = allEvents.filter(e => new Date(e.data_hora) > new Date()).length;
  const recentInscriptions = allInscriptions.filter(i => {
    const d = new Date(i.created_at);
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    return d > sevenDaysAgo;
  }).length;

  const carpools = allInscriptions.filter(i => i.carpool_tipo === 'oferece').length;

  document.getElementById('statEvents').textContent = activeEvents;
  document.getElementById('statInscriptions').textContent = recentInscriptions;
  document.getElementById('statCarpools').textContent = carpools;

  // Recent Events
  const recentEventsTbody = document.getElementById('recentEventsList');
  recentEventsTbody.innerHTML = allEvents.slice(0, 5).map(event => `
    <tr>
      <td>${event.titulo}</td>
      <td>${new Date(event.data_hora).toLocaleDateString('pt-BR')}</td>
      <td><span class="badge badge-${event.status === 'ativo' ? 'facil' : 'dificil'}">${event.status}</span></td>
      <td><button class="btn btn-outline btn-sm" onclick="switchTab('events')">Ver</button></td>
    </tr>
  `).join('');

  // Recent Inscriptions
  const recentInscTbody = document.getElementById('recentInscriptionsList');
  recentInscTbody.innerHTML = allInscriptions.slice(0, 5).map(i => `
    <tr>
      <td>${i.tr_users?.nome || 'Anônimo'}</td>
      <td>${new Date(i.created_at).toLocaleDateString('pt-BR')}</td>
    </tr>
  `).join('');
}

function renderAllTabs() {
  renderEventsTab();
  renderInscriptionsTab();
  renderCarpoolsTab();
}

function renderEventsTab() {
  const list = document.getElementById('adminEventsList');
  list.innerHTML = allEvents.map(event => `
    <tr>
      <td><strong>${event.titulo}</strong></td>
      <td>${new Date(event.data_hora).toLocaleDateString('pt-BR')}</td>
      <td><span class="badge badge-${event.dificuldade}">${event.dificuldade}</span></td>
      <td>${event.tr_inscricoes[0].count} inscritos</td>
      <td class="admin-actions">
        <button class="btn btn-outline btn-sm" onclick="editEvent('${event.id}')">Editar</button>
        <button class="btn btn-outline btn-sm" onclick="deleteEvent('${event.id}')" style="color: var(--clr-dificil);">Excluir</button>
      </td>
    </tr>
  `).join('');
}

function renderInscriptionsTab() {
  const list = document.getElementById('allInscriptionsList');
  list.innerHTML = allInscriptions.map(i => {
    const user = i.tr_users || {};
    const event = i.tr_events || {};
    return `
      <tr>
        <td>${user.nome || 'N/A'}</td>
        <td>${event.titulo || 'N/A'}</td>
        <td>${user.whatsapp || 'N/A'}</td>
        <td>${user.morador ? 'Sim' : 'Não'}</td>
        <td>${i.carpool_tipo}</td>
      </tr>
    `;
  }).join('');
}

function renderCarpoolsTab() {
  const list = document.getElementById('carpoolMatchesList');
  // Filtra quem oferece ou precisa de carona
  const carpoolInscriptions = allInscriptions.filter(i => i.carpool_tipo !== 'nao_precisa');
  
  // Ordena por evento para facilitar a vida do admin
  carpoolInscriptions.sort((a, b) => {
    const titleA = a.tr_events?.titulo || '';
    const titleB = b.tr_events?.titulo || '';
    return titleA.localeCompare(titleB);
  });

  list.innerHTML = carpoolInscriptions.map(i => {
    const user = i.tr_users || {};
    const event = i.tr_events || {};
    const isDriver = i.carpool_tipo === 'oferece';
    
    return `
      <tr>
        <td>${event.titulo || 'N/A'}</td>
        <td>${user.nome || 'N/A'}</td>
        <td>
          <span class="badge badge-${isDriver ? 'facil' : 'moderado'}">
            ${isDriver ? 'Motorista' : 'Passageiro'}
          </span>
        </td>
        <td>${isDriver ? i.vagas_carro + ' vagas' : 'Precisa'}</td>
        <td>
          <a href="https://wa.me/${user.whatsapp?.replace(/\D/g, '')}" target="_blank" class="btn btn-outline btn-sm">
            ${user.whatsapp || 'N/A'}
          </a>
        </td>
      </tr>
    `;
  }).join('');
}

// === TABS LOGIC ===

function switchTab(tabId) {
  document.querySelectorAll('.admin-tabs').forEach(tab => tab.classList.remove('active'));
  document.querySelectorAll('.admin-nav-item').forEach(item => item.classList.remove('active'));

  document.getElementById(`tab-${tabId}`).classList.add('active');
  document.querySelector(`[data-tab="${tabId}"]`).classList.add('active');
}

// === EVENT CRUD ===

function setupAdminEventListeners() {
  document.querySelectorAll('[data-tab]').forEach(btn => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  const btnNew = document.getElementById('btnNewEvent');
  const modalClose = document.getElementById('modalEventClose');

  btnNew.addEventListener('click', () => {
    document.getElementById('formEvent').reset();
    document.getElementById('eventId').value = '';
    document.getElementById('eventModalTitle').textContent = 'Nova Trilha';
    document.getElementById('modalEventOverlay').classList.add('active');
  });

  modalClose.addEventListener('click', () => {
    document.getElementById('modalEventOverlay').classList.remove('active');
  });

  document.getElementById('formEvent').addEventListener('submit', handleEventSubmit);
}

async function handleEventSubmit(e) {
  e.preventDefault();
  const id = document.getElementById('eventId').value;
  const eventData = {
    titulo: document.getElementById('eventTitle').value,
    data_hora: document.getElementById('eventDate').value,
    local: document.getElementById('eventLocal').value,
    duracao: document.getElementById('eventDuration').value,
    dificuldade: document.getElementById('eventDifficulty').value,
    descricao: document.getElementById('eventDescription').value,
    status: 'ativo'
  };

  const { error } = id 
    ? await window.supabaseClient.from('tr_events').update(eventData).eq('id', id)
    : await window.supabaseClient.from('tr_events').insert(eventData);

  if (error) {
    alert('Erro ao salvar: ' + error.message);
  } else {
    document.getElementById('modalEventOverlay').classList.remove('active');
    fetchAllData();
  }
}

function editEvent(id) {
  const event = allEvents.find(e => e.id === id);
  if (!event) return;

  document.getElementById('eventId').value = event.id;
  document.getElementById('eventTitle').value = event.titulo;
  document.getElementById('eventDate').value = event.data_hora.slice(0, 16);
  document.getElementById('eventLocal').value = event.local;
  document.getElementById('eventDuration').value = event.duracao;
  document.getElementById('eventDifficulty').value = event.dificuldade;
  document.getElementById('eventDescription').value = event.descricao;
  
  document.getElementById('eventModalTitle').textContent = 'Editar Evento';
  document.getElementById('modalEventOverlay').classList.add('active');
}

async function deleteEvent(id) {
  if (!confirm('Tem certeza que deseja excluir este evento?')) return;
  const { error } = await window.supabaseClient.from('tr_events').delete().eq('id', id);
  if (error) alert('Erro ao excluir: ' + error.message);
  else fetchAllData();
}
