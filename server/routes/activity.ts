import { Router, Response } from 'express';
import { query } from '../db/pool';
import { requireAuth, AuthenticatedRequest } from '../auth/authMiddleware';
import { verifyProjectOwnership } from './projects';

export const activityRouter = Router({ mergeParams: true });

activityRouter.use(requireAuth);

activityRouter.get('/', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const { projectId } = req.params;

    const project = await verifyProjectOwnership(projectId, userId);
    if (!project) {
      return res.status(404).json({ error: 'NotFoundOrDenied', message: 'Project not found.' });
    }

    const logsRes = await query(
      `SELECT a.*, u.display_name as user_name, u.avatar_url as user_avatar
       FROM activity_logs a
       LEFT JOIN users u ON u.id = a.user_id
       WHERE a.project_id = $1 AND a.user_id = $2
       ORDER BY a.created_at DESC
       LIMIT 100`,
      [projectId, userId]
    );

    res.json(logsRes.rows);
  } catch (err: any) {
    res.status(500).json({ error: 'ActivityFailed', message: err.message });
  }
});
