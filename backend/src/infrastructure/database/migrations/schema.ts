export const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL,
  zone TEXT NOT NULL,
  avatar_initials TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS registered_accounts (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  google_subject TEXT NOT NULL UNIQUE,
  phone TEXT,
  identity_fingerprint TEXT,
  photo TEXT
);

CREATE TABLE IF NOT EXISTS demo_boosts (
  provider_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  expires_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS provider_profiles (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  display_name TEXT NOT NULL,
  headline TEXT NOT NULL,
  bio TEXT NOT NULL,
  zone TEXT NOT NULL,
  categories_json TEXT NOT NULL,
  badge_label TEXT,
  response_time_minutes INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS service_requests (
  id TEXT PRIMARY KEY,
  client_id TEXT NOT NULL REFERENCES users(id),
  client_name TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT NOT NULL,
  zone TEXT NOT NULL,
  is_remote INTEGER NOT NULL,
  exact_address TEXT,
  preferred_schedule TEXT NOT NULL,
  budget_bs REAL,
  photo_urls_json TEXT NOT NULL,
  status TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS request_tasks (
  id TEXT PRIMARY KEY,
  request_id TEXT NOT NULL REFERENCES service_requests(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  status TEXT NOT NULL,
  assigned_quote_id TEXT
);

CREATE TABLE IF NOT EXISTS quotes (
  id TEXT PRIMARY KEY,
  request_id TEXT NOT NULL REFERENCES service_requests(id) ON DELETE CASCADE,
  provider_id TEXT NOT NULL REFERENCES users(id),
  task_ids_json TEXT NOT NULL,
  scope TEXT NOT NULL,
  total_bs REAL NOT NULL,
  price_type TEXT NOT NULL,
  availability_text TEXT NOT NULL,
  included_summary TEXT NOT NULL,
  included_tags_json TEXT NOT NULL,
  breakdown_json TEXT,
  deliverable_note TEXT,
  status TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS job_assignments (
  id TEXT PRIMARY KEY,
  request_id TEXT NOT NULL REFERENCES service_requests(id),
  quote_id TEXT NOT NULL REFERENCES quotes(id),
  provider_id TEXT NOT NULL REFERENCES users(id),
  client_id TEXT NOT NULL REFERENCES users(id),
  task_ids_json TEXT NOT NULL,
  total_bs REAL NOT NULL,
  status TEXT NOT NULL,
  created_at TEXT NOT NULL,
  completed_at TEXT
);

CREATE TABLE IF NOT EXISTS reviews (
  id TEXT PRIMARY KEY,
  assignment_id TEXT NOT NULL UNIQUE,
  request_id TEXT NOT NULL,
  provider_id TEXT NOT NULL REFERENCES users(id),
  client_id TEXT NOT NULL REFERENCES users(id),
  client_name TEXT NOT NULL,
  category TEXT NOT NULL,
  rating INTEGER NOT NULL,
  comment TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS pilot_metric_events (
  id TEXT PRIMARY KEY,
  event_type TEXT NOT NULL,
  request_id TEXT NOT NULL,
  elapsed_minutes INTEGER,
  created_at TEXT NOT NULL
);
`;
