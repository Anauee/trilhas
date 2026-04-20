-- MIGRATION: Trilhas Consenza - Fase 1 (Idempotent)
-- Execute este script no SQL Editor do Dashboard do Supabase (https://supabase.com/dashboard/project/olryhurbaxnkszwbnhwu/sql)

-- 1. Tipos ENUM (com checagem de existência)
DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'dificuldade') THEN
        CREATE TYPE dificuldade AS ENUM ('facil', 'moderado', 'dificil');
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'evento_status') THEN
        CREATE TYPE evento_status AS ENUM ('ativo', 'cancelado', 'realizado');
    END IF;
END $$;

-- 2. Tabela de Eventos
CREATE TABLE IF NOT EXISTS tr_events (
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

-- 3. Segurança (RLS) para Eventos
ALTER TABLE tr_events ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Eventos publicos visiveis para todos' AND tablename = 'tr_events') THEN
        CREATE POLICY "Eventos publicos visiveis para todos"
          ON tr_events FOR SELECT
          USING (status = 'ativo');
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Admins podem gerenciar eventos' AND tablename = 'tr_events') THEN
        CREATE POLICY "Admins podem gerenciar eventos"
          ON tr_events FOR ALL
          USING (true);
    END IF;
END $$;

-- 4. Tabela de Admins
CREATE TABLE IF NOT EXISTS tr_admins (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now()
);

-- 5. Segurança (RLS) para Admins
ALTER TABLE tr_admins ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Admins podem ver admins' AND tablename = 'tr_admins') THEN
        CREATE POLICY "Admins podem ver admins"
          ON tr_admins FOR SELECT
          USING (true);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Admins podem gerenciar admins' AND tablename = 'tr_admins') THEN
        CREATE POLICY "Admins podem gerenciar admins"
          ON tr_admins FOR ALL
          USING (true);
    END IF;
END $$;

-- 6. Eventos de Teste (Somente se a tabela estiver vazia)
INSERT INTO tr_events (titulo, descricao, local, local_endereco, data_hora, duracao, dificuldade, status)
SELECT 'Trilha do Mangue', 'Uma caminhada suave pela trilha do mangue com vista para a serra. Ideal para iniciantes. Levaremos água e lanche para o grupo.', 'Trilha do Mangue - São José dos Pinhais', 'Estrada do Mangue, km 8 - São José dos Pinhais, PR', '2026-05-10 08:00:00-03:00', '3h', 'facil', 'ativo'
WHERE NOT EXISTS (SELECT 1 FROM tr_events WHERE titulo = 'Trilha do Mangue');

INSERT INTO tr_events (titulo, descricao, local, local_endereco, data_hora, duracao, dificuldade, status)
SELECT 'Pico do Paraná', 'Trilha de dificuldade moderada até o ponto mais alto do Paraná. Experiência incrível com vista panorâmica de 360 graus. Recomendado para quem já fez pelo menos 2 trilhas.', 'Pico do Paraná - Campina Grande do Sul', 'Estrada da Graciosa, acesso pela PR-410 - Campina Grande do Sul, PR', '2026-05-24 07:00:00-03:00', '5h', 'moderado', 'ativo'
WHERE NOT EXISTS (SELECT 1 FROM tr_events WHERE titulo = 'Pico do Paraná');

INSERT INTO tr_events (titulo, descricao, local, local_endereco, data_hora, duracao, dificuldade, status)
SELECT 'Morro do Anhangava', 'Uma das trilhas mais famosas do Paraná. Caminhada por mata atlântica preservada com chegada ao topo do morro. Exige preparo físico moderado.', 'Morro do Anhangava - Quatro Barras', 'Estrada do Anhangava, s/n - Quatro Barras, PR', '2026-06-07 06:30:00-03:00', 'dia inteiro', 'dificil', 'ativo'
WHERE NOT EXISTS (SELECT 1 FROM tr_events WHERE titulo = 'Morro do Anhangava');
