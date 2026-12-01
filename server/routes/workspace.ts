import { Router, Response } from 'express';
import crypto from 'crypto';
import { query } from '../db/pool';
import { requireAuth, AuthenticatedRequest } from '../auth/authMiddleware';
import { verifyProjectOwnership } from './projects';

export const workspaceRouter = Router({ mergeParams: true });

workspaceRouter.use(requireAuth);

// Get workspace session state (active file, open tabs)
workspaceRouter.get('/:projectId', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const { projectId } = req.params;

    const project = await verifyProjectOwnership(projectId, userId);
    if (!project) {
      return res.status(404).json({ error: 'NotFoundOrDenied', message: 'Project not found.' });
    }

    const sessionRes = await query(
      'SELECT * FROM workspace_sessions WHERE user_id = $1 AND project_id = $2',
      [userId, projectId]
    );

    res.json(sessionRes.rows[0]?.workspace_state || null);
  } catch (err: any) {
    res.status(500).json({ error: 'WorkspaceFailed', message: err.message });
  }
});

// Save workspace session state
workspaceRouter.put('/:projectId', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const { projectId } = req.params;
    const { state } = req.body;

    const project = await verifyProjectOwnership(projectId, userId);
    if (!project) {
      return res.status(404).json({ error: 'NotFoundOrDenied', message: 'Project not found.' });
    }

    const sessionId = 'ses_' + crypto.randomUUID();

    const upsertRes = await query(
      `INSERT INTO workspace_sessions (id, user_id, project_id, workspace_state, updated_at)
       VALUES ($1, $2, $3, $4, NOW())
       ON CONFLICT (user_id, project_id) DO UPDATE SET
         workspace_state = EXCLUDED.workspace_state,
         updated_at = NOW()
       RETURNING *`,
      [sessionId, userId, projectId, JSON.stringify(state || {})]
    );

    res.json({ success: true, session: upsertRes.rows[0] });
  } catch (err: any) {
    res.status(500).json({ error: 'SaveWorkspaceFailed', message: err.message });
  }
});
