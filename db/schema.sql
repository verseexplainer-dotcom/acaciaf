-- Core schema for DianiConnect (minimal MVP)

CREATE TABLE IF NOT EXISTS providers (
  id BIGSERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  location TEXT NOT NULL,
  phone TEXT,
  email TEXT,
  bio TEXT,
  price_min NUMERIC(10,2),
  price_max NUMERIC(10,2),
  rating NUMERIC(2,1),
  review_count INTEGER DEFAULT 0,
  profile_photo_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS providers_category_idx ON providers (category);
CREATE INDEX IF NOT EXISTS providers_location_idx ON providers (location);
