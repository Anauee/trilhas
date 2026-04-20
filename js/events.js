async function fetchEventos() {
  const { data, error } = await window.supabaseClient
    .from('tr_events')
    .select('*')
    .eq('status', 'ativo')
    .gte('data_hora', new Date().toISOString())
    .order('data_hora', { ascending: true });

  if (error) {
    console.error('Erro ao buscar eventos:', error);
    return [];
  }
  return data;
}

function formatDate(isoString) {
  const date = new Date(isoString);
  const dias = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sab'];
  const meses = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  const diaSemana = dias[date.getDay()];
  const dia = date.getDate();
  const mes = meses[date.getMonth()];
  const hora = date.getHours().toString().padStart(2, '0');
  const min = date.getMinutes().toString().padStart(2, '0');
  return `${diaSemana}, ${dia} ${mes} às ${hora}:${min}`;
}

function dificuldadeLabel(dif) {
  const map = {
    facil: { label: 'Fácil', class: 'badge-facil' },
    moderado: { label: 'Moderado', class: 'badge-moderado' },
    dificil: { label: 'Difícil', class: 'badge-dificil' }
  };
  return map[dif] || map.facil;
}

function renderEventos(eventos) {
  const grid = document.getElementById('eventosGrid');
  if (!eventos || !eventos.length) {
    grid.innerHTML = '<p class="eventos-grid__loading">Nenhuma trilha programada no momento. Volte em breve!</p>';
    return;
  }

  grid.innerHTML = eventos.map(evento => {
    const dif = dificuldadeLabel(evento.dificuldade);
    return `
      <div class="event-card" data-event-id="${evento.id}">
        <div class="event-card__header">
          <h3 class="event-card__title">${evento.titulo}</h3>
          <p class="event-card__location">
            <svg viewBox="0 0 20 20" fill="currentColor" width="14" height="14"><path fill-rule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z"/></svg>
            ${evento.local}
          </p>
        </div>
        <div class="event-card__body">
          <div class="event-card__meta">
            <div class="event-card__meta-item">
              <svg viewBox="0 0 20 20" fill="currentColor" width="16" height="16"><path fill-rule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z"/></svg>
              ${formatDate(evento.data_hora)}
            </div>
            <div class="event-card__meta-item">
              <svg viewBox="0 0 20 20" fill="currentColor" width="16" height="16"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z"/></svg>
              ${evento.duracao}
            </div>
          </div>
          <div class="event-card__footer">
            <span class="badge ${dif.class}">${dif.label}</span>
            <button class="btn btn-primary btn-sm" onclick="openModal('${evento.id}')">Saiba Mais</button>
          </div>
        </div>
      </div>
    `;
  }).join('');
}
