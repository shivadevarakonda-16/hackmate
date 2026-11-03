const Invitation = require('../models/Invitation');
const Team = require('../models/Team');
const User = require('../models/User');

// @desc Send team invitation to a student
// @route POST /api/invitations
// @access Private
const sendInvitation = async (req, res, next) => {
  try {
    const { teamId, inviteeId, message } = req.body;

    if (!teamId || !inviteeId) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both teamId and inviteeId',
      });
    }

    const team = await Team.findById(teamId).populate('competition');
    if (!team) {
      return res.status(404).json({ success: false, message: 'Team not found' });
    }

    // Verify current user is a member or leader of this team
    const isMember = team.members.some(
      m => m.user.toString() === req.user._id.toString()
    );
    const isLeader = team.leader.toString() === req.user._id.toString();
    if (!isMember && !isLeader && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'You must be a member of this team to send invitations',
      });
    }

    // Check capacity
    const maxCapacity = team.competition?.teamSize?.max || 4;
    if (team.members.length >= maxCapacity) {
      return res.status(400).json({
        success: false,
        message: `Team is already at maximum capacity (${maxCapacity} members)`,
      });
    }

    // Check if invitee is already a member
    const alreadyMember = team.members.some(
      m => m.user.toString() === inviteeId.toString()
    );
    if (alreadyMember) {
      return res.status(400).json({
        success: false,
        message: 'This student is already a member of your team',
      });
    }

    // Check for existing pending invitation
    const existingInvite = await Invitation.findOne({
      team: teamId,
      invitee: inviteeId,
      status: 'pending',
    });
    if (existingInvite) {
      return res.status(400).json({
        success: false,
        message: 'A pending invitation has already been sent to this student',
      });
    }

    const invitee = await User.findById(inviteeId);
    if (!invitee) {
      return res.status(404).json({ success: false, message: 'Invitee user not found' });
    }

    const invitation = await Invitation.create({
      team: teamId,
      competition: team.competition._id,
      inviter: req.user._id,
      invitee: inviteeId,
      message: message || `Hey ${invitee.name}, join our team for ${team.competition.title}!`,
      status: 'pending',
    });

    const populatedInvitation = await Invitation.findById(invitation._id)
      .populate('team', 'name description')
      .populate('competition', 'title domain deadline')
      .populate('inviter', 'name avatar email college')
      .populate('invitee', 'name avatar email college');

    res.status(201).json({
      success: true,
      invitation: populatedInvitation,
      message: `Invitation sent to ${invitee.name}`,
    });
  } catch (error) {
    next(error);
  }
};

// @desc Get invitations for current user (received and sent)
// @route GET /api/invitations/my
// @access Private
const getMyInvitations = async (req, res, next) => {
  try {
    const received = await Invitation.find({ invitee: req.user._id })
      .populate({
        path: 'team',
        populate: [
          { path: 'leader', select: 'name email avatar college' },
          { path: 'members.user', select: 'name email avatar skills' },
        ],
      })
      .populate('competition')
      .populate('inviter', 'name email avatar college')
      .sort({ createdAt: -1 });

    const sent = await Invitation.find({ inviter: req.user._id })
      .populate('team', 'name')
      .populate('competition', 'title deadline')
      .populate('invitee', 'name email avatar college skills preferredRoles')
      .sort({ createdAt: -1 });

    const pendingCount = received.filter(inv => inv.status === 'pending').length;

    res.status(200).json({
      success: true,
      pendingCount,
      received,
      sent,
    });
  } catch (error) {
    next(error);
  }
};

// @desc Accept invitation
// @route PUT /api/invitations/:id/accept
// @access Private
const acceptInvitation = async (req, res, next) => {
  try {
    const invitation = await Invitation.findById(req.params.id)
      .populate('team')
      .populate('competition');

    if (!invitation) {
      return res.status(404).json({ success: false, message: 'Invitation not found' });
    }

    if (invitation.invitee.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Only the invited student can accept this invitation',
      });
    }

    if (invitation.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: `This invitation has already been ${invitation.status}`,
      });
    }

    const team = await Team.findById(invitation.team._id).populate('competition');
    if (!team) {
      return res.status(404).json({ success: false, message: 'Team no longer exists' });
    }

    const maxCapacity = team.competition?.teamSize?.max || 4;
    if (team.members.length >= maxCapacity) {
      invitation.status = 'rejected';
      invitation.respondedAt = new Date();
      await invitation.save();
      return res.status(400).json({
        success: false,
        message: 'Team is unfortunately already full',
      });
    }

    // Add user to team
    const alreadyInTeam = team.members.some(
      m => m.user.toString() === req.user._id.toString()
    );
    if (!alreadyInTeam) {
      team.members.push({
        user: req.user._id,
        role: 'Member',
        joinedAt: new Date(),
      });
      if (team.members.length >= maxCapacity) {
        team.status = 'full';
      }
      await team.save();
    }

    invitation.status = 'accepted';
    invitation.respondedAt = new Date();
    await invitation.save();

    res.status(200).json({
      success: true,
      invitation,
      message: `You have successfully joined ${team.name}!`,
    });
  } catch (error) {
    next(error);
  }
};

// @desc Reject invitation
// @route PUT /api/invitations/:id/reject
// @access Private
const rejectInvitation = async (req, res, next) => {
  try {
    const invitation = await Invitation.findById(req.params.id);
    if (!invitation) {
      return res.status(404).json({ success: false, message: 'Invitation not found' });
    }

    if (invitation.invitee.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Only the invited student can decline this invitation',
      });
    }

    if (invitation.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: `This invitation has already been ${invitation.status}`,
      });
    }

    invitation.status = 'rejected';
    invitation.respondedAt = new Date();
    await invitation.save();

    res.status(200).json({
      success: true,
      invitation,
      message: 'Invitation declined',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  sendInvitation,
  getMyInvitations,
  acceptInvitation,
  rejectInvitation,
};
