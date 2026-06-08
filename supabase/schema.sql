-- ============================================================
-- Travel Site — Supabase Schema
-- Paste into: Supabase Dashboard → SQL Editor → New query
-- Safe to re-run: tables use IF NOT EXISTS, policies are
-- dropped and recreated so duplicates never cause errors.
-- ============================================================


-- ── 1. TABLES ────────────────────────────────────────────────────

-- countries ──────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.countries (
  id          UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
  name        TEXT          NOT NULL,
  slug        TEXT          NOT NULL UNIQUE,        -- url-safe, e.g. "indonesia"
  code        TEXT,                                 -- ISO 3166-1 alpha-3, e.g. "IDN"
  created_at  TIMESTAMPTZ   NOT NULL DEFAULT now()
);

-- regions ────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.regions (
  id          UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
  country_id  UUID          NOT NULL REFERENCES public.countries(id) ON DELETE CASCADE,
  name        TEXT          NOT NULL,
  slug        TEXT          NOT NULL,               -- unique within a country
  created_at  TIMESTAMPTZ   NOT NULL DEFAULT now(),
  UNIQUE (country_id, slug)
);

-- attractions ────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.attractions (
  id          UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
  country_id  UUID          NOT NULL REFERENCES public.countries(id)  ON DELETE CASCADE,
  region_id   UUID                   REFERENCES public.regions(id)    ON DELETE SET NULL,
  name        TEXT          NOT NULL,
  slug        TEXT          NOT NULL UNIQUE,
  latitude    NUMERIC(10,6),
  longitude   NUMERIC(10,6),
  description TEXT,
  image_url   TEXT,
  created_at  TIMESTAMPTZ   NOT NULL DEFAULT now()
);

-- hotels ─────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.hotels (
  id             UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
  attraction_id  UUID          NOT NULL REFERENCES public.attractions(id) ON DELETE CASCADE,
  name           TEXT          NOT NULL,
  location       TEXT,                              -- area / neighbourhood
  price_range    TEXT,                              -- '$' | '$$' | '$$$'
  price_label    TEXT,                              -- human label, e.g. "$45–80/night"
  rating         NUMERIC(3,1)  CHECK (rating >= 1 AND rating <= 5),
  reason         TEXT,                              -- why recommended
  image_url      TEXT,
  booking_url    TEXT,
  created_at     TIMESTAMPTZ   NOT NULL DEFAULT now()
);

-- best_time_data ─────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.best_time_data (
  id             UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
  attraction_id  UUID          NOT NULL UNIQUE REFERENCES public.attractions(id) ON DELETE CASCADE,
  best_months    TEXT[]        NOT NULL DEFAULT '{}',   -- e.g. {"Apr","May","Jun"}
  weather_notes  TEXT,
  crowd_level    TEXT          CHECK (crowd_level IN ('Low', 'Moderate', 'High')),
  reason         TEXT,
  created_at     TIMESTAMPTZ   NOT NULL DEFAULT now()
);


-- ── 2. INDEXES ───────────────────────────────────────────────────
-- Foreign-key columns used in WHERE / JOIN clauses get indexes so
-- queries stay fast as the dataset grows.

CREATE INDEX IF NOT EXISTS idx_regions_country_id
  ON public.regions(country_id);

CREATE INDEX IF NOT EXISTS idx_attractions_country_id
  ON public.attractions(country_id);

CREATE INDEX IF NOT EXISTS idx_attractions_region_id
  ON public.attractions(region_id);

CREATE INDEX IF NOT EXISTS idx_attractions_slug
  ON public.attractions(slug);

CREATE INDEX IF NOT EXISTS idx_hotels_attraction_id
  ON public.hotels(attraction_id);

CREATE INDEX IF NOT EXISTS idx_best_time_attraction_id
  ON public.best_time_data(attraction_id);


-- ── 3. ROW LEVEL SECURITY ────────────────────────────────────────
-- Enable RLS on every table. Without policies no one can read or
-- write, so policies are added in the sections below.

ALTER TABLE public.countries      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.regions        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attractions    ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hotels         ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.best_time_data ENABLE ROW LEVEL SECURITY;


-- ── 4. POLICIES — Public read ────────────────────────────────────
-- Anyone (anon or authenticated) can SELECT all rows.
-- Drop first so the script is safe to re-run.

DROP POLICY IF EXISTS "public_read_countries"      ON public.countries;
DROP POLICY IF EXISTS "public_read_regions"        ON public.regions;
DROP POLICY IF EXISTS "public_read_attractions"    ON public.attractions;
DROP POLICY IF EXISTS "public_read_hotels"         ON public.hotels;
DROP POLICY IF EXISTS "public_read_best_time_data" ON public.best_time_data;

CREATE POLICY "public_read_countries"
  ON public.countries      FOR SELECT TO anon, authenticated USING (true);

CREATE POLICY "public_read_regions"
  ON public.regions        FOR SELECT TO anon, authenticated USING (true);

CREATE POLICY "public_read_attractions"
  ON public.attractions    FOR SELECT TO anon, authenticated USING (true);

CREATE POLICY "public_read_hotels"
  ON public.hotels         FOR SELECT TO anon, authenticated USING (true);

CREATE POLICY "public_read_best_time_data"
  ON public.best_time_data FOR SELECT TO anon, authenticated USING (true);


-- ── 5. POLICIES — Admin write ────────────────────────────────────
-- Only authenticated users with role = 'admin' in the profiles table
-- can INSERT, UPDATE, or DELETE content rows.
-- The Admin page in the app is protected by AdminRoute (frontend) +
-- this policy (database), so both layers must pass.

DROP POLICY IF EXISTS "dev_insert_countries"      ON public.countries;
DROP POLICY IF EXISTS "dev_insert_regions"        ON public.regions;
DROP POLICY IF EXISTS "dev_insert_attractions"    ON public.attractions;
DROP POLICY IF EXISTS "dev_insert_hotels"         ON public.hotels;
DROP POLICY IF EXISTS "dev_insert_best_time_data" ON public.best_time_data;

-- Also drop any old admin-write policies so the script is safe to re-run.
DROP POLICY IF EXISTS "admin_write_countries"      ON public.countries;
DROP POLICY IF EXISTS "admin_write_regions"        ON public.regions;
DROP POLICY IF EXISTS "admin_write_attractions"    ON public.attractions;
DROP POLICY IF EXISTS "admin_write_hotels"         ON public.hotels;
DROP POLICY IF EXISTS "admin_write_best_time_data" ON public.best_time_data;

-- Helper: returns true when the calling user has role = 'admin'
-- in the profiles table.  Used in WITH CHECK / USING clauses below.
-- (Defined inline so no separate function object is needed.)

CREATE POLICY "admin_write_countries"
  ON public.countries
  FOR ALL
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  )
  WITH CHECK (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "admin_write_regions"
  ON public.regions
  FOR ALL
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  )
  WITH CHECK (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "admin_write_attractions"
  ON public.attractions
  FOR ALL
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  )
  WITH CHECK (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "admin_write_hotels"
  ON public.hotels
  FOR ALL
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  )
  WITH CHECK (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "admin_write_best_time_data"
  ON public.best_time_data
  FOR ALL
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  )
  WITH CHECK (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

