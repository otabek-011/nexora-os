import { pool } from './pool';

export async function runMigrations() {
  const client = await pool.connect();
  try {
    console.log('[PostgreSQL] Running Nexora OS migrations...');
    await client.query('BEGIN');

    // 1. Users Table
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        google_sub TEXT UNIQUE NOT NULL,
        email TEXT UNIQUE NOT NULL,
        display_name TEXT NOT NULL,
        avatar_url TEXT,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_users_google_sub ON users(google_sub);
      CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
    `);

    // 2. Projects Table (with owner_id foreign key and deleted_at for trash)
    await client.query(`
      CREATE TABLE IF NOT EXISTS projects (
        id TEXT PRIMARY KEY,
        owner_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        name TEXT NOT NULL,
        type TEXT NOT NULL DEFAULT 'swiftui',
        configuration JSONB DEFAULT '{}',
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW(),
        deleted_at TIMESTAMPTZ
      );
      CREATE INDEX IF NOT EXISTS idx_projects_owner ON projects(owner_id);
      CREATE INDEX IF NOT EXISTS idx_projects_deleted ON projects(deleted_at);
    `);

    // 3. Project Files Table
    await client.query(`
      CREATE TABLE IF NOT EXISTS project_files (
        id TEXT PRIMARY KEY,
        project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
        parent_id TEXT,
        file_name TEXT NOT NULL,
        file_path TEXT NOT NULL,
        file_type TEXT NOT NULL DEFAULT 'file',
        content TEXT DEFAULT '',
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW(),
        CONSTRAINT uq_project_file_path UNIQUE (project_id, file_path)
      );
      CREATE INDEX IF NOT EXISTS idx_project_files_proj ON project_files(project_id);
      CREATE INDEX IF NOT EXISTS idx_project_files_path ON project_files(project_id, file_path);
    `);

    // 4. File Revisions Table (Version History)
    await client.query(`
      CREATE TABLE IF NOT EXISTS file_revisions (
        id TEXT PRIMARY KEY,
        file_id TEXT NOT NULL REFERENCES project_files(id) ON DELETE CASCADE,
        project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
        revision_number INTEGER NOT NULL,
        content TEXT NOT NULL,
        author_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        summary TEXT,
        created_at TIMESTAMPTZ DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_revisions_file ON file_revisions(file_id, revision_number DESC);
      CREATE INDEX IF NOT EXISTS idx_revisions_proj ON file_revisions(project_id);
    `);

    // 5. User Settings Table
    await client.query(`
      CREATE TABLE IF NOT EXISTS user_settings (
        user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
        theme TEXT DEFAULT 'dark',
        wallpaper TEXT DEFAULT 'nebula',
        editor_preferences JSONB DEFAULT '{}',
        os_preferences JSONB DEFAULT '{}',
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );
    `);

    // 6. Activity Logs Table
    await client.query(`
      CREATE TABLE IF NOT EXISTS activity_logs (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        project_id TEXT REFERENCES projects(id) ON DELETE CASCADE,
        action TEXT NOT NULL,
        metadata JSONB DEFAULT '{}',
        created_at TIMESTAMPTZ DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_activity_user ON activity_logs(user_id, created_at DESC);
      CREATE INDEX IF NOT EXISTS idx_activity_project ON activity_logs(project_id, created_at DESC);
    `);

    // 7. Workspace Sessions Table (active file, open tabs, editor state)
    await client.query(`
      CREATE TABLE IF NOT EXISTS workspace_sessions (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
        workspace_state JSONB NOT NULL DEFAULT '{}',
        updated_at TIMESTAMPTZ DEFAULT NOW(),
        CONSTRAINT uq_user_project_session UNIQUE (user_id, project_id)
      );
      CREATE INDEX IF NOT EXISTS idx_workspace_user_proj ON workspace_sessions(user_id, project_id);
    `);

    // 8. Build Jobs Table (Real Xcode / Swift Build Pipeline)
    await client.query(`
      CREATE TABLE IF NOT EXISTS build_jobs (
        id TEXT PRIMARY KEY,
        project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
        owner_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        status TEXT NOT NULL DEFAULT 'queued',
        exit_code INTEGER,
        started_at TIMESTAMPTZ DEFAULT NOW(),
        finished_at TIMESTAMPTZ,
        log TEXT DEFAULT '',
        error_message TEXT,
        target_scheme TEXT,
        destination TEXT,
        artifact_path TEXT,
        is_simulated BOOLEAN DEFAULT FALSE
      );
      CREATE INDEX IF NOT EXISTS idx_build_jobs_proj ON build_jobs(project_id, started_at DESC);
      CREATE INDEX IF NOT EXISTS idx_build_jobs_owner ON build_jobs(owner_id, started_at DESC);
      ALTER TABLE build_jobs ADD COLUMN IF NOT EXISTS run_url TEXT;
      ALTER TABLE build_jobs ADD COLUMN IF NOT EXISTS github_run_id BIGINT;
      ALTER TABLE build_jobs ADD COLUMN IF NOT EXISTS screenshot_url TEXT;
      ALTER TABLE build_jobs ADD COLUMN IF NOT EXISTS diagnostics JSONB DEFAULT '[]';
    `);

    await client.query('COMMIT');
    console.log('[PostgreSQL] Nexora OS tables and indexes verified successfully.');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('[PostgreSQL] Migration failed:', err);
    throw err;
  } finally {
    client.release();
  }
}
