import WorkspaceMember from '../models/WorkspaceMember.js';
import Workspace from '../models/Workspace.js';

const ROLE_HIERARCHY = {
  Owner: 4,
  Admin: 3,
  Developer: 2,
  Viewer: 1,
};

export function requireRole(minimumRole = 'Viewer') {
  return async (req, res, next) => {
    try {
      const workspaceId = req.params.workspaceId || req.body.workspaceId || req.query.workspaceId || req.headers['x-workspace-id'];

      if (!workspaceId) {
        return res.status(400).json({
          success: false,
          message: 'Workspace ID is required for access check.',
        });
      }

      // Check if user is the direct owner of the workspace
      const workspace = await Workspace.findById(workspaceId);
      if (!workspace) {
        return res.status(404).json({
          success: false,
          message: 'Workspace not found.',
        });
      }

      if (workspace.owner.toString() === req.user._id.toString()) {
        req.workspaceRole = 'Owner';
        req.workspace = workspace;
        return next();
      }

      const membership = await WorkspaceMember.findOne({
        workspace: workspaceId,
        user: req.user._id,
      });

      if (!membership) {
        return res.status(403).json({
          success: false,
          message: 'You are not a member of this workspace.',
        });
      }

      const userRoleLevel = ROLE_HIERARCHY[membership.role] || 0;
      const requiredRoleLevel = ROLE_HIERARCHY[minimumRole] || 1;

      if (userRoleLevel < requiredRoleLevel) {
        return res.status(403).json({
          success: false,
          message: `Insufficient permissions. Requires minimum role: ${minimumRole}.`,
        });
      }

      req.workspaceRole = membership.role;
      req.workspace = workspace;
      next();
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: 'Permission check failed.',
        error: error.message,
      });
    }
  };
}

