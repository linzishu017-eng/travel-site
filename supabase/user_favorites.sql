-- ============================================================
-- user_favorites table setup
-- Paste into: Supabase Dashboard → SQL Editor → New query
-- Safe to re-run: uses IF NOT EXISTS and DROP POLICY IF EXISTS.
-- ============================================================
--
-- Columns used by the frontend (favoritesService.js):
--
--   INSERT  : user_id, item_type, item_id, item_name, item_image
--   SELECT  : * (all columns), filtered by user_id, ordered by created_at
--   DELETE  : filtered by user_id + item_type + item_id
--
-- item_type values: 'countries' | 'attractions' | 'hotels'
-- item_image: null for countries/attractions; JSON string for hotels
--             (stores { attractionSlug, attractionName } metadata)
--
-- ── 1. TABLE ─────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.user_favorites (
  id          uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     uuid        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  item_type   text        NOT NULL CHECK (item_type IN ('countries', 'attractions', 'hotels')),
  item_id     text        NOT NULL,
  item_name   text        NOT NULL,
  item_image  text,
  created_at  timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, item_type, item_id)
);

-- ── 2. INDEX ──────────────────────────────────────────────────

CREATE INDEX IF NOT EXISTS idx_user_favorites_user_id
  ON public.user_favorites(user_id);

-- ── 3. ROW LEVEL SECURITY ─────────────────────────────────────

ALTER TABLE public.user_favorites ENABLE ROW LEVEL SECURITY;

-- ── 4. POLICIES ───────────────────────────────────────────────
-- Drop first so the script is safe to re-run.

DROP POLICY IF EXISTS "favorites: select own" ON public.user_favorites;
DROP POLICY IF EXISTS "favorites: insert own" ON public.user_favorites;
DROP POLICY IF EXISTS "favorites: delete own" ON public.user_favorites;

CREATE POLICY "favorites: select own"
  ON public.user_favorites
  FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "favorites: insert own"
  ON public.user_favorites
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "favorites: delete own"
  ON public.user_favorites
  FOR DELETE
  USING (auth.uid() = user_id);
