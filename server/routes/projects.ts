import { Router, Response } from 'express';
import crypto from 'crypto';
import JSZip from 'jszip';
import { query } from '../db/pool';
import { requireAuth, AuthenticatedRequest } from '../auth/authMiddleware';
import { getProjectTemplateFiles } from '../services/projectTemplates';

export const projectsRouter = Router();

// Middleware: all project routes require authentication
projectsRouter.use(requireAuth);

// Helper: verify that project exists and belongs to the authenticated user
export async function verifyProjectOwnership(projectId: string, userId: string, includeDeleted = false) {
  const sql = includeDeleted
    ? 'SELECT * FROM projects WHERE id = $1 AND owner_id = $2'
    : 'SELECT * FROM projects WHERE id = $1 AND owner_id = $2 AND deleted_at IS NULL';
  const res = await query(sql, [projectId, userId]);
  return res.rows[0] || null;
}

// 1. List Active Projects
projectsRouter.get('/', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const projectsRes = await query(
      `SELECT p.*, 
        COUNT(f.id)::int as file_count, 
        COALESCE(SUM(LENGTH(f.content)), 0)::bigint as storage_bytes
       FROM projects p
       LEFT JOIN project_files f ON f.project_id = p.id
       WHERE p.owner_id = $1 AND p.deleted_at IS NULL
       GROUP BY p.id
       ORDER BY p.updated_at DESC`,
      [userId]
    );

    res.json(projectsRes.rows);
  } catch (err: any) {
    res.status(500).json({ error: 'DatabaseError', message: err.message });
  }
});

// 2. List Trash / Soft-deleted Projects
projectsRouter.get('/trash', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const trashRes = await query(
      `SELECT p.*, COUNT(f.id)::int as file_count
       FROM projects p
       LEFT JOIN project_files f ON f.project_id = p.id
       WHERE p.owner_id = $1 AND p.deleted_at IS NOT NULL
       GROUP BY p.id
       ORDER BY p.deleted_at DESC`,
      [userId]
    );

    res.json(trashRes.rows);
  } catch (err: any) {
    res.status(500).json({ error: 'DatabaseError', message: err.message });
  }
});

// 3. Create New Project
projectsRouter.post('/', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const { name, type = 'swiftui', configuration = {} } = req.body;

    const trimmedName = (name || '').trim();
    if (!trimmedName) {
      return res.status(400).json({ error: 'ValidationError', message: 'Project name is required.' });
    }

    const projectId = 'prj_' + crypto.randomUUID();

    await query(
      `INSERT INTO projects (id, owner_id, name, type, configuration, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, NOW(), NOW())`,
      [projectId, userId, trimmedName, type, JSON.stringify(configuration)]
    );

    // Populate template files
    const templateFiles = getProjectTemplateFiles(trimmedName, type);
    for (const f of templateFiles) {
      const fileId = 'fil_' + crypto.randomUUID();
      await query(
        `INSERT INTO project_files (id, project_id, parent_id, file_name, file_path, file_type, content, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, NOW(), NOW())`,
        [fileId, projectId, null, f.name, f.path, f.type, f.content]
      );

      if (f.type === 'file') {
        await query(
          `INSERT INTO file_revisions (id, file_id, project_id, revision_number, content, author_id, summary, created_at)
           VALUES ($1, $2, $3, 1, $4, $5, 'Initial template commit', NOW())`,
          ['rev_' + crypto.randomUUID(), fileId, projectId, f.content, userId]
        );
      }
    }

    // Log Activity
    await query(
      `INSERT INTO activity_logs (id, user_id, project_id, action, metadata, created_at)
       VALUES ($1, $2, $3, 'project_created', $4, NOW())`,
      ['act_' + crypto.randomUUID(), userId, projectId, JSON.stringify({ name: trimmedName, type })]
    );

    const projectRes = await query('SELECT * FROM projects WHERE id = $1', [projectId]);
    res.status(201).json(projectRes.rows[0]);
  } catch (err: any) {
    res.status(500).json({ error: 'CreateFailed', message: err.message });
  }
});

// 4. Get Project Details & Files Tree (STRICT USER ISOLATION)
projectsRouter.get('/:id', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const projectId = req.params.id;

    const project = await verifyProjectOwnership(projectId, userId);
    if (!project) {
      return res.status(404).json({
        error: 'NotFoundOrDenied',
        message: 'Project does not exist or you do not have permission to access it.'
      });
    }

    // Load all files for this project
    const filesRes = await query(
      'SELECT * FROM project_files WHERE project_id = $1 ORDER BY file_type DESC, file_path ASC',
      [projectId]
    );

    res.json({
      ...project,
      files: filesRes.rows
    });
  } catch (err: any) {
    res.status(500).json({ error: 'DatabaseError', message: err.message });
  }
});

// 5. Update / Rename Project
projectsRouter.patch('/:id', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const projectId = req.params.id;
    const { name, configuration } = req.body;

    const project = await verifyProjectOwnership(projectId, userId);
    if (!project) {
      return res.status(404).json({ error: 'NotFoundOrDenied', message: 'Project not found.' });
    }

    const updates: string[] = ['updated_at = NOW()'];
    const values: any[] = [projectId, userId];

    if (name) {
      values.push(name.trim());
      updates.push(`name = $${values.length}`);
    }

    if (configuration) {
      values.push(JSON.stringify(configuration));
      updates.push(`configuration = $${values.length}`);
    }

    const updateRes = await query(
      `UPDATE projects SET ${updates.join(', ')} WHERE id = $1 AND owner_id = $2 RETURNING *`,
      values
    );

    // Log Activity
    await query(
      `INSERT INTO activity_logs (id, user_id, project_id, action, metadata, created_at)
       VALUES ($1, $2, $3, 'project_updated', $4, NOW())`,
      ['act_' + crypto.randomUUID(), userId, projectId, JSON.stringify({ oldName: project.name, newName: name })]
    );

    res.json(updateRes.rows[0]);
  } catch (err: any) {
    res.status(500).json({ error: 'UpdateFailed', message: err.message });
  }
});

// 6. Duplicate Project
projectsRouter.post('/:id/duplicate', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const projectId = req.params.id;

    const source = await verifyProjectOwnership(projectId, userId);
    if (!source) {
      return res.status(404).json({ error: 'NotFoundOrDenied', message: 'Project not found.' });
    }

    const newProjectId = 'prj_' + crypto.randomUUID();
    const newName = `${source.name} Copy`;

    await query(
      `INSERT INTO projects (id, owner_id, name, type, configuration, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, NOW(), NOW())`,
      [newProjectId, userId, newName, source.type, JSON.stringify(source.configuration || {})]
    );

    // Copy all files
    const sourceFiles = await query('SELECT * FROM project_files WHERE project_id = $1', [projectId]);
    for (const f of sourceFiles.rows) {
      const newFileId = 'fil_' + crypto.randomUUID();
      await query(
        `INSERT INTO project_files (id, project_id, parent_id, file_name, file_path, file_type, content, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, NOW(), NOW())`,
        [newFileId, newProjectId, null, f.file_name, f.file_path, f.file_type, f.content]
      );

      if (f.file_type === 'file') {
        await query(
          `INSERT INTO file_revisions (id, file_id, project_id, revision_number, content, author_id, summary, created_at)
           VALUES ($1, $2, $3, 1, $4, $5, 'Duplicated from ${source.name}', NOW())`,
          ['rev_' + crypto.randomUUID(), newFileId, newProjectId, f.content, userId]
        );
      }
    }

    // Log Activity
    await query(
      `INSERT INTO activity_logs (id, user_id, project_id, action, metadata, created_at)
       VALUES ($1, $2, $3, 'project_duplicated', $4, NOW())`,
      ['act_' + crypto.randomUUID(), userId, newProjectId, JSON.stringify({ sourceId: projectId, newName })]
    );

    const createdRes = await query('SELECT * FROM projects WHERE id = $1', [newProjectId]);
    res.status(201).json(createdRes.rows[0]);
  } catch (err: any) {
    res.status(500).json({ error: 'DuplicateFailed', message: err.message });
  }
});

// 7. Soft Delete (Move to Trash)
projectsRouter.delete('/:id', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const projectId = req.params.id;

    const project = await verifyProjectOwnership(projectId, userId);
    if (!project) {
      return res.status(404).json({ error: 'NotFoundOrDenied', message: 'Project not found.' });
    }

    await query('UPDATE projects SET deleted_at = NOW() WHERE id = $1 AND owner_id = $2', [projectId, userId]);

    // Log Activity
    await query(
      `INSERT INTO activity_logs (id, user_id, project_id, action, metadata, created_at)
       VALUES ($1, $2, $3, 'project_deleted', $4, NOW())`,
      ['act_' + crypto.randomUUID(), userId, projectId, JSON.stringify({ name: project.name })]
    );

    res.json({ success: true, message: 'Project moved to trash' });
  } catch (err: any) {
    res.status(500).json({ error: 'DeleteFailed', message: err.message });
  }
});

// 8. Restore from Trash
projectsRouter.post('/:id/restore', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const projectId = req.params.id;

    const project = await verifyProjectOwnership(projectId, userId, true);
    if (!project) {
      return res.status(404).json({ error: 'NotFoundOrDenied', message: 'Project not found in trash.' });
    }

    await query('UPDATE projects SET deleted_at = NULL, updated_at = NOW() WHERE id = $1 AND owner_id = $2', [
      projectId,
      userId
    ]);

    // Log Activity
    await query(
      `INSERT INTO activity_logs (id, user_id, project_id, action, metadata, created_at)
       VALUES ($1, $2, $3, 'project_restored', $4, NOW())`,
      ['act_' + crypto.randomUUID(), userId, projectId, JSON.stringify({ name: project.name })]
    );

    res.json({ success: true, message: 'Project restored from trash' });
  } catch (err: any) {
    res.status(500).json({ error: 'RestoreFailed', message: err.message });
  }
});

// 9. Permanent Delete
projectsRouter.delete('/:id/permanent', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const projectId = req.params.id;

    const project = await verifyProjectOwnership(projectId, userId, true);
    if (!project) {
      return res.status(404).json({ error: 'NotFoundOrDenied', message: 'Project not found.' });
    }

    await query('DELETE FROM projects WHERE id = $1 AND owner_id = $2', [projectId, userId]);

    res.json({ success: true, message: 'Project permanently deleted.' });
  } catch (err: any) {
    res.status(500).json({ error: 'PermanentDeleteFailed', message: err.message });
  }
});

// 10. Export Project as ZIP
projectsRouter.get('/:id/export', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const projectId = req.params.id;

    const project = await verifyProjectOwnership(projectId, userId);
    if (!project) {
      return res.status(404).json({ error: 'NotFoundOrDenied', message: 'Project not found.' });
    }

    const filesRes = await query('SELECT * FROM project_files WHERE project_id = $1', [projectId]);

    const zip = new JSZip();
    const folder = zip.folder(project.name) || zip;

    for (const f of filesRes.rows) {
      const relPath = f.file_path.replace(/^\/+/, '');
      if (f.file_type === 'file') {
        folder.file(relPath, f.content || '');
      } else {
        folder.folder(relPath);
      }
    }

    const contentBuffer = await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });

    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(project.name)}.zip"`);
    res.send(contentBuffer);
  } catch (err: any) {
    res.status(500).json({ error: 'ExportFailed', message: err.message });
  }
});
