-- =============================================================================
-- Migration: 00001_workspaces.sql
-- Purpose:   Multi-tenant workspace foundation
-- Tables:    workspaces, workspace_members
-- Notes:     RLS enabled in the same migration (CLAUDE.md policy)
-- =============================================================================


-- -----------------------------------------------------------------------------
-- 1. Helper function: update_updated_at
--    Reusable trigger function for all mutable tables.
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;


-- -----------------------------------------------------------------------------
-- 2. Table: workspaces
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS workspaces (
  id         UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  name       TEXT        NOT NULL,
  slug       TEXT        NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),

  CONSTRAINT workspaces_slug_unique UNIQUE (slug)
);

-- Trigger: keep updated_at current
CREATE TRIGGER workspaces_updated_at
  BEFORE UPDATE ON workspaces
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();


-- -----------------------------------------------------------------------------
-- 3. Table: workspace_members
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS workspace_members (
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  user_id      UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role         TEXT NOT NULL DEFAULT 'member'
                    CHECK (role IN ('owner', 'admin', 'member')),
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT now(),

  PRIMARY KEY (workspace_id, user_id)
);

-- Trigger: keep updated_at current
CREATE TRIGGER workspace_members_updated_at
  BEFORE UPDATE ON workspace_members
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();

-- Index: fast membership lookups by user
CREATE INDEX IF NOT EXISTS workspace_members_user_id_idx
  ON workspace_members (user_id);


-- -----------------------------------------------------------------------------
-- 4. Helper function: get_user_workspace_ids
--    SECURITY DEFINER so RLS policies can call it without recursion.
--    Returns all workspace_ids the calling user belongs to.
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION get_user_workspace_ids()
RETURNS SETOF UUID
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
  SELECT workspace_id
  FROM   workspace_members
  WHERE  user_id = auth.uid();
$$;


-- -----------------------------------------------------------------------------
-- 5. Row-Level Security: workspaces
-- -----------------------------------------------------------------------------
ALTER TABLE workspaces ENABLE ROW LEVEL SECURITY;

-- SELECT: visible only to members of that workspace
CREATE POLICY "workspaces_select_members"
  ON workspaces
  FOR SELECT
  TO authenticated
  USING (id IN (SELECT get_user_workspace_ids()));

-- INSERT: any authenticated user can create a workspace
CREATE POLICY "workspaces_insert_authenticated"
  ON workspaces
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- UPDATE: only owner or admin of the workspace
CREATE POLICY "workspaces_update_owner_admin"
  ON workspaces
  FOR UPDATE
  TO authenticated
  USING (
    id IN (
      SELECT workspace_id
      FROM   workspace_members
      WHERE  user_id = auth.uid()
        AND  role IN ('owner', 'admin')
    )
  )
  WITH CHECK (
    id IN (
      SELECT workspace_id
      FROM   workspace_members
      WHERE  user_id = auth.uid()
        AND  role IN ('owner', 'admin')
    )
  );

-- DELETE: only owner of the workspace
CREATE POLICY "workspaces_delete_owner"
  ON workspaces
  FOR DELETE
  TO authenticated
  USING (
    id IN (
      SELECT workspace_id
      FROM   workspace_members
      WHERE  user_id = auth.uid()
        AND  role = 'owner'
    )
  );


-- -----------------------------------------------------------------------------
-- 6. Row-Level Security: workspace_members
-- -----------------------------------------------------------------------------
ALTER TABLE workspace_members ENABLE ROW LEVEL SECURITY;

-- SELECT: a member can see all other members of any workspace they belong to
CREATE POLICY "workspace_members_select_same_workspace"
  ON workspace_members
  FOR SELECT
  TO authenticated
  USING (workspace_id IN (SELECT get_user_workspace_ids()));

-- INSERT: only owner or admin of the target workspace can add members
CREATE POLICY "workspace_members_insert_owner_admin"
  ON workspace_members
  FOR INSERT
  TO authenticated
  WITH CHECK (
    workspace_id IN (
      SELECT workspace_id
      FROM   workspace_members
      WHERE  user_id = auth.uid()
        AND  role IN ('owner', 'admin')
    )
  );

-- UPDATE: only the workspace owner can change roles
CREATE POLICY "workspace_members_update_owner"
  ON workspace_members
  FOR UPDATE
  TO authenticated
  USING (
    workspace_id IN (
      SELECT workspace_id
      FROM   workspace_members
      WHERE  user_id = auth.uid()
        AND  role = 'owner'
    )
  )
  WITH CHECK (
    workspace_id IN (
      SELECT workspace_id
      FROM   workspace_members
      WHERE  user_id = auth.uid()
        AND  role = 'owner'
    )
  );

-- DELETE: owner can remove anyone; a member can remove themselves
CREATE POLICY "workspace_members_delete_owner_or_self"
  ON workspace_members
  FOR DELETE
  TO authenticated
  USING (
    workspace_id IN (
      SELECT workspace_id
      FROM   workspace_members
      WHERE  user_id = auth.uid()
        AND  role = 'owner'
    )
    OR
    user_id = auth.uid()
  );
