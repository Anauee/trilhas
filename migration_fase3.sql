-- MIGRATION: Trilhas Consenza - Fase 3 (Segurança Admin)
-- Execute este script no SQL Editor do Dashboard do Supabase

-- 1. Refinar Políticas para tr_events
DROP POLICY IF EXISTS "Admins podem gerenciar eventos" ON tr_events;

CREATE POLICY "Admins podem gerenciar eventos"
  ON tr_events FOR ALL
  USING (EXISTS (
    SELECT 1 FROM tr_admins WHERE user_id = auth.uid()
  ));

-- 2. Refinar Políticas para tr_inscricoes (Admins podem ver tudo)
DROP POLICY IF EXISTS "Admins podem ver todas as inscricoes" ON tr_inscricoes;

CREATE POLICY "Admins podem ver todas as inscricoes"
  ON tr_inscricoes FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM tr_admins WHERE user_id = auth.uid()
  ));

-- 3. Refinar Políticas para tr_users (Admins podem ver perfis)
DROP POLICY IF EXISTS "Admins podem ver perfis" ON tr_users;

CREATE POLICY "Admins podem ver perfis"
  ON tr_users FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM tr_admins WHERE user_id = auth.uid()
  ));

-- 4. Como adicionar o primeiro Admin:
-- Substitua 'SEU_USER_ID' pelo UUID do seu usuário (encontrado em Authentication > Users)
-- INSERT INTO tr_admins (user_id) VALUES ('SEU_USER_ID');
