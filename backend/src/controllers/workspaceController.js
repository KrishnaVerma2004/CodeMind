import Workspace from '../models/Workspace.js';
import WorkspaceMember from '../models/WorkspaceMember.js';
import Invitation from '../models/Invitation.js';
import User from '../models/User.js';
import crypto from 'crypto';

export async function createWorkspace(req, res, next) {
  try {
    const { name, description } = req.body;
    if (!name) {
      return res.status(400).json({ success: false, message: 'Workspace name is required.' });
    }

    const workspace = await Workspace.create({
      name,
      description: description || '',
      owner: req.user._id,
    });

    await WorkspaceMember.create({
      workspace: workspace._id,
      user: req.user._id,
      role: 'Owner',
    });

    res.status(201).json({ success: true, workspace });
  } catch (error) {
    next(error);
  }
}

export async function getWorkspaces(req, res, next) {
  try {
    const memberships = await WorkspaceMember.find({ user: req.user._id }).populate('workspace');
    const workspaces = memberships
      .filter((m) => m.workspace)
      .map((m) => ({
        ...m.workspace.toObject(),
        currentUserRole: m.role,
      }));

    res.status(200).json({ success: true, workspaces });
  } catch (error) {
    next(error);
  }
}

export async function getWorkspaceById(req, res, next) {
  try {
    const workspace = await Workspace.findById(req.params.id).populate('owner', 'name email avatar');
    if (!workspace) {
      return res.status(404).json({ success: false, message: 'Workspace not found.' });
    }
    res.status(200).json({ success: true, workspace });
  } catch (error) {
    next(error);
  }
}

export async function getWorkspaceMembers(req, res, next) {
  try {
    const members = await WorkspaceMember.find({ workspace: req.params.id })
      .populate('user', 'name email avatar')
      .sort({ role: 1 });

    res.status(200).json({ success: true, members });
  } catch (error) {
    next(error);
  }
}

export async function inviteMember(req, res, next) {
  try {
    const { email, role } = req.body;
    const workspaceId = req.params.id;

    if (!email) {
      return res.status(400).json({ success: false, message: 'Email address is required.' });
    }

    const invitedUser = await User.findOne({ email: email.toLowerCase() });
    if (invitedUser) {
      // Check if already a member
      const exists = await WorkspaceMember.findOne({ workspace: workspaceId, user: invitedUser._id });
      if (exists) {
        return res.status(400).json({ success: false, message: 'User is already a member of this workspace.' });
      }

      await WorkspaceMember.create({
        workspace: workspaceId,
        user: invitedUser._id,
        role: role || 'Developer',
      });

      return res.status(200).json({ success: true, message: `Added ${email} to workspace as ${role || 'Developer'}.` });
    }

    // Otherwise create pending invitation token
    const token = crypto.randomBytes(24).toString('hex');
    const invitation = await Invitation.create({
      workspace: workspaceId,
      email: email.toLowerCase(),
      role: role || 'Developer',
      invitedBy: req.user._id,
      token,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    });

    res.status(201).json({
      success: true,
      message: `Invitation issued for ${email}.`,
      invitation,
    });
  } catch (error) {
    next(error);
  }
}

