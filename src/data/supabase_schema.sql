-- ==========================================================================
-- CODESOFT SERUMS — ESQUEMA COMPLETO DE SUPABASE (v3)
-- Ejecútalo entero en Supabase > SQL Editor > New query > Run.
-- Es idempotente: puedes volver a correrlo sobre una base ya creada.
-- ==========================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- --------------------------------------------------------------------------
-- 0. Función auxiliar: ¿el usuario actual es administrador?
--    El rol se guarda en app_metadata (solo editable desde el servidor).
-- --------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql STABLE
SET search_path = ''
AS $$
  SELECT coalesce((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin', false);
$$;


-- --------------------------------------------------------------------------
-- 1. PREGUNTAS GENERADAS POR IA: preguntas_ia
-- --------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.preguntas_ia (
    id                TEXT PRIMARY KEY,
    question          TEXT NOT NULL,
    option_a          TEXT NOT NULL DEFAULT '',
    option_b          TEXT NOT NULL DEFAULT '',
    option_c          TEXT NOT NULL DEFAULT '',
    option_d          TEXT NOT NULL DEFAULT '',
    correct_answer    VARCHAR(5) NOT NULL,
    category          VARCHAR(50) DEFAULT 'salud_publica',
    difficulty        VARCHAR(50) DEFAULT 'standard',
    year              TEXT DEFAULT 'Generado con IA',
    why_this_question TEXT,
    explanation       TEXT,
    pearl             TEXT,
    "references"      TEXT,
    career            VARCHAR(50) DEFAULT 'medicina',
    created_by        UUID DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at        TIMESTAMPTZ DEFAULT NOW()
);

-- Migración desde versiones anteriores
ALTER TABLE public.preguntas_ia ADD COLUMN IF NOT EXISTS option_a TEXT;
ALTER TABLE public.preguntas_ia ADD COLUMN IF NOT EXISTS option_b TEXT;
ALTER TABLE public.preguntas_ia ADD COLUMN IF NOT EXISTS option_c TEXT;
ALTER TABLE public.preguntas_ia ADD COLUMN IF NOT EXISTS option_d TEXT;
ALTER TABLE public.preguntas_ia ADD COLUMN IF NOT EXISTS difficulty VARCHAR(50) DEFAULT 'standard';
ALTER TABLE public.preguntas_ia ADD COLUMN IF NOT EXISTS career VARCHAR(50) DEFAULT 'medicina';
ALTER TABLE public.preguntas_ia ADD COLUMN IF NOT EXISTS created_by UUID DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE SET NULL;
ALTER TABLE public.preguntas_ia ALTER COLUMN created_by SET DEFAULT auth.uid();
ALTER TABLE public.preguntas_ia DROP COLUMN IF EXISTS options;
ALTER TABLE public.preguntas_ia DROP COLUMN IF EXISTS full_json;

-- La respuesta correcta debe ser A-E (NOT VALID: no bloquea filas antiguas)
DO $$ BEGIN
  ALTER TABLE public.preguntas_ia
    ADD CONSTRAINT preguntas_ia_correct_answer_chk
    CHECK (upper(correct_answer) IN ('A','B','C','D','E')) NOT VALID;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE INDEX IF NOT EXISTS idx_preguntas_ia_category   ON public.preguntas_ia(category);
CREATE INDEX IF NOT EXISTS idx_preguntas_ia_career     ON public.preguntas_ia(career);
CREATE INDEX IF NOT EXISTS idx_preguntas_ia_created_at ON public.preguntas_ia(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_preguntas_ia_created_by ON public.preguntas_ia(created_by);

ALTER TABLE public.preguntas_ia ENABLE ROW LEVEL SECURITY;

-- Políticas antiguas (algunas permitían escribir sin iniciar sesión)
DROP POLICY IF EXISTS "Permitir insercion con clave anon"            ON public.preguntas_ia;
DROP POLICY IF EXISTS "Permitir actualizacion con clave anon"        ON public.preguntas_ia;
DROP POLICY IF EXISTS "Permitir lectura publica de preguntas"        ON public.preguntas_ia;
DROP POLICY IF EXISTS "Usuarios autenticados leen preguntas"         ON public.preguntas_ia;
DROP POLICY IF EXISTS "Usuarios autenticados insertan sus preguntas" ON public.preguntas_ia;
DROP POLICY IF EXISTS "Usuarios actualizan solo sus preguntas"       ON public.preguntas_ia;
DROP POLICY IF EXISTS "preguntas_ia_select" ON public.preguntas_ia;
DROP POLICY IF EXISTS "preguntas_ia_insert" ON public.preguntas_ia;
DROP POLICY IF EXISTS "preguntas_ia_update" ON public.preguntas_ia;
DROP POLICY IF EXISTS "preguntas_ia_delete" ON public.preguntas_ia;

CREATE POLICY "preguntas_ia_select" ON public.preguntas_ia
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "preguntas_ia_insert" ON public.preguntas_ia
  FOR INSERT TO authenticated WITH CHECK (created_by = (SELECT auth.uid()));
CREATE POLICY "preguntas_ia_update" ON public.preguntas_ia
  FOR UPDATE TO authenticated
  USING (created_by = (SELECT auth.uid()) OR (SELECT public.is_admin()))
  WITH CHECK (created_by = (SELECT auth.uid()) OR (SELECT public.is_admin()));
CREATE POLICY "preguntas_ia_delete" ON public.preguntas_ia
  FOR DELETE TO authenticated
  USING (created_by = (SELECT auth.uid()) OR (SELECT public.is_admin()));


-- --------------------------------------------------------------------------
-- 2. RESPUESTAS DEL USUARIO: user_responses
-- --------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.user_responses (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
    question_id     TEXT NOT NULL,
    selected_option VARCHAR(5) NOT NULL,
    is_correct      BOOLEAN NOT NULL,
    category        VARCHAR(50) DEFAULT 'salud_publica',
    exam_year       VARCHAR(50) DEFAULT '2026-II',
    answered_at     TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE (user_id, question_id)
);
ALTER TABLE public.user_responses ALTER COLUMN user_id SET DEFAULT auth.uid();

ALTER TABLE public.user_responses ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Los usuarios solo leen sus propias respuestas"       ON public.user_responses;
DROP POLICY IF EXISTS "Los usuarios solo insertan sus propias respuestas"   ON public.user_responses;
DROP POLICY IF EXISTS "Los usuarios solo actualizan sus propias respuestas" ON public.user_responses;
DROP POLICY IF EXISTS "user_responses_own" ON public.user_responses;
CREATE POLICY "user_responses_own" ON public.user_responses
  FOR ALL TO authenticated
  USING (user_id = (SELECT auth.uid()))
  WITH CHECK (user_id = (SELECT auth.uid()));


-- --------------------------------------------------------------------------
-- 3. BANCO DE FALLOS: user_mistakes
--    (antes no tenía política UPDATE y el upsert de un fallo repetido fallaba)
-- --------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.user_mistakes (
    id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id        UUID NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
    question_id    TEXT NOT NULL,
    question_data  JSONB,
    user_answer    VARCHAR(5),
    correct_answer VARCHAR(5),
    category       VARCHAR(50),
    notes          TEXT,
    created_at     TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE (user_id, question_id)
);
ALTER TABLE public.user_mistakes ALTER COLUMN user_id SET DEFAULT auth.uid();
CREATE INDEX IF NOT EXISTS idx_user_mistakes_user_created ON public.user_mistakes(user_id, created_at DESC);

ALTER TABLE public.user_mistakes ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Los usuarios solo leen sus propios fallos"     ON public.user_mistakes;
DROP POLICY IF EXISTS "Los usuarios solo insertan sus propios fallos" ON public.user_mistakes;
DROP POLICY IF EXISTS "Los usuarios solo eliminan sus propios fallos" ON public.user_mistakes;
DROP POLICY IF EXISTS "user_mistakes_own" ON public.user_mistakes;
CREATE POLICY "user_mistakes_own" ON public.user_mistakes
  FOR ALL TO authenticated
  USING (user_id = (SELECT auth.uid()))
  WITH CHECK (user_id = (SELECT auth.uid()));


-- --------------------------------------------------------------------------
-- 4. PREGUNTAS GUARDADAS / FAVORITAS: user_saved_questions
--    (mismo problema de UPDATE en el upsert, corregido)
-- --------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.user_saved_questions (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id       UUID NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
    question_id   TEXT NOT NULL,
    question_data JSONB,
    created_at    TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE (user_id, question_id)
);
ALTER TABLE public.user_saved_questions ALTER COLUMN user_id SET DEFAULT auth.uid();

ALTER TABLE public.user_saved_questions ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Los usuarios solo leen sus preguntas guardadas"     ON public.user_saved_questions;
DROP POLICY IF EXISTS "Los usuarios solo insertan sus preguntas guardadas" ON public.user_saved_questions;
DROP POLICY IF EXISTS "Los usuarios solo eliminan sus preguntas guardadas" ON public.user_saved_questions;
DROP POLICY IF EXISTS "user_saved_questions_own" ON public.user_saved_questions;
CREATE POLICY "user_saved_questions_own" ON public.user_saved_questions
  FOR ALL TO authenticated
  USING (user_id = (SELECT auth.uid()))
  WITH CHECK (user_id = (SELECT auth.uid()));


-- --------------------------------------------------------------------------
-- 5. HISTORIAL DE SIMULACROS: user_exam_history
-- --------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.user_exam_history (
    id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id            UUID NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
    exam_year          VARCHAR(50) NOT NULL,
    score              NUMERIC(5,2) NOT NULL,
    correct_count      INT NOT NULL,
    total_questions    INT NOT NULL,
    time_spent_seconds INT DEFAULT 0,
    completed_at       TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE public.user_exam_history ALTER COLUMN user_id SET DEFAULT auth.uid();
CREATE INDEX IF NOT EXISTS idx_user_exam_history_user_completed ON public.user_exam_history(user_id, completed_at DESC);

DO $$ BEGIN
  ALTER TABLE public.user_exam_history
    ADD CONSTRAINT user_exam_history_counts_chk
    CHECK (total_questions > 0 AND correct_count BETWEEN 0 AND total_questions) NOT VALID;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

ALTER TABLE public.user_exam_history ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Los usuarios solo leen su propio historial"        ON public.user_exam_history;
DROP POLICY IF EXISTS "Los usuarios solo insertan en su propio historial" ON public.user_exam_history;
DROP POLICY IF EXISTS "user_exam_history_select" ON public.user_exam_history;
DROP POLICY IF EXISTS "user_exam_history_insert" ON public.user_exam_history;
DROP POLICY IF EXISTS "user_exam_history_delete" ON public.user_exam_history;
CREATE POLICY "user_exam_history_select" ON public.user_exam_history
  FOR SELECT TO authenticated USING (user_id = (SELECT auth.uid()));
CREATE POLICY "user_exam_history_insert" ON public.user_exam_history
  FOR INSERT TO authenticated WITH CHECK (user_id = (SELECT auth.uid()));
CREATE POLICY "user_exam_history_delete" ON public.user_exam_history
  FOR DELETE TO authenticated USING (user_id = (SELECT auth.uid()));


-- --------------------------------------------------------------------------
-- 6. PERMISOS: el rol anónimo no toca ninguna tabla; solo usuarios con sesión
-- --------------------------------------------------------------------------
REVOKE ALL ON public.preguntas_ia, public.user_responses, public.user_mistakes,
              public.user_saved_questions, public.user_exam_history FROM anon;
GRANT SELECT, INSERT, UPDATE, DELETE
   ON public.preguntas_ia, public.user_responses, public.user_mistakes,
      public.user_saved_questions, public.user_exam_history TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;


-- --------------------------------------------------------------------------
-- 7. ADMINISTRADORES
-- Este script no crea usuarios con contraseña. Para dar rol admin a una
-- cuenta ya registrada (y luego cerrar y abrir sesión en la app):
--
--   UPDATE auth.users
--      SET raw_app_meta_data = raw_app_meta_data || '{"role":"admin"}'
--    WHERE email = 'tu-correo@ejemplo.com';
-- --------------------------------------------------------------------------


-- --------------------------------------------------------------------------
-- 8. VERIFICACIÓN (debe listar 5 tablas, todas con rls_activo = true)
-- --------------------------------------------------------------------------
SELECT c.relname AS tabla, c.relrowsecurity AS rls_activo,
       (SELECT count(*) FROM pg_policies p WHERE p.schemaname = 'public' AND p.tablename = c.relname) AS politicas
  FROM pg_class c
  JOIN pg_namespace n ON n.oid = c.relnamespace
 WHERE n.nspname = 'public'
   AND c.relname IN ('preguntas_ia','user_responses','user_mistakes','user_saved_questions','user_exam_history')
 ORDER BY 1;
