-- ============================================================
-- saved_trips table setup
-- Paste into: Supabase Dashboard → SQL Editor → New query
-- Safe to re-run: uses IF NOT EXISTS and DROP POLICY IF EXISTS.
-- ============================================================
--
-- Columns used by the frontend (savedTripsService.js):
--
--   INSERT  : user_id, destination, destination_slug, trip_title,
--             trip_days, budget_amount, budget_currency,
--             travel_style, interests, trip_data
--
--   SELECT  : id, destination, destination_slug, trip_title,
--             trip_days, budget_amount, budget_currency,
--             travel_style, interests, created_at
--             (full row via * for single-trip fetch)
--
-- ── 1. TABLE ─────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.saved_trips (
  id               uuid          PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id          uuid          NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  destination      text          NOT NULL,
  destination_slug text,
  trip_title       text,
  trip_days        int,
  budget_amount    numeric,
  budget_currency  text,
  travel_style     text,
  interests        text[],
  trip_data        jsonb         NOT NULL,
  created_at       timestamptz   NOT NULL DEFAULT now(),
  updated_at       timestamptz   NOT NULL DEFAULT now()
);

-- ── 2. INDEX ──────────────────────────────────────────────────

CREATE INDEX IF NOT EXISTS idx_saved_trips_user_id
  ON public.saved_trips(user_id);

-- ── 3. ROW LEVEL SECURITY ─────────────────────────────────────

ALTER TABLE public.saved_trips ENABLE ROW LEVEL SECURITY;

-- ── 4. POLICIES ───────────────────────────────────────────────
-- Drop first so the script is safe to re-run.

DROP POLICY IF EXISTS "saved_trips: select own" ON public.saved_trips;
DROP POLICY IF EXISTS "saved_trips: insert own" ON public.saved_trips;
DROP POLICY IF EXISTS "saved_trips: update own" ON public.saved_trips;
DROP POLICY IF EXISTS "saved_trips: delete own" ON public.saved_trips;

-- Also drop the old single-policy name if it exists from previous setup
DROP POLICY IF EXISTS "Users manage own saved trips" ON public.saved_trips;

CREATE POLICY "saved_trips: select own"
  ON public.saved_trips
  FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "saved_trips: insert own"
  ON public.saved_trips
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "saved_trips: update own"
  ON public.saved_trips
  FOR UPDATE
  USING  (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "saved_trips: delete own"
  ON public.saved_trips
  FOR DELETE
  USING (auth.uid() = user_id);
