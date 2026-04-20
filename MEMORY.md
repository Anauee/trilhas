# Memória do Projeto: Trilhas Consenza

Este arquivo serve para orientar o agente Antigravity sobre o estado atual do projeto e os próximos passos após o reinício.

## 🎯 Objetivo Atual
Concluir a **Fase 1** do projeto: Site Público + Listagem de Eventos.

## 🛠️ Configuração Técnica
- **Supabase Project Ref:** `olryhurbaxnkszwbnhwu`
- **MCP Status:** O arquivo `~/.gemini/antigravity/mcp_config.json` foi atualizado para apontar para este projeto. **Necessário reiniciar para validar.**
- **Agent Skills:** Habilidades do Supabase instaladas em `.agents/skills/supabase`.

## 📈 Progresso Atual
- [x] **Design & UI**: `index.html` e `css/style.css` estão prontos e refinados (estão mais avançados que o plano inicial).
- [ ] **Banco de Dados**: As tabelas `tr_events` e `tr_admins` precisam ser criadas (Migration da Task 1 do plano).
- [ ] **Lógica JS**: A pasta `js/` está vazia. Precisa criar:
    - `js/supabase.js`: Inicialização do cliente.
    - `js/events.js`: Fetch e renderização dos cards.
    - `js/app.js`: Interações do modal, FAQ e navbar.

## 🚀 Próximos Passos Imediatos (Pós-Reinício)
1. **Validar MCP**: Rodar `list_tables` para confirmar que estamos no projeto `olryhurbaxnkszwbnhwu`.
2. **Criar Tabelas**: Executar a migration SQL localizada na Task 1 do arquivo `docs/superpowers/plans/2026-04-19-fase1-site-publico.md`.
3. **Gerar Anon Key**: Usar `mcp_supabase_get_publishable_keys` para obter a chave para o `js/supabase.js`.
4. **Implementar JS**: Seguir as Tasks 4 e 5 do Plano de Implementação da Fase 1.

## 📂 Arquivos de Referência
- **Design Spec**: `docs/superpowers/specs/2026-04-19-trilhas-consenza-design.md`
- **Plano de Execução**: `docs/superpowers/plans/2026-04-19-fase1-site-publico.md`
