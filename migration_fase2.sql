-- MIGRATION: Trilhas Consenza - Fase 2
-- Execute este script no SQL Editor do Dashboard do Supabase

-- 1. Novos Tipos ENUM
DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'nivel_experiencia') THEN
        CREATE TYPE nivel_experiencia AS ENUM ('nunca_fez', 'ja_fez', 'habitual');
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'carpool_tipo') THEN
        CREATE TYPE carpool_tipo AS ENUM ('precisa', 'oferece', 'nao_precisa');
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'inscricao_status') THEN
        CREATE TYPE inscricao_status AS ENUM ('ativa', 'cancelada');
    END IF;
END $$;

-- 2. Tabela de Usuários (Perfil)
CREATE TABLE IF NOT EXISTS tr_users (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  nome text NOT NULL,
  whatsapp text NOT NULL,
  emergencia_nome_1 text NOT NULL,
  emergencia_telefone_1 text NOT NULL,
  emergencia_nome_2 text,
  emergencia_telefone_2 text,
  nivel_experiencia nivel_experiencia NOT NULL DEFAULT 'nunca_fez',
  morador boolean NOT NULL DEFAULT true,
  bloco text,
  apartamento text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE tr_users ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Usuarios podem ver seu proprio perfil' AND tablename = 'tr_users') THEN
        CREATE POLICY "Usuarios podem ver seu proprio perfil"
          ON tr_users FOR SELECT
          USING (auth.uid() = id);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Usuarios podem atualizar seu proprio perfil' AND tablename = 'tr_users') THEN
        CREATE POLICY "Usuarios podem atualizar seu proprio perfil"
          ON tr_users FOR UPDATE
          USING (auth.uid() = id);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Usuarios podem inserir seu proprio perfil' AND tablename = 'tr_users') THEN
        CREATE POLICY "Usuarios podem inserir seu proprio perfil"
          ON tr_users FOR INSERT
          WITH CHECK (auth.uid() = id);
    END IF;
END $$;

-- 3. Tabela de Grupos
CREATE TABLE IF NOT EXISTS tr_grupos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES tr_events(id) ON DELETE CASCADE,
  nome_grupo text NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE tr_grupos ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Grupos sao visiveis para todos' AND tablename = 'tr_grupos') THEN
        CREATE POLICY "Grupos sao visiveis para todos"
          ON tr_grupos FOR SELECT
          USING (true);
    END IF;
END $$;

-- 4. Tabela de Inscrições
CREATE TABLE IF NOT EXISTS tr_inscricoes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES tr_users(id) ON DELETE CASCADE,
  event_id uuid NOT NULL REFERENCES tr_events(id) ON DELETE CASCADE,
  grupo_id uuid REFERENCES tr_grupos(id) ON DELETE SET NULL,
  carpool_tipo carpool_tipo NOT NULL DEFAULT 'nao_precisa',
  vagas_carro integer DEFAULT 0,
  status inscricao_status NOT NULL DEFAULT 'ativa',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE tr_inscricoes ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Usuarios podem ver suas proprias inscricoes' AND tablename = 'tr_inscricoes') THEN
        CREATE POLICY "Usuarios podem ver suas proprias inscricoes"
          ON tr_inscricoes FOR SELECT
          USING (auth.uid() = user_id);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Usuarios podem se inscrever' AND tablename = 'tr_inscricoes') THEN
        CREATE POLICY "Usuarios podem se inscrever"
          ON tr_inscricoes FOR INSERT
          WITH CHECK (auth.uid() = user_id);
    END IF;
END $$;

-- 5. Tabela de Membros de Grupo
CREATE TABLE IF NOT EXISTS tr_grupo_membros (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  grupo_id uuid NOT NULL REFERENCES tr_grupos(id) ON DELETE CASCADE,
  inscricao_id uuid NOT NULL REFERENCES tr_inscricoes(id) ON DELETE CASCADE,
  nome text NOT NULL,
  whatsapp text NOT NULL,
  nivel_experiencia nivel_experiencia NOT NULL DEFAULT 'nunca_fez',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE tr_grupo_membros ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Membros sao visiveis para os donos da inscricao' AND tablename = 'tr_grupo_membros') THEN
        CREATE POLICY "Membros sao visiveis para os donos da inscricao"
          ON tr_grupo_membros FOR SELECT
          USING (EXISTS (
            SELECT 1 FROM tr_inscricoes
            WHERE tr_inscricoes.id = tr_grupo_membros.inscricao_id
            AND tr_inscricoes.user_id = auth.uid()
          ));
    END IF;
END $$;
