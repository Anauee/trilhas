# Fase 1 — Site Público + Eventos — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Site público no ar mostrando trilhas do condomínio Consenza com calendário de eventos e modal de detalhes.

**Architecture:** Site estático (HTML/CSS/JS) deployado no Vercel. Supabase como backend para dados de eventos. SPA por seções com navegação por scroll e âncoras. Modal overlay para detalhes do evento.

**Tech Stack:** HTML5, CSS3, JavaScript vanilla, Supabase JS Client (CDN), Vercel (deploy)

**Supabase Project:** `olryhurbaxnkszwbnhwu` — URL: `https://olryhurbaxnkszwbnhwu.supabase.co`

---

## File Structure

```
trilhas/
├── index.html              # Site público completo
├── css/
│   └── style.css           # Estilos globais + seções + modal + responsivo
├── js/
│   ├── supabase.js         # Init do Supabase Client (URL + anon key)
│   ├── events.js           # Fetch eventos do Supabase, render cards, modal
│   └── app.js              # Navegação, FAQ accordion, scroll suave
├── assets/
│   └── img/                # Fotos (placeholder por enquanto)
├── .vercel/
│   └── project.json        # Config do Vercel (auto-gerado)
└── vercel.json             # Redirects/headers se necessário
```

---

### Task 1: Criar tabela tr_events no Supabase

**Files:**
- Modify: Supabase database (via MCP migration)

- [ ] **Step 1: Aplicar migration para criar tr_events**

Usar `mcp__supabase__apply_migration` com:

```sql
CREATE TYPE dificuldade AS ENUM ('facil', 'moderado', 'dificil');
CREATE TYPE evento_status AS ENUM ('ativo', 'cancelado', 'realizado');

CREATE TABLE tr_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  titulo text NOT NULL,
  descricao text NOT NULL,
  local text NOT NULL,
  local_endereco text,
  data_hora timestamptz NOT NULL,
  duracao text NOT NULL,
  dificuldade dificuldade NOT NULL DEFAULT 'facil',
  fotos text[] DEFAULT '{}',
  vagas integer,
  status evento_status NOT NULL DEFAULT 'ativo',
  whatsapp_link text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE tr_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Eventos publicos visiveis para todos"
  ON tr_events FOR SELECT
  USING (status = 'ativo');

CREATE POLICY "Admins podem gerenciar eventos"
  ON tr_events FOR ALL
  USING (true);
```

- [ ] **Step 2: Verificar tabela criada**

Usar `mcp__supabase__list_tables` com schemas `["public"]` e verbose `false`.
Expected: `tr_events` aparece na lista.

- [ ] **Step 3: Criar tabela tr_admins**

```sql
CREATE TABLE tr_admins (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE tr_admins ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins podem ver admins"
  ON tr_admins FOR SELECT
  USING (true);

CREATE POLITY "Admins podem gerenciar admins"
  ON tr_admins FOR ALL
  USING (true);
```

- [ ] **Step 4: Inserir evento de teste**

```sql
INSERT INTO tr_events (titulo, descricao, local, local_endereco, data_hora, duracao, dificuldade, status)
VALUES (
  'Trilha do Mangue',
  'Uma caminhada suave pela trilha do mangue com vista para a serra. Ideal para iniciantes. Levaremos água e lanche para o grupo.',
  'Trilha do Mangue - São José dos Pinhais',
  'Estrada do Mangue, km 8 - São José dos Pinhais, PR',
  '2026-05-10 08:00:00-03:00',
  '3h',
  'facil',
  'ativo'
), (
  'Pico do Paraná',
  'Trilha de dificuldade moderada até o ponto mais alto do Paraná. Experiência incrível com vista panorâmica de 360 graus. Recomendado para quem já fez pelo menos 2 trilhas.',
  'Pico do Paraná - Campina Grande do Sul',
  'Estrada da Graciosa, acesso pela PR-410 - Campina Grande do Sul, PR',
  '2026-05-24 07:00:00-03:00',
  '5h',
  'moderado',
  'ativo'
), (
  'Morro do Anhangava',
  'Uma das trilhas mais famosas do Paraná. Caminhada por mata atlântica preservada com chegada ao topo do morro. Exige preparo físico moderado.',
  'Morro do Anhangava - Quatro Barras',
  'Estrada do Anhangava, s/n - Quatro Barras, PR',
  '2026-06-07 06:30:00-03:00',
  'dia inteiro',
  'dificil',
  'ativo'
);
```

- [ ] **Step 5: Verificar dados inseridos**

```sql
SELECT id, titulo, local, data_hora, dificuldade FROM tr_events;
```
Expected: 3 eventos retornados.

---

### Task 2: Estrutura HTML completa do index.html

**Files:**
- Create: `index.html`

- [ ] **Step 1: Criar index.html com todas as seções**

```html
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Trilhas Consenza</title>
  <link rel="stylesheet" href="css/style.css">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
</head>
<body>

  <!-- NAVBAR -->
  <nav class="navbar" id="navbar">
    <div class="container navbar-inner">
      <a href="#" class="logo">🏔️ Trilhas Consenza</a>
      <ul class="nav-links">
        <li><a href="#como-funciona">Como Funciona</a></li>
        <li><a href="#eventos">Trilhas</a></li>
        <li><a href="#faq">FAQ</a></li>
        <li><a href="#eventos" class="btn btn-sm">Inscreva-se</a></li>
      </ul>
      <button class="mobile-toggle" id="mobileToggle" aria-label="Menu">☰</button>
    </div>
  </nav>

  <!-- HERO -->
  <section class="hero" id="hero">
    <div class="container">
      <h1>Explore trilhas com<br>a gente do Consenza</h1>
      <p class="hero-sub">Trilhas gratuitas, com guia e caronas compartilhadas.<br>Sem custo. Sem complicação. Só natureza.</p>
      <div class="hero-actions">
        <a href="#eventos" class="btn btn-primary">Ver Próximas Trilhas</a>
        <a href="#como-funciona" class="btn btn-outline">Como Funciona</a>
      </div>
    </div>
  </section>

  <!-- COMO FUNCIONA -->
  <section class="como-funciona" id="como-funciona">
    <div class="container">
      <h2 class="section-title">Como Funciona</h2>
      <div class="cards-grid">
        <div class="card">
          <div class="card-icon">🤝</div>
          <h3>O Movimento</h3>
          <p>Somos moradores do Consenza que se reúnem para explorar trilhas e montanhas. Organização comunitária, sem fins lucrativos, feita por quem ama natureza.</p>
        </div>
        <div class="card">
          <div class="card-icon">🧭</div>
          <h3>Gratuito + Guias</h3>
          <p>Todas as trilhas são gratuitas e contam com guias experientes para segurança e orientação. Você só precisa aparecer.</p>
        </div>
        <div class="card">
          <div class="card-icon">🚗</div>
          <h3>Caronas Compartilhadas</h3>
          <p>Dividimos transporte, combustível, pedágio e estacionamento. O sistema combina motoristas e passageiros automaticamente.</p>
        </div>
      </div>
    </div>
  </section>

  <!-- EVENTOS / CALENDÁRIO -->
  <section class="eventos" id="eventos">
    <div class="container">
      <h2 class="section-title">Próximas Trilhas</h2>
      <div class="eventos-grid" id="eventosGrid">
        <!-- Eventos renderizados via JS -->
        <p class="loading-text">Carregando trilhas...</p>
      </div>
    </div>
  </section>

  <!-- CTA GERAL -->
  <section class="cta-section" id="cta">
    <div class="container">
      <h2>Bora trilhar?</h2>
      <p>Escolha uma trilha, faça sua inscrição e vamos juntos.</p>
      <a href="#eventos" class="btn btn-primary btn-lg">Ver Todas as Trilhas</a>
    </div>
  </section>

  <!-- FAQ -->
  <section class="faq" id="faq">
    <div class="container">
      <h2 class="section-title">Perguntas Frequentes</h2>
      <div class="faq-list">
        <div class="faq-item">
          <button class="faq-question">Preciso pagar algo para participar?</button>
          <div class="faq-answer">
            <p>Não! As trilhas são completamente gratuitas. Os custos de transporte (combustível, pedágio, estacionamento) são divididos entre quem vai de carro.</p>
          </div>
        </div>
        <div class="faq-item">
          <button class="faq-question">Preciso ter experiência?</button>
          <div class="faq-answer">
            <p>Não. Temos trilhas de todos os níveis — de iniciante a avançado. Cada trilha indica o grau de dificuldade para você escolher a que combina com você.</p>
          </div>
        </div>
        <div class="faq-item">
          <button class="faq-question">Como funciona o sistema de caronas?</button>
          <div class="faq-answer">
            <p>Na inscrição, você indica se pode oferecer carona, se precisa de carona, ou se vai por conta própria. O sistema combina automaticamente motoristas e passageiros e compartilha os contatos para combinar horário e local de encontro.</p>
          </div>
        </div>
        <div class="faq-item">
          <button class="faq-question">Preciso ser morador do Consenza?</button>
          <div class="faq-answer">
            <p>Moradores e convidados são bem-vindos! Na inscrição, basta indicar se você é morador ou convidado de algum morador.</p>
          </div>
        </div>
        <div class="faq-item">
          <button class="faq-question">O que preciso levar?</button>
          <div class="faq-answer">
            <p>Depende da trilha, mas no geral: água, lanche, protetor solar, repelente, tênis fechado e roupa confortável. Para trilhas mais longas, uma mochila pequena com itens básicos.</p>
          </div>
        </div>
        <div class="faq-item">
          <button class="faq-question">Posso levar amigos/família?</button>
          <div class="faq-answer">
            <p>Sim! Na inscrição, você pode adicionar as informações dos membros do seu grupo para a organização das caronas.</p>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- FOOTER -->
  <footer class="footer">
    <div class="container footer-inner">
      <div class="footer-brand">
        <span class="logo">🏔️ Trilhas Consenza</span>
        <p>Organização comunitária de trilhas<br>Condomínio Consenza — Curitiba, PR</p>
      </div>
      <div class="footer-links">
        <a href="#como-funciona">Como Funciona</a>
        <a href="#eventos">Trilhas</a>
        <a href="#faq">FAQ</a>
        <a href="#" class="whatsapp-link" id="footerWhatsapp">WhatsApp do Grupo</a>
      </div>
    </div>
  </footer>

  <!-- MODAL SAIBA MAIS -->
  <div class="modal-overlay" id="modalOverlay">
    <div class="modal" id="modalContent">
      <button class="modal-close" id="modalClose">&times;</button>
      <div class="modal-gallery" id="modalGallery">
        <div class="gallery-placeholder">📸 Fotos em breve</div>
      </div>
      <div class="modal-body">
        <span class="badge" id="modalDificuldade"></span>
        <h2 id="modalTitulo"></h2>
        <div class="modal-meta">
          <span>📍 <span id="modalLocal"></span></span>
          <span>📅 <span id="modalData"></span></span>
          <span>⏱️ <span id="modalDuracao"></span></span>
        </div>
        <p class="modal-desc" id="modalDescricao"></p>
        <div class="modal-inscritos">
          <span id="modalInscritos">0</span> inscritos até agora
        </div>
        <button class="btn btn-primary btn-block" id="modalInscrever">
          Inscreva-se nesta trilha
        </button>
        <p class="modal-login-aviso" id="modalLoginAviso" style="display:none;">
          Você precisa criar uma conta para se inscrever.
          <a href="#" id="modalLoginLink">Criar conta</a>
        </p>
      </div>
    </div>
  </div>

  <!-- SCRIPTS -->
  <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
  <script src="js/supabase.js"></script>
  <script src="js/events.js"></script>
  <script src="js/app.js"></script>
</body>
</html>
```

- [ ] **Step 2: Verificar arquivo criado**

Abrir `index.html` no navegador. Expected: página renderiza com todas as seções (sem estilos ainda), texto visível, links funcionais.

---

### Task 3: Estilos CSS completos

**Files:**
- Create: `css/style.css`

- [ ] **Step 1: Criar css/style.css com todos os estilos**

```css
/* === RESET & BASE === */
*, *::before, *::after {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

:root {
  --primary: #2d6a4f;
  --primary-dark: #1b4332;
  --primary-light: #52b788;
  --accent: #40916c;
  --bg: #f8f9fa;
  --bg-white: #ffffff;
  --text: #212529;
  --text-light: #6c757d;
  --border: #dee2e6;
  --radius: 12px;
  --radius-sm: 8px;
  --shadow: 0 2px 8px rgba(0,0,0,0.08);
  --shadow-lg: 0 8px 32px rgba(0,0,0,0.12);
  --transition: 0.2s ease;
}

html {
  scroll-behavior: smooth;
}

body {
  font-family: 'Inter', -apple-system, sans-serif;
  color: var(--text);
  background: var(--bg);
  line-height: 1.6;
}

.container {
  max-width: 1120px;
  margin: 0 auto;
  padding: 0 24px;
}

/* === BUTTONS === */
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 12px 28px;
  border-radius: var(--radius-sm);
  font-weight: 600;
  font-size: 0.95rem;
  text-decoration: none;
  cursor: pointer;
  border: 2px solid transparent;
  transition: all var(--transition);
}

.btn-primary {
  background: var(--primary);
  color: white;
}
.btn-primary:hover {
  background: var(--primary-dark);
}

.btn-outline {
  border-color: var(--primary);
  color: var(--primary);
  background: transparent;
}
.btn-outline:hover {
  background: var(--primary);
  color: white;
}

.btn-sm {
  padding: 8px 18px;
  font-size: 0.85rem;
}

.btn-lg {
  padding: 16px 36px;
  font-size: 1.05rem;
}

.btn-block {
  width: 100%;
}

/* === NAVBAR === */
.navbar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  background: rgba(255,255,255,0.95);
  backdrop-filter: blur(8px);
  border-bottom: 1px solid var(--border);
  z-index: 100;
}

.navbar-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 64px;
}

.logo {
  font-weight: 700;
  font-size: 1.2rem;
  text-decoration: none;
  color: var(--primary-dark);
}

.nav-links {
  display: flex;
  list-style: none;
  gap: 28px;
  align-items: center;
}

.nav-links a {
  text-decoration: none;
  color: var(--text);
  font-weight: 500;
  font-size: 0.9rem;
  transition: color var(--transition);
}
.nav-links a:hover {
  color: var(--primary);
}

.mobile-toggle {
  display: none;
  background: none;
  border: none;
  font-size: 1.5rem;
  cursor: pointer;
  color: var(--text);
}

/* === HERO === */
.hero {
  padding: 140px 0 80px;
  background: linear-gradient(135deg, var(--primary-dark) 0%, var(--primary) 100%);
  color: white;
  text-align: center;
}

.hero h1 {
  font-size: 3rem;
  font-weight: 700;
  line-height: 1.2;
  margin-bottom: 20px;
}

.hero-sub {
  font-size: 1.15rem;
  opacity: 0.9;
  margin-bottom: 36px;
}

.hero-actions {
  display: flex;
  gap: 16px;
  justify-content: center;
  flex-wrap: wrap;
}

.hero .btn-primary {
  background: white;
  color: var(--primary-dark);
}
.hero .btn-primary:hover {
  background: var(--bg);
}

.hero .btn-outline {
  border-color: white;
  color: white;
}
.hero .btn-outline:hover {
  background: white;
  color: var(--primary-dark);
}

/* === SECTION TITLE === */
.section-title {
  text-align: center;
  font-size: 2rem;
  font-weight: 700;
  margin-bottom: 48px;
  color: var(--text);
}

/* === COMO FUNCIONA === */
.como-funciona {
  padding: 80px 0;
  background: var(--bg-white);
}

.cards-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 28px;
}

.card {
  padding: 32px;
  border-radius: var(--radius);
  border: 1px solid var(--border);
  background: var(--bg-white);
  transition: all var(--transition);
}
.card:hover {
  box-shadow: var(--shadow-lg);
  transform: translateY(-2px);
}

.card-icon {
  font-size: 2.5rem;
  margin-bottom: 16px;
}

.card h3 {
  font-size: 1.2rem;
  font-weight: 600;
  margin-bottom: 10px;
  color: var(--primary-dark);
}

.card p {
  font-size: 0.9rem;
  color: var(--text-light);
  line-height: 1.6;
}

/* === EVENTOS === */
.eventos {
  padding: 80px 0;
  background: var(--bg);
}

.eventos-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 24px;
}

.evento-card {
  background: var(--bg-white);
  border-radius: var(--radius);
  border: 1px solid var(--border);
  overflow: hidden;
  transition: all var(--transition);
  cursor: pointer;
}
.evento-card:hover {
  box-shadow: var(--shadow-lg);
  transform: translateY(-3px);
}

.evento-card-header {
  background: linear-gradient(135deg, var(--primary) 0%, var(--accent) 100%);
  padding: 20px;
  color: white;
}

.evento-card-header h3 {
  font-size: 1.15rem;
  font-weight: 600;
  margin-bottom: 4px;
}

.evento-card-header p {
  font-size: 0.85rem;
  opacity: 0.9;
}

.evento-card-body {
  padding: 20px;
}

.evento-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 12px;
  font-size: 0.85rem;
  color: var(--text-light);
}

.evento-meta span {
  display: flex;
  align-items: center;
  gap: 4px;
}

.badge {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.badge-facil {
  background: #d8f3dc;
  color: #1b4332;
}

.badge-moderado {
  background: #fff3cd;
  color: #664d03;
}

.badge-dificil {
  background: #f8d7da;
  color: #842029;
}

.evento-card-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.inscritos-count {
  font-size: 0.8rem;
  color: var(--text-light);
}

.btn-saiba-mais {
  padding: 8px 20px;
  background: var(--primary);
  color: white;
  border: none;
  border-radius: var(--radius-sm);
  font-weight: 600;
  font-size: 0.85rem;
  cursor: pointer;
  transition: all var(--transition);
}
.btn-saiba-mais:hover {
  background: var(--primary-dark);
}

.loading-text {
  text-align: center;
  color: var(--text-light);
  padding: 40px;
  grid-column: 1 / -1;
}

/* === CTA === */
.cta-section {
  padding: 80px 0;
  background: linear-gradient(135deg, var(--primary-dark) 0%, var(--primary) 100%);
  color: white;
  text-align: center;
}

.cta-section h2 {
  font-size: 2.2rem;
  font-weight: 700;
  margin-bottom: 12px;
}

.cta-section p {
  font-size: 1.1rem;
  opacity: 0.9;
  margin-bottom: 28px;
}

.cta-section .btn-primary {
  background: white;
  color: var(--primary-dark);
}
.cta-section .btn-primary:hover {
  background: var(--bg);
}

/* === FAQ === */
.faq {
  padding: 80px 0;
  background: var(--bg-white);
}

.faq-list {
  max-width: 720px;
  margin: 0 auto;
}

.faq-item {
  border-bottom: 1px solid var(--border);
}

.faq-question {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 0;
  background: none;
  border: none;
  font-size: 1rem;
  font-weight: 600;
  color: var(--text);
  cursor: pointer;
  text-align: left;
  transition: color var(--transition);
}
.faq-question:hover {
  color: var(--primary);
}

.faq-question::after {
  content: '+';
  font-size: 1.4rem;
  font-weight: 300;
  color: var(--text-light);
  transition: transform var(--transition);
  flex-shrink: 0;
  margin-left: 16px;
}

.faq-item.open .faq-question::after {
  content: '−';
}

.faq-answer {
  max-height: 0;
  overflow: hidden;
  transition: max-height 0.3s ease;
}

.faq-item.open .faq-answer {
  max-height: 200px;
}

.faq-answer p {
  padding-bottom: 20px;
  font-size: 0.9rem;
  color: var(--text-light);
  line-height: 1.7;
}

/* === FOOTER === */
.footer {
  padding: 40px 0;
  background: var(--primary-dark);
  color: white;
}

.footer-inner {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.footer .logo {
  color: white;
}

.footer-brand p {
  font-size: 0.85rem;
  opacity: 0.8;
  margin-top: 8px;
}

.footer-links {
  display: flex;
  gap: 24px;
}

.footer-links a {
  color: white;
  text-decoration: none;
  font-size: 0.9rem;
  opacity: 0.8;
  transition: opacity var(--transition);
}
.footer-links a:hover {
  opacity: 1;
}

/* === MODAL === */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.5);
  z-index: 200;
  display: none;
  align-items: center;
  justify-content: center;
  padding: 24px;
}
.modal-overlay.active {
  display: flex;
}

.modal {
  background: var(--bg-white);
  border-radius: var(--radius);
  max-width: 600px;
  width: 100%;
  max-height: 90vh;
  overflow-y: auto;
  position: relative;
  animation: modalIn 0.2s ease;
}

@keyframes modalIn {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}

.modal-close {
  position: absolute;
  top: 16px;
  right: 16px;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: rgba(0,0,0,0.5);
  border: none;
  color: white;
  font-size: 1.2rem;
  cursor: pointer;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: center;
}

.modal-gallery {
  background: linear-gradient(135deg, var(--primary) 0%, var(--accent) 100%);
  min-height: 200px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.gallery-placeholder {
  color: white;
  font-size: 1rem;
  opacity: 0.8;
}

.modal-body {
  padding: 28px;
}

.modal-body > .badge {
  margin-bottom: 12px;
}

.modal-body h2 {
  font-size: 1.5rem;
  font-weight: 700;
  margin-bottom: 16px;
}

.modal-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  margin-bottom: 16px;
  font-size: 0.9rem;
  color: var(--text-light);
}

.modal-desc {
  font-size: 0.95rem;
  color: var(--text-light);
  line-height: 1.7;
  margin-bottom: 20px;
}

.modal-inscritos {
  font-size: 0.85rem;
  color: var(--text-light);
  margin-bottom: 20px;
}

.modal-login-aviso {
  font-size: 0.85rem;
  color: var(--text-light);
  text-align: center;
  margin-top: 12px;
}
.modal-login-aviso a {
  color: var(--primary);
  font-weight: 600;
}

/* === RESPONSIVE === */
@media (max-width: 768px) {
  .nav-links {
    display: none;
  }
  .mobile-toggle {
    display: block;
  }
  .nav-links.open {
    display: flex;
    flex-direction: column;
    position: absolute;
    top: 64px;
    left: 0;
    right: 0;
    background: white;
    padding: 20px 24px;
    border-bottom: 1px solid var(--border);
    gap: 16px;
  }
  .hero h1 {
    font-size: 2rem;
  }
  .hero-sub {
    font-size: 1rem;
  }
  .cards-grid {
    grid-template-columns: 1fr;
  }
  .section-title {
    font-size: 1.6rem;
  }
  .footer-inner {
    flex-direction: column;
    gap: 24px;
    text-align: center;
  }
  .footer-links {
    flex-wrap: wrap;
    justify-content: center;
  }
}

@media (max-width: 480px) {
  .hero h1 {
    font-size: 1.6rem;
  }
  .eventos-grid {
    grid-template-columns: 1fr;
  }
}
```

- [ ] **Step 2: Verificar estilos no navegador**

Abrir `index.html`. Expected: hero verde com tipografia branca, navbar fixa, cards em grid, FAQ accordion visual correto, footer escuro, modal overlay oculto.

---

### Task 4: Supabase Client Init + Fetch de Eventos

**Files:**
- Create: `js/supabase.js`
- Create: `js/events.js`

- [ ] **Step 1: Criar js/supabase.js**

```javascript
const SUPABASE_URL = 'https://olryhurbaxnkszwbnhwu.supabase.co';
const SUPABASE_ANON_KEY = 'PEGAR_DO_SUPABASE_DASHBOARD';

const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
```

Nota: O `SUPABASE_ANON_KEY` deve ser obtido do dashboard do Supabase (Settings > API > anon/public key). Usar `mcp__supabase__get_publishable_keys` para obter.

- [ ] **Step 2: Criar js/events.js**

```javascript
async function fetchEventos() {
  const { data, error } = await supabase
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
  if (!eventos.length) {
    grid.innerHTML = '<p class="loading-text">Nenhuma trilha programada no momento. Volte em breve!</p>';
    return;
  }

  grid.innerHTML = eventos.map(evento => {
    const dif = dificuldadeLabel(evento.dificuldade);
    return `
      <div class="evento-card" data-event-id="${evento.id}">
        <div class="evento-card-header">
          <h3>${evento.titulo}</h3>
          <p>📍 ${evento.local}</p>
        </div>
        <div class="evento-card-body">
          <div class="evento-meta">
            <span>📅 ${formatDate(evento.data_hora)}</span>
            <span>⏱️ ${evento.duracao}</span>
          </div>
          <div class="evento-card-footer">
            <span class="badge ${dif.class}">${dif.label}</span>
            <button class="btn-saiba-mais" onclick="openModal('${evento.id}')">Saiba Mais</button>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

async function loadEventos() {
  const eventos = await fetchEventos();
  renderEventos(eventos);
}
```

- [ ] **Step 3: Verificar eventos renderizando**

Abrir `index.html` no navegador. Expected: se o anon key estiver correto e a migration foi aplicada, os 3 eventos de teste aparecem como cards. Se der erro de CORS/auth, verificar o anon key.

---

### Task 5: Modal "Saiba Mais" + Lógica de Interação

**Files:**
- Create: `js/app.js`

- [ ] **Step 1: Criar js/app.js**

```javascript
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
  const evento = eventosCache.find(e => e.id === eventId);
  if (!evento) return;

  const dif = dificuldadeLabel(evento.dificuldade);
  const badge = document.getElementById('modalDificuldade');
  badge.textContent = dif.label;
  badge.className = `badge ${dif.class}`;

  document.getElementById('modalTitulo').textContent = evento.titulo;
  document.getElementById('modalLocal').textContent = evento.local;
  document.getElementById('modalData').textContent = formatDate(evento.data_hora);
  document.getElementById('modalDuracao').textContent = evento.duracao;
  document.getElementById('modalDescricao').textContent = evento.descricao;
  document.getElementById('modalInscritos').textContent = '0';

  // Fotos
  const gallery = document.getElementById('modalGallery');
  if (evento.fotos && evento.fotos.length > 0) {
    gallery.innerHTML = evento.fotos.map(url =>
      `<img src="${url}" alt="${evento.titulo}" style="width:100%;height:200px;object-fit:cover;">`
    ).join('');
  } else {
    gallery.innerHTML = '<div class="gallery-placeholder">📸 Fotos em breve</div>';
  }

  document.getElementById('modalOverlay').classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  document.getElementById('modalOverlay').classList.remove('active');
  document.body.style.overflow = '';
}

document.getElementById('modalClose').addEventListener('click', closeModal);
document.getElementById('modalOverlay').addEventListener('click', (e) => {
  if (e.target === document.getElementById('modalOverlay')) closeModal();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeModal();
});

// === FAQ ACCORDION ===
function setupFAQ() {
  document.querySelectorAll('.faq-question').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = btn.parentElement;
      const wasOpen = item.classList.contains('open');
      document.querySelectorAll('.faq-item').forEach(i => i.classList.remove('open'));
      if (!wasOpen) item.classList.add('open');
    });
  });
}

// === MOBILE MENU ===
function setupMobileMenu() {
  const toggle = document.getElementById('mobileToggle');
  const links = document.querySelector('.nav-links');
  toggle.addEventListener('click', () => {
    links.classList.toggle('open');
  });
  links.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => links.classList.remove('open'));
  });
}

// === NAVBAR SCROLL ===
function setupNavbarScroll() {
  const navbar = document.getElementById('navbar');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      navbar.style.boxShadow = 'var(--shadow)';
    } else {
      navbar.style.boxShadow = 'none';
    }
  });
}
```

- [ ] **Step 2: Testar interações no navegador**

Abrir `index.html`. Verificar:
- Click em "Saiba Mais" → abre modal com dados do evento correto
- Click no X, no overlay, ou ESC → fecha modal
- FAQ accordion abre/fecha corretamente
- Menu mobile aparece em tela < 768px
- Navbar ganha sombra ao scrollar

---

### Task 6: Deploy no Vercel

**Files:**
- Create: `vercel.json` (opcional)

- [ ] **Step 1: Fazer deploy inicial**

Via CLI ou usando o MCP Vercel:

```bash
cd trilhas && vercel --yes
```

Ou usar `mcp__vercel__deploy_to_vercel`.

- [ ] **Step 2: Verificar site no ar**

Acessar URL do Vercel. Expected: site completo renderizando, eventos aparecendo, modal funcionando, responsivo no mobile.

- [ ] **Step 3: Commit do código**

```bash
cd trilhas
git init
git add .
git commit -m "feat: fase 1 - site publico com eventos, modal e FAQ"
```

---

## Self-Review

**Spec coverage:**
- Hero: Task 2 ✓
- Como Funciona (3 cards): Task 2 ✓ (card 1: O Movimento, card 2: Gratuito + Guias, card 3: Caronas Compartilhadas)
- Calendário/Eventos: Tasks 2, 4 ✓
- Modal Saiba Mais: Tasks 2, 5 ✓
- CTA geral: Task 2 ✓
- FAQ: Tasks 2, 5 ✓
- Footer: Task 2 ✓
- Supabase (tr_events): Task 1 ✓
- Deploy Vercel: Task 6 ✓

**Placeholder scan:** O `SUPABASE_ANON_KEY` em Task 4 Step 1 precisa ser preenchido com o valor real do projeto. Deve ser obtido via `mcp__supabase__get_publishable_keys` durante a execução.

**Type consistency:** Nomes de funções e IDs do DOM estão consistentes entre Tasks 2, 4 e 5. `openModal()` é chamada no onclick do card e definida no app.js. `fetchEventos()` é definida em events.js e chamada em app.js. `eventosCache` é compartilhada corretamente.
