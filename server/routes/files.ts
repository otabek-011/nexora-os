import { Router, Response } from 'express';
import crypto from 'crypto';
import { query } from '../db/pool';
import { requireAuth, AuthenticatedRequest } from '../auth/authMiddleware';
import { verifyProjectOwnership } from './projects';

export const filesRouter = Router({ mergeParams: true });

// All file routes require authentication
filesRouter.use(requireAuth);

// 1. Create File or Directory
filesRouter.post('/', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const { projectId } = req.params;
    const { fileName, filePath, fileType = 'file', content = '' } = req.body;

    const project = await verifyProjectOwnership(projectId, userId);
    if (!project) {
      return res.status(404).json({ error: 'NotFoundOrDenied', message: 'Project not found.' });
    }

    const cleanPath = filePath.startsWith('/') ? filePath : `/${filePath}`;
    const cleanName = fileName || cleanPath.split('/').pop() || 'Untitled';

    const fileId = 'fil_' + crypto.randomUUID();

    const insertRes = await query(
      `INSERT INTO project_files (id, project_id, parent_id, file_name, file_path, file_type, content, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, NOW(), NOW())
       ON CONFLICT (project_id, file_path) DO UPDATE SET
         content = EXCLUDED.content,
         updated_at = NOW()
       RETURNING *`,
      [fileId, projectId, null, cleanName, cleanPath, fileType, content]
    );

    const savedFile = insertRes.rows[0];

    // Create initial revision if file
    if (fileType === 'file') {
      await query(
        `INSERT INTO file_revisions (id, file_id, project_id, revision_number, content, author_id, summary, created_at)
         VALUES ($1, $2, $3, 1, $4, $5, 'Created file', NOW())`,
        ['rev_' + crypto.randomUUID(), savedFile.id, projectId, content, userId]
      );
    }

    // Log Activity
    await query(
      `INSERT INTO activity_logs (id, user_id, project_id, action, metadata, created_at)
       VALUES ($1, $2, $3, 'file_created', $4, NOW())`,
      ['act_' + crypto.randomUUID(), userId, projectId, JSON.stringify({ filePath: cleanPath, fileName: cleanName })]
    );

    // Bump project updated_at
    await query('UPDATE projects SET updated_at = NOW() WHERE id = $1', [projectId]);

    res.status(201).json(savedFile);
  } catch (err: any) {
    res.status(500).json({ error: 'CreateFileFailed', message: err.message });
  }
});

// 2. Update File Content (Auto-Save & Revision Tracking)
filesRouter.put('/', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const { projectId } = req.params;
    const { filePath, fileId, content = '', summary } = req.body;

    const project = await verifyProjectOwnership(projectId, userId);
    if (!project) {
      return res.status(404).json({ error: 'NotFoundOrDenied', message: 'Project not found.' });
    }

    let fileRes;
    if (fileId) {
      fileRes = await query('SELECT * FROM project_files WHERE id = $1 AND project_id = $2', [fileId, projectId]);
    } else if (filePath) {
      const cleanPath = filePath.startsWith('/') ? filePath : `/${filePath}`;
      fileRes = await query('SELECT * FROM project_files WHERE file_path = $1 AND project_id = $2', [cleanPath, projectId]);
    } else {
      return res.status(400).json({ error: 'MissingIdentifier', message: 'fileId or filePath required.' });
    }

    let targetFile = fileRes.rows[0];

    // If file doesn't exist yet, auto-create it
    if (!targetFile) {
      const cleanPath = filePath.startsWith('/') ? filePath : `/${filePath}`;
      const name = cleanPath.split('/').pop() || 'Untitled';
      const newFileId = 'fil_' + crypto.randomUUID();
      const createRes = await query(
        `INSERT INTO project_files (id, project_id, parent_id, file_name, file_path, file_type, content, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, 'file', $6, NOW(), NOW())
         RETURNING *`,
        [newFileId, projectId, null, name, cleanPath, content]
      );
      targetFile = createRes.rows[0];
    } else {
      // Update existing file content
      const updateRes = await query(
        'UPDATE project_files SET content = $1, updated_at = NOW() WHERE id = $2 RETURNING *',
        [content, targetFile.id]
      );
      targetFile = updateRes.rows[0];
    }

    // Check last revision
    const lastRevRes = await query(
      'SELECT * FROM file_revisions WHERE file_id = $1 ORDER BY revision_number DESC LIMIT 1',
      [targetFile.id]
    );

    let revisionNumber = 1;
    let shouldCreateRevision = true;

    if (lastRevRes.rows[0]) {
      const lastRev = lastRevRes.rows[0];
      revisionNumber = lastRev.revision_number + 1;
      // If content is identical to last revision, skip duplicate revision
      if (lastRev.content === content) {
        shouldCreateRevision = false;
        revisionNumber = lastRev.revision_number;
      }
    }

    if (shouldCreateRevision) {
      await query(
        `INSERT INTO file_revisions (id, file_id, project_id, revision_number, content, author_id, summary, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, NOW())`,
        [
          'rev_' + crypto.randomUUID(),
          targetFile.id,
          projectId,
          revisionNumber,
          content,
          userId,
          summary || `Revision #${revisionNumber} auto-saved`
        ]
      );

      // Log Activity (throttled)
      await query(
        `INSERT INTO activity_logs (id, user_id, project_id, action, metadata, created_at)
         VALUES ($1, $2, $3, 'file_saved', $4, NOW())`,
        ['act_' + crypto.randomUUID(), userId, projectId, JSON.stringify({ filePath: targetFile.file_path, revisionNumber })]
      );
    }

    // Bump project updated_at
    await query('UPDATE projects SET updated_at = NOW() WHERE id = $1', [projectId]);

    res.json({
      success: true,
      file: targetFile,
      revisionNumber,
      savedAt: targetFile.updated_at
    });
  } catch (err: any) {
    res.status(500).json({ error: 'SaveFailed', message: err.message });
  }
});

// 3. Delete File or Directory
filesRouter.delete('/', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const { projectId } = req.params;
    const { filePath, fileId } = req.body;

    const project = await verifyProjectOwnership(projectId, userId);
    if (!project) {
      return res.status(404).json({ error: 'NotFoundOrDenied', message: 'Project not found.' });
    }

    let deletedFile;
    if (fileId) {
      const del = await query('DELETE FROM project_files WHERE id = $1 AND project_id = $2 RETURNING *', [fileId, projectId]);
      deletedFile = del.rows[0];
    } else if (filePath) {
      const cleanPath = filePath.startsWith('/') ? filePath : `/${filePath}`;
      const del = await query(
        'DELETE FROM project_files WHERE (file_path = $1 OR file_path LIKE $2) AND project_id = $3 RETURNING *',
        [cleanPath, `${cleanPath}/%`, projectId]
      );
      deletedFile = del.rows[0];
    }

    if (!deletedFile) {
      return res.status(404).json({ error: 'FileNotFound', message: 'File not found to delete.' });
    }

    // Log Activity
    await query(
      `INSERT INTO activity_logs (id, user_id, project_id, action, metadata, created_at)
       VALUES ($1, $2, $3, 'file_deleted', $4, NOW())`,
      ['act_' + crypto.randomUUID(), userId, projectId, JSON.stringify({ filePath: deletedFile.file_path })]
    );

    await query('UPDATE projects SET updated_at = NOW() WHERE id = $1', [projectId]);

    res.json({ success: true, message: 'File deleted.' });
  } catch (err: any) {
    res.status(500).json({ error: 'DeleteFileFailed', message: err.message });
  }
});

// 4. Rename or Move File
filesRouter.patch('/rename', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const { projectId } = req.params;
    const { oldPath, newPath } = req.body;

    const project = await verifyProjectOwnership(projectId, userId);
    if (!project) {
      return res.status(404).json({ error: 'NotFoundOrDenied', message: 'Project not found.' });
    }

    const cleanOld = oldPath.startsWith('/') ? oldPath : `/${oldPath}`;
    const cleanNew = newPath.startsWith('/') ? newPath : `/${newPath}`;
    const newName = cleanNew.split('/').pop() || 'Untitled';

    const updateRes = await query(
      `UPDATE project_files 
       SET file_name = $1, file_path = $2, updated_at = NOW() 
       WHERE file_path = $3 AND project_id = $4 RETURNING *`,
      [newName, cleanNew, cleanOld, projectId]
    );

    if (!updateRes.rows[0]) {
      return res.status(404).json({ error: 'FileNotFound', message: 'Source file not found.' });
    }

    // Log Activity
    await query(
      `INSERT INTO activity_logs (id, user_id, project_id, action, metadata, created_at)
       VALUES ($1, $2, $3, 'file_renamed', $4, NOW())`,
      ['act_' + crypto.randomUUID(), userId, projectId, JSON.stringify({ oldPath: cleanOld, newPath: cleanNew })]
    );

    res.json(updateRes.rows[0]);
  } catch (err: any) {
    res.status(500).json({ error: 'RenameFailed', message: err.message });
  }
});

// 5. Get File Version History (Revisions)
filesRouter.get('/:fileId/revisions', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const { projectId, fileId } = req.params;

    const project = await verifyProjectOwnership(projectId, userId);
    if (!project) {
      return res.status(404).json({ error: 'NotFoundOrDenied', message: 'Project not found.' });
    }

    const revisionsRes = await query(
      `SELECT r.*, u.display_name as author_name, u.avatar_url as author_avatar
       FROM file_revisions r
       LEFT JOIN users u ON u.id = r.author_id
       WHERE r.file_id = $1 AND r.project_id = $2
       ORDER BY r.revision_number DESC`,
      [fileId, projectId]
    );

    res.json(revisionsRes.rows);
  } catch (err: any) {
    res.status(500).json({ error: 'RevisionsFailed', message: err.message });
  }
});

// 6. Restore File Revision
filesRouter.post('/:fileId/revisions/:revId/restore', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const { projectId, fileId, revId } = req.params;

    const project = await verifyProjectOwnership(projectId, userId);
    if (!project) {
      return res.status(404).json({ error: 'NotFoundOrDenied', message: 'Project not found.' });
    }

    const revRes = await query('SELECT * FROM file_revisions WHERE id = $1 AND file_id = $2', [revId, fileId]);
    if (!revRes.rows[0]) {
      return res.status(404).json({ error: 'RevisionNotFound', message: 'Selected revision does not exist.' });
    }
    const revisionToRestore = revRes.rows[0];

    // Update current file content
    const updatedFileRes = await query(
      'UPDATE project_files SET content = $1, updated_at = NOW() WHERE id = $2 AND project_id = $3 RETURNING *',
      [revisionToRestore.content, fileId, projectId]
    );

    // Get max revision number
    const maxRevRes = await query(
      'SELECT COALESCE(MAX(revision_number), 0) as max_rev FROM file_revisions WHERE file_id = $1',
      [fileId]
    );
    const nextRevNum = Number(maxRevRes.rows[0].max_rev) + 1;

    // Record new revision denoting rollback
    const newRevRes = await query(
      `INSERT INTO file_revisions (id, file_id, project_id, revision_number, content, author_id, summary, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, NOW())
       RETURNING *`,
      [
        'rev_' + crypto.randomUUID(),
        fileId,
        projectId,
        nextRevNum,
        revisionToRestore.content,
        userId,
        `Restored from revision #${revisionToRestore.revision_number}`
      ]
    );

    // Log Activity
    await query(
      `INSERT INTO activity_logs (id, user_id, project_id, action, metadata, created_at)
       VALUES ($1, $2, $3, 'revision_restored', $4, NOW())`,
      [
        'act_' + crypto.randomUUID(),
        userId,
        projectId,
        JSON.stringify({ fileId, fromRevision: revisionToRestore.revision_number, newRevision: nextRevNum })
      ]
    );

    res.json({
      success: true,
      file: updatedFileRes.rows[0],
      newRevision: newRevRes.rows[0]
    });
  } catch (err: any) {
    res.status(500).json({ error: 'RestoreFailed', message: err.message });
  }
});
