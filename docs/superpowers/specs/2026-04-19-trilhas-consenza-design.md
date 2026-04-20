# Trilhas Consenza — Design Spec

## Visão Geral

Sistema de organização de trilhas para o condomínio Consenza (Curitiba/PR). Site público com calendário de eventos, inscrição com questionário, sistema automático de caronas e painel administrativo. Gratuito, com guia incluso e caronas compartilhadas.

## Decisões Técnicas

| Decisão | Escolha |
|---------|---------|
| Frontend | HTML/CSS/JS puro (SPA por seções, hash routes) |
| Backend | Supabase (Auth, Database, Storage) |
| Hospedagem | Vercel (site estático) |
| Auth | Email + senha simples |
| Caronas | Semi-automático (roda ao inscrever), sem aceitar/recusar |
| WhatsApp | Link fixo de grupo único |

## Estrutura de Arquivos

```
trilhas/
├── index.html          # Site público (SPA por seções)
├── admin.html          # Painel admin
├── css/
│   └── style.css       # Estilos
├── js/
│   ├── supabase.js     # Init do Supabase Client
│   ├── app.js          # Lógica do site público
│   ├── auth.js         # Login/cadastro/perfil
│   ├── events.js       # Calendário e eventos
│   ├── inscription.js  # Questionário e inscrição
│   ├── carpool.js      # Lógica de caronas
│   └── admin.js        # Lógica do painel admin
└── assets/
    └── img/            # Fotos das trilhas
```

## Banco de Dados (Supabase)

### tr_users
| Campo | Tipo | Notas |
|-------|------|-------|
| id | uuid (FK auth.users) | Primary key |
| nome | text | |
| whatsapp | text | |
| emergencia_nome_1 | text | Obrigatório |
| emergencia_telefone_1 | text | Obrigatório |
| emergencia_nome_2 | text | Opcional |
| emergencia_telefone_2 | text | Opcional |
| nivel_experiencia | enum | 'nunca_fez', 'ja_fez', 'habitual' |
| morador | boolean | true = morador, false = convidado |
| bloco | text | Nullable |
| apartamento | text | Nullable |
| created_at | timestamptz | |

### tr_events
| Campo | Tipo | Notas |
|-------|------|-------|
| id | uuid | Primary key |
| titulo | text | |
| descricao | text | |
| local | text | Nome do local |
| local_endereco | text | Endereço completo |
| data_hora | timestamptz | Data e hora do encontro |
| duracao | text | Ex: "3h", "dia inteiro" |
| dificuldade | enum | 'facil', 'moderado', 'dificil' |
| fotos | text[] | Array de URLs (Supabase Storage) |
| vagas | integer | Nullable (null = sem limite) |
| status | enum | 'ativo', 'cancelado', 'realizado' |
| whatsapp_link | text | Link do grupo WhatsApp |
| created_at | timestamptz | |

### tr_inscricoes
| Campo | Tipo | Notas |
|-------|------|-------|
| id | uuid | Primary key |
| user_id | uuid (FK tr_users) | |
| event_id | uuid (FK tr_events) | |
| grupo_id | uuid (FK tr_grupos) | Nullable |
| carpool_tipo | enum | 'precisa', 'oferece', 'nao_precisa' |
| vagas_carro | integer | Nullable (só se oferece) |
| status | enum | 'ativa', 'cancelada' |
| created_at | timestamptz | |

### tr_grupos
| Campo | Tipo | Notas |
|-------|------|-------|
| id | uuid | Primary key |
| event_id | uuid (FK tr_events) | |
| nome_grupo | text | Identificador |

### tr_grupo_membros
| Campo | Tipo | Notas |
|-------|------|-------|
| id | uuid | Primary key |
| grupo_id | uuid (FK tr_grupos) | |
| inscricao_id | uuid (FK tr_inscricoes) | Ligação com quem adicionou |
| nome | text | |
| whatsapp | text | |
| nivel_experiencia | enum | 'nunca_fez', 'ja_fez', 'habitual' |

### tr_carpool_matches
| Campo | Tipo | Notas |
|-------|------|-------|
| id | uuid | Primary key |
| event_id | uuid (FK tr_events) | |
| motorista_user_id | uuid (FK tr_users) | |
| passageiro_user_id | uuid (FK tr_users) | |
| created_at | timestamptz | |

### tr_admins
| Campo | Tipo | Notas |
|-------|------|-------|
| id | uuid | Primary key |
| user_id | uuid (FK tr_users) | |

## Site Público (index.html)

### Seções (scroll vertical, navegação por âncoras)

1. **Hero** — Título "Trilhas Consenza", subtítulo curto, botões CTA "Ver Próximas Trilhas" e "Como Funciona"
2. **Como Funciona** — 3 cards horizontais:
   - **O Movimento** — "Um grupo de moradores do Consenza que se reúne para explorar trilhas e montanhas juntos. Organização comunitária, sem fins lucrativos."
   - **Gratuito + Guias** — "Todas as trilhas são gratuitas e contam com guias experientes para segurança e orientação."
   - **Caronas Compartilhadas** — "Dividimos transporte, combustível, pedágio e estacionamento. O sistema combina motoristas e passageiros automaticamente."
3. **Calendário/Eventos** — Cards de eventos futuros com: data, título, local, badge de dificuldade, botão "Saiba Mais", contador de inscritos
4. **Modal "Saiba Mais"** — Overlay com: galeria de fotos, descrição completa, dificuldade, horário, duração, resumo da trilha, contador de inscritos, botão "Inscrever-se"
5. **CTA geral** — Seção com botão que lista todos os eventos disponíveis para inscrição
6. **FAQ** — Accordion com perguntas frequentes
7. **Footer** — Contato, link WhatsApp, informações gerais

### Fluxo de Inscrição (questionário em etapas)

Formulário multi-step dentro de um modal:

**Passo 1 — Dados pessoais** (pré-preenchido se já logado):
- Nome
- Email (readonly, do cadastro)
- WhatsApp

**Passo 2 — Contato de emergência**:
- Emergência 1: nome + telefone (obrigatório)
- Emergência 2: nome + telefone (opcional)

**Passo 3 — Moradia**:
- Morador ou convidado (radio)
- Bloco (se morador)
- Apartamento (se morador)

**Passo 4 — Grupo**:
- Sozinho ou em grupo (radio)
- Se grupo: formulário dinâmico para adicionar membros (nome, whatsapp, experiência de cada)

**Passo 5 — Carona**:
- Pode oferecer carona / Precisa de carona / Não precisa e não oferece (radio)
- Se oferece: quantas vagas no carro? (number input)
- Aviso: "Ao se inscrever para carona, você concorda em ser alocado(a) automaticamente com outros participantes. O contato será compartilhado entre motorista e passageiro para organização do encontro."

**Passo 6 — Experiência**:
- Nunca fez trilha / Já fiz algumas / Sou habitual (radio)

**Confirmação** → Resumo de tudo → Confirmar → Link do grupo WhatsApp

### Área do Usuário Logado

- Menu com "Minhas Inscrições": lista de eventos inscritos com status
- Notificações de carona: "Sua carona foi definida! Motorista: [Nome] - [WhatsApp]"
- Se é motorista: "Você terá [N] passageiro(s): [Nome] - [WhatsApp]"

## Lógica de Caronas

### Gatilhos do matching

O matching roda automaticamente quando:
1. Um usuário se inscreve **precisando** de carona → verifica motoristas com vagas disponíveis no evento
2. Um usuário se inscreve **oferecendo** carona → verifica passageiros na fila do evento

### Algoritmo

```
function rodarMatching(eventId):
  passageiros = buscarInscricoes(eventId, carpool_tipo='precisa', sem_match)
  motoristas = buscarInscricoes(eventId, carpool_tipo='oferece', com_vagas)

  para cada passageiro em passageiros (ordem de inscrição):
    para cada motorista em motoristas:
      se motorista.vagas_disponiveis > 0:
        criarCarpoolMatch(eventId, motorista.user_id, passageiro.user_id)
        motorista.vagas_disponiveis -= 1
        break
```

### Regras

- Emparelhamento por ordem de inscrição (first come, first served)
- Sem aceitar/recusar — match direto
- Contato compartilhado entre ambas as partes automaticamente
- Se não houver motoristas disponíveis, passageiro fica na fila aguardando
- **Grupos:** o matching considera o tamanho total do grupo (pessoa + membros). Se um grupo de 3 precisa de carona, o motorista precisa ter pelo menos 3 vagas. Se o grupo oferece carona com 4 vagas e são 3 pessoas, sobram 1 vaga real.

## Painel Admin (admin.html)

### Aba 1 — Dashboard
- Cards com totais: inscritos por evento, motoristas vs passageiros pendentes, próximos eventos
- Lista de eventos ativos com contagem rápida

### Aba 2 — Eventos
- Lista de todos os eventos (ativo/cancelado/realizado)
- Botão "Novo Evento" → formulário: título, descrição, local, endereço, data/hora, duração, dificuldade, fotos (upload), vagas, link WhatsApp
- Editar e desativar eventos existentes

### Aba 3 — Inscritos
- Filtro por evento
- Tabela: nome, whatsapp, morador/convidado, bloco/apto, grupo (sim/não + qtd membros), carona (oferece/precisa/não precisa + vagas), experiência
- Botão "Exportar CSV"

### Aba 4 — Caronas
- Visualização: motoristas → passageiros alocados
- Matches feitos com nome e contato de ambos
- Passageiros ainda sem carona (fila de espera)
- Botão "Rodar matching manualmente"

### Aba 5 — Admins
- Lista de admins atuais
- Adicionar novo admin (buscar por email)
- Remover admin

## Fases de Implementação

### Fase 1 — Site Público + Eventos
- Hero, como funciona, FAQ, footer
- Listagem de eventos (cards)
- Modal "Saiba Mais" com detalhes
- Deploy no Vercel
- **Entregável:** Site no ar mostrando trilhas

### Fase 2 — Usuários + Inscrição
- Auth (email/senha)
- Cadastro e login
- Formulário de inscrição em etapas
- Perfil pré-preenchido
- Área "Minhas Inscrições"
- **Entregável:** Pessoas podem criar conta e se inscrever

### Fase 3 — Caronas + Admin
- Matching automático de caronas
- Notificações de carona no site
- Painel admin completo (dashboard, eventos, inscritos, caronas, admins)
- Exportar CSV
- **Entregável:** Sistema completo funcionando
