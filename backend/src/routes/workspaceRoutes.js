import express from 'express';
import {
  createWorkspace,
  getWorkspaces,
  getWorkspaceById,
  getWorkspaceMembers,
  inviteMember,
} from '../controllers/workspaceController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.route('/').post(createWorkspace).get(getWorkspaces);
router.route('/:id').get(getWorkspaceById);
router.route('/:id/members').get(getWorkspaceMembers);
router.route('/:id/invitations').post(inviteMember);

export default router;

