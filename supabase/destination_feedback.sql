-- Apply with the same database owner used for the other Travel Site schema files.
BEGIN;

-- Stable slugs also identify destinations supplied by the bundled country dataset.
CREATE TABLE IF NOT EXISTS public.destination_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  country_slug text NOT NULL CHECK (country_slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' AND length(country_slug) <= 100),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  rating smallint NOT NULL CHECK (rating BETWEEN 1 AND 5),
  body text NOT NULL DEFAULT '' CHECK (length(body) <= 2000),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, country_slug)
);

CREATE INDEX IF NOT EXISTS destination_reviews_country_recent
  ON public.destination_reviews (country_slug, created_at DESC, id DESC);

CREATE TABLE IF NOT EXISTS public.destination_notes (
  country_slug text NOT NULL CHECK (country_slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' AND length(country_slug) <= 100),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  body text NOT NULL CHECK (length(trim(body)) > 0 AND length(body) <= 4000),
  PRIMARY KEY (user_id, country_slug)
);

ALTER TABLE public.destination_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.destination_notes ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS manage_own_review ON public.destination_reviews;
CREATE POLICY manage_own_review ON public.destination_reviews FOR ALL TO authenticated
  USING (user_id = (SELECT auth.uid())) WITH CHECK (user_id = (SELECT auth.uid()));
DROP POLICY IF EXISTS manage_own_note ON public.destination_notes;
CREATE POLICY manage_own_note ON public.destination_notes FOR ALL TO authenticated
  USING (user_id = (SELECT auth.uid())) WITH CHECK (user_id = (SELECT auth.uid()));

REVOKE ALL ON public.destination_reviews, public.destination_notes FROM PUBLIC, anon, authenticated;
GRANT SELECT, DELETE ON public.destination_reviews, public.destination_notes TO authenticated;
GRANT INSERT (user_id, country_slug, rating, body), UPDATE (user_id, country_slug, rating, body)
  ON public.destination_reviews TO authenticated;
GRANT INSERT (user_id, country_slug, body), UPDATE (user_id, country_slug, body)
  ON public.destination_notes TO authenticated;

-- This owner-executed view deliberately publishes only the review fields below.
-- Private notes and account identifiers must never be included in this projection.
CREATE OR REPLACE VIEW public.public_destination_reviews WITH (security_barrier = true) AS
  SELECT id, country_slug, rating, body, created_at FROM public.destination_reviews;
REVOKE ALL ON public.public_destination_reviews FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.public_destination_reviews TO anon, authenticated;

COMMIT;
