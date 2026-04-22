// === INSCRIPTION LOGIC ===

let currentStep = 1;
let currentEventId = null;
let membros = [];

document.addEventListener('DOMContentLoaded', () => {
  setupInscriptionModals();
  setupStepNavigation();
  setupConditionalFields();
  setupMembersList();
});

function setupInscriptionModals() {
  const modalClose = document.getElementById('modalInscriptionClose');
  const overlay = document.getElementById('modalInscriptionOverlay');
  
  if (modalClose) {
    modalClose.addEventListener('click', closeInscriptionModal);
  }
  

  // Handle open from main event modal
  const btnInscrever = document.getElementById('modalBtnInscrever');
  if (btnInscrever) {
    btnInscrever.addEventListener('click', async () => {
      const { data: { session } } = await window.supabaseClient.auth.getSession();
      if (!session) {
        // Not logged in - open login instead
        document.getElementById('modalLoginOverlay').classList.add('active');
        return;
      }

      // Get event ID from some global state or the modal itself
      // We'll use a hack for now: get it from the open modal's state if possible
      // But better: app.js should set currentEventId when opening the detail modal
      if (window.currentSelectedEventId) {
        openInscriptionModal(window.currentSelectedEventId);
      }
    });
  }
}

async function openInscriptionModal(eventId) {
  currentEventId = eventId;
  currentStep = 1;
  updateStepUI();
  
  // Pre-fill user data
  const { data: { session } } = await window.supabaseClient.auth.getSession();
  if (session) {
    document.getElementById('insNome').value = session.user.user_metadata?.nome || '';
    // Try to fetch profile from tr_users
    const { data: profile } = await window.supabaseClient.from('tr_users').select('*').eq('id', session.user.id).single();
    if (profile) {
      document.getElementById('insNome').value = profile.nome;
      document.getElementById('insWhatsapp').value = profile.whatsapp;
      document.getElementById('insEmerg1Nome').value = profile.emergencia_nome_1;
      document.getElementById('insEmerg1Tel').value = profile.emergencia_telefone_1;
      document.getElementById('insEmerg2Nome').value = profile.emergencia_nome_2 || '';
      document.getElementById('insEmerg2Tel').value = profile.emergencia_telefone_2 || '';
      
      // Set radio values
      document.querySelector(`input[name="insMorador"][value="${profile.morador}"]`).checked = true;
      document.getElementById('insBloco').value = profile.bloco || '';
      document.getElementById('insApto').value = profile.apartamento || '';
      document.querySelector(`input[name="insExp"][value="${profile.nivel_experiencia}"]`).checked = true;
      
      toggleMoradorFields(profile.morador);
    }
  }

  const detailOverlay = document.getElementById('modalOverlay');
  if (detailOverlay && detailOverlay.classList.contains('active')) {
    detailOverlay.classList.remove('active');
  }

  document.getElementById('modalInscriptionOverlay').classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeInscriptionModal() {
  document.getElementById('modalInscriptionOverlay').classList.remove('active');
  document.body.style.overflow = '';
}

function setupStepNavigation() {
  const btnNext = document.getElementById('btnNextStep');
  const btnPrev = document.getElementById('btnPrevStep');
  const btnSubmit = document.getElementById('btnSubmitInsc');

  btnNext.addEventListener('click', () => {
    if (validateStep(currentStep)) {
      if (currentStep < 6) {
        currentStep++;
        updateStepUI();
      }
    }
  });

  btnPrev.addEventListener('click', () => {
    if (currentStep > 1) {
      currentStep--;
      updateStepUI();
    }
  });

  document.getElementById('formInscription').addEventListener('submit', handleInscriptionSubmit);
}

function updateStepUI() {
  // Update form steps
  document.querySelectorAll('.form-step').forEach(step => {
    step.classList.remove('active');
    if (parseInt(step.dataset.step) === currentStep) {
      step.classList.add('active');
    }
  });

  // Update stepper
  document.querySelectorAll('.step').forEach(step => {
    const sNum = parseInt(step.dataset.step);
    step.classList.remove('active', 'completed');
    if (sNum === currentStep) {
      step.classList.add('active');
    } else if (sNum < currentStep) {
      step.classList.add('completed');
    }
  });

  // Update buttons
  const btnNext = document.getElementById('btnNextStep');
  const btnPrev = document.getElementById('btnPrevStep');
  const btnSubmit = document.getElementById('btnSubmitInsc');

  btnPrev.style.display = currentStep > 1 ? 'block' : 'none';
  btnNext.style.display = currentStep < 6 ? 'block' : 'none';
  btnSubmit.style.display = currentStep === 6 ? 'block' : 'none';

  if (currentStep === 6) {
    generateSummary();
  }
}

function validateStep(step) {
  const activeStep = document.querySelector(`.form-step[data-step="${step}"]`);
  const inputs = activeStep.querySelectorAll('input[required]');
  let valid = true;
  
  inputs.forEach(input => {
    if (!input.value) {
      input.classList.add('error');
      valid = false;
    } else {
      input.classList.remove('error');
    }
  });

  if (!valid) {
    alert('Por favor, preencha todos os campos obrigatórios.');
  }
  return valid;
}

function setupConditionalFields() {
  // Morador fields
  document.querySelectorAll('input[name="insMorador"]').forEach(radio => {
    radio.addEventListener('change', (e) => {
      toggleMoradorFields(e.target.value === 'true');
    });
  });

  // Grupo fields
  document.querySelectorAll('input[name="insGrupo"]').forEach(radio => {
    radio.addEventListener('change', (e) => {
      document.getElementById('grupoFields').style.display = e.target.value === 'true' ? 'block' : 'none';
    });
  });

  // Carona fields
  document.querySelectorAll('input[name="insCarpool"]').forEach(radio => {
    radio.addEventListener('change', (e) => {
      document.getElementById('ofereceFields').style.display = e.target.value === 'oferece' ? 'block' : 'none';
    });
  });
}

function toggleMoradorFields(isMorador) {
  document.getElementById('moradorFields').style.display = isMorador ? 'block' : 'none';
}

function setupMembersList() {
  const btnAdd = document.getElementById('btnAddMembro');
  const list = document.getElementById('membrosList');

  btnAdd.addEventListener('click', () => {
    const id = Date.now();
    const div = document.createElement('div');
    div.className = 'membro-item';
    div.id = `membro-${id}`;
    div.innerHTML = `
      <input type="text" placeholder="Nome" class="membro-nome">
      <input type="tel" placeholder="WhatsApp" class="membro-whatsapp">
      <button type="button" class="btn-remove-membro" onclick="removeMembro('${id}')">&times;</button>
    `;
    list.appendChild(div);
  });
}

function removeMembro(id) {
  const el = document.getElementById(`membro-${id}`);
  if (el) el.remove();
}

function generateSummary() {
  const summary = document.getElementById('formSummary');
  const nome = document.getElementById('insNome').value;
  const carpool = document.querySelector('input[name="insCarpool"]:checked').value;
  const carpoolMap = { precisa: 'Precisa de carona', oferece: 'Oferece carona', nao_precisa: 'Não precisa' };
  
  summary.innerHTML = `
    <h4>Resumo da Inscrição</h4>
    <p><strong>Nome:</strong> ${nome}</p>
    <p><strong>Carona:</strong> ${carpoolMap[carpool]}</p>
    <p class="summary-hint">Ao confirmar, seus dados serão enviados para a organização.</p>
  `;
}

async function handleInscriptionSubmit(e) {
  e.preventDefault();
  const btnSubmit = document.getElementById('btnSubmitInsc');
  btnSubmit.disabled = true;
  btnSubmit.textContent = 'Enviando...';

  try {
    const { data: { session } } = await window.supabaseClient.auth.getSession();
    if (!session) throw new Error('Usuário não logado');

    const userId = session.user.id;
    const nome = document.getElementById('insNome').value;
    const whatsapp = document.getElementById('insWhatsapp').value;
    const emerg1Nome = document.getElementById('insEmerg1Nome').value;
    const emerg1Tel = document.getElementById('insEmerg1Tel').value;
    const emerg2Nome = document.getElementById('insEmerg2Nome').value;
    const emerg2Tel = document.getElementById('insEmerg2Tel').value;
    const morador = document.querySelector('input[name="insMorador"]:checked').value === 'true';
    const bloco = document.getElementById('insBloco').value;
    const apto = document.getElementById('insApto').value;
    const exp = document.querySelector('input[name="insExp"]:checked').value;
    const carpool = document.querySelector('input[name="insCarpool"]:checked').value;
    const vagas = parseInt(document.getElementById('insVagas').value) || 0;
    const emGrupo = document.querySelector('input[name="insGrupo"]:checked').value === 'true';

    // 1. Update/Create Profile
    const { error: profileError } = await window.supabaseClient.from('tr_users').upsert({
      id: userId,
      nome,
      whatsapp,
      emergencia_nome_1: emerg1Nome,
      emergencia_telefone_1: emerg1Tel,
      emergencia_nome_2: emerg2Nome,
      emergencia_telefone_2: emerg2Tel,
      morador,
      bloco,
      apartamento: apto,
      nivel_experiencia: exp
    });

    if (profileError) throw profileError;

    // 2. Handle Group
    let grupoId = null;
    if (emGrupo) {
      const { data: grupo, error: grupoError } = await window.supabaseClient.from('tr_grupos').insert({
        event_id: currentEventId,
        nome_grupo: `Grupo de ${nome}`
      }).select().single();
      
      if (grupoError) throw grupoError;
      grupoId = grupo.id;
    }

    // 3. Create Inscription
    const { data: inscricao, error: inscError } = await window.supabaseClient.from('tr_inscricoes').insert({
      user_id: userId,
      event_id: currentEventId,
      grupo_id: grupoId,
      carpool_tipo: carpool,
      vagas_carro: vagas,
      status: 'ativa'
    }).select().single();

    if (inscError) throw inscError;

    // 4. Create Group Members
    if (emGrupo) {
      const membrosEls = document.querySelectorAll('.membro-item');
      const membrosData = Array.from(membrosEls).map(el => ({
        grupo_id: grupoId,
        inscricao_id: inscricao.id,
        nome: el.querySelector('.membro-nome').value,
        whatsapp: el.querySelector('.membro-whatsapp').value,
        nivel_experiencia: 'ja_fez' // Default for group members for now
      }));

      if (membrosData.length > 0) {
        const { error: mError } = await window.supabaseClient.from('tr_grupo_membros').insert(membrosData);
        if (mError) throw mError;
      }
    }

    alert('Inscrição realizada com sucesso! Nos vemos na trilha.');
    closeInscriptionModal();
    // Refresh page or update UI
    location.reload();

  } catch (err) {
    console.error('Erro na inscrição:', err);
    alert('Erro ao realizar inscrição: ' + err.message);
  } finally {
    btnSubmit.disabled = false;
    btnSubmit.textContent = 'Confirmar Inscrição';
  }
}
