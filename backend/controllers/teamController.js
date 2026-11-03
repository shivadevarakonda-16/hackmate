const Team = require('../models/Team');
const Competition = require('../models/Competition');
const User = require('../models/User');
const Invitation = require('../models/Invitation');
const { analyzeSkillGap } = require('../utils/skillGap');
const { rankTeammates } = require('../utils/matchingEngine');

// @desc Create a new team
// @route POST /api/teams
// @access Private
const createTeam = async (req, res, next) => {
  try {
    const { name, competitionId, description } = req.body;

    if (!name || !competitionId) {
      return res.status(400).json({
        success: false,
        message: 'Team name and competition ID are required',
      });
    }

    const competition = await Competition.findById(competitionId);
    if (!competition) {
      return res.status(404).json({ success: false, message: 'Competition not found' });
    }

    // Check if user is already leading a team in this competition
    const existingLeaderTeam = await Team.findOne({
      competition: competitionId,
      leader: req.user._id,
    });
    if (existingLeaderTeam) {
      return res.status(400).json({
        success: false,
        message: 'You are already leading a team in this competition',
      });
    }

    const team = await Team.create({
      name,
      competition: competitionId,
      leader: req.user._id,
      description: description || '',
      members: [
        {
          user: req.user._id,
          role: 'Leader',
          joinedAt: new Date(),
        },
      ],
      status: 'recruiting',
    });

    const populatedTeam = await Team.findById(team._id)
      .populate('leader', 'name email avatar college')
      .populate('competition')
      .populate('members.user', 'name email avatar college skills preferredRoles availability');

    res.status(201).json({
      success: true,
      team: populatedTeam,
    });
  } catch (error) {
    next(error);
  }
};

// @desc Get current user's teams
// @route GET /api/teams/my
// @access Private
const getMyTeams = async (req, res, next) => {
  try {
    const teams = await Team.find({
      $or: [
        { leader: req.user._id },
        { 'members.user': req.user._id },
      ],
    })
      .populate('leader', 'name email avatar college')
      .populate('competition')
      .populate('members.user', 'name email avatar college skills preferredRoles availability')
      .sort({ updatedAt: -1 });

    res.status(200).json({
      success: true,
      count: teams.length,
      teams,
    });
  } catch (error) {
    next(error);
  }
};

// @desc Get single team by id
// @route GET /api/teams/:id
// @access Private
const getTeamById = async (req, res, next) => {
  try {
    const team = await Team.findById(req.params.id)
      .populate('leader', 'name email avatar college')
      .populate('competition')
      .populate('members.user', 'name email avatar college skills preferredRoles availability experience');

    if (!team) {
      return res.status(404).json({ success: false, message: 'Team not found' });
    }

    res.status(200).json({
      success: true,
      team,
    });
  } catch (error) {
    next(error);
  }
};

// @desc Update team
// @route PUT /api/teams/:id
// @access Private
const updateTeam = async (req, res, next) => {
  try {
    const team = await Team.findById(req.params.id);
    if (!team) {
      return res.status(404).json({ success: false, message: 'Team not found' });
    }

    // Only leader or admin can update
    const isLeader = team.leader.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';
    if (!isLeader && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Only the team leader or admin can edit this team',
      });
    }

    const { name, description, status } = req.body;
    if (name) team.name = name;
    if (description !== undefined) team.description = description;
    if (status) team.status = status;

    await team.save();

    const updatedTeam = await Team.findById(team._id)
      .populate('leader', 'name email avatar college')
      .populate('competition')
      .populate('members.user', 'name email avatar college skills preferredRoles availability');

    res.status(200).json({
      success: true,
      team: updatedTeam,
    });
  } catch (error) {
    next(error);
  }
};

// @desc Delete team
// @route DELETE /api/teams/:id
// @access Private
const deleteTeam = async (req, res, next) => {
  try {
    const team = await Team.findById(req.params.id);
    if (!team) {
      return res.status(404).json({ success: false, message: 'Team not found' });
    }

    const isLeader = team.leader.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';
    if (!isLeader && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Only the team leader or admin can delete this team',
      });
    }

    await Team.findByIdAndDelete(req.params.id);
    await Invitation.deleteMany({ team: req.params.id });

    res.status(200).json({
      success: true,
      message: 'Team and associated invitations deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

// @desc Add member directly to team
// @route POST /api/teams/:id/members
// @access Private
const addMember = async (req, res, next) => {
  try {
    const { userId, role } = req.body;
    const team = await Team.findById(req.params.id).populate('competition');
    if (!team) {
      return res.status(404).json({ success: false, message: 'Team not found' });
    }

    const isLeader = team.leader.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';
    if (!isLeader && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Only the team leader or admin can add members directly',
      });
    }

    // Check capacity
    const maxCapacity = team.competition?.teamSize?.max || 4;
    if (team.members.length >= maxCapacity) {
      return res.status(400).json({
        success: false,
        message: `Team has reached its maximum capacity of ${maxCapacity} members`,
      });
    }

    // Check if already in team
    const alreadyMember = team.members.some(
      m => m.user.toString() === userId.toString()
    );
    if (alreadyMember) {
      return res.status(400).json({
        success: false,
        message: 'User is already a member of this team',
      });
    }

    const userToAdd = await User.findById(userId);
    if (!userToAdd) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    team.members.push({
      user: userId,
      role: role || 'Member',
      joinedAt: new Date(),
    });

    if (team.members.length >= maxCapacity) {
      team.status = 'full';
    }

    await team.save();

    // Mark any pending invitation for this user and team as accepted
    await Invitation.updateMany(
      { team: team._id, invitee: userId, status: 'pending' },
      { $set: { status: 'accepted', respondedAt: new Date() } }
    );

    const updatedTeam = await Team.findById(team._id)
      .populate('leader', 'name email avatar college')
      .populate('competition')
      .populate('members.user', 'name email avatar college skills preferredRoles availability');

    res.status(200).json({
      success: true,
      team: updatedTeam,
      message: `${userToAdd.name} added to team successfully`,
    });
  } catch (error) {
    next(error);
  }
};

// @desc Remove member from team (or leave team)
// @route DELETE /api/teams/:id/members/:userId
// @access Private
const removeMember = async (req, res, next) => {
  try {
    const team = await Team.findById(req.params.id);
    if (!team) {
      return res.status(404).json({ success: false, message: 'Team not found' });
    }

    const { userId } = req.params;
    const isLeader = team.leader.toString() === req.user._id.toString();
    const isSelf = req.user._id.toString() === userId.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isLeader && !isSelf && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'You do not have permission to remove this member',
      });
    }

    // Cannot remove leader unless transferring or deleting
    if (team.leader.toString() === userId.toString() && team.members.length > 1) {
      // Find another member to promote to leader
      const nextLeaderMember = team.members.find(
        m => m.user.toString() !== userId.toString()
      );
      if (nextLeaderMember) {
        team.leader = nextLeaderMember.user;
        nextLeaderMember.role = 'Leader';
      }
    }

    team.members = team.members.filter(
      m => m.user.toString() !== userId.toString()
    );

    if (team.members.length === 0) {
      await Team.findByIdAndDelete(team._id);
      return res.status(200).json({
        success: true,
        message: 'Team disbanded as last member left',
      });
    }

    if (team.status === 'full') {
      team.status = 'recruiting';
    }

    await team.save();

    const updatedTeam = await Team.findById(team._id)
      .populate('leader', 'name email avatar college')
      .populate('competition')
      .populate('members.user', 'name email avatar college skills preferredRoles availability');

    res.status(200).json({
      success: true,
      team: updatedTeam,
      message: 'Member removed successfully',
    });
  } catch (error) {
    next(error);
  }
};

// @desc Join team request / auto-join
// @route POST /api/teams/:id/join
// @access Private
const joinTeam = async (req, res, next) => {
  try {
    const team = await Team.findById(req.params.id).populate('competition');
    if (!team) {
      return res.status(404).json({ success: false, message: 'Team not found' });
    }

    const maxCapacity = team.competition?.teamSize?.max || 4;
    if (team.members.length >= maxCapacity) {
      return res.status(400).json({
        success: false,
        message: 'Team has reached its maximum capacity',
      });
    }

    const alreadyMember = team.members.some(
      m => m.user.toString() === req.user._id.toString()
    );
    if (alreadyMember) {
      return res.status(400).json({
        success: false,
        message: 'You are already a member of this team',
      });
    }

    team.members.push({
      user: req.user._id,
      role: 'Member',
      joinedAt: new Date(),
    });

    if (team.members.length >= maxCapacity) {
      team.status = 'full';
    }

    await team.save();

    const updatedTeam = await Team.findById(team._id)
      .populate('leader', 'name email avatar college')
      .populate('competition')
      .populate('members.user', 'name email avatar college skills preferredRoles availability');

    res.status(200).json({
      success: true,
      team: updatedTeam,
      message: 'You have joined the team!',
    });
  } catch (error) {
    next(error);
  }
};

// @desc Get skill-gap analysis for a team
// @route GET /api/teams/:id/skill-gap
// @access Private
const getTeamSkillGap = async (req, res, next) => {
  try {
    const team = await Team.findById(req.params.id)
      .populate('competition')
      .populate('members.user', 'name email avatar skills');

    if (!team) {
      return res.status(404).json({ success: false, message: 'Team not found' });
    }

    if (!team.competition) {
      return res.status(400).json({
        success: false,
        message: 'Team is not associated with a valid competition',
      });
    }

    const analysis = analyzeSkillGap(
      team.competition.requiredSkills || [],
      team.members || []
    );

    res.status(200).json({
      success: true,
      team: {
        _id: team._id,
        name: team.name,
        competition: team.competition,
        memberCount: team.members.length,
      },
      analysis,
    });
  } catch (error) {
    next(error);
  }
};

// @desc Get recommended teammates for a team
// @route GET /api/teams/:id/recommendations
// @access Private
const getTeammateRecommendations = async (req, res, next) => {
  try {
    const team = await Team.findById(req.params.id)
      .populate('competition')
      .populate('members.user');

    if (!team) {
      return res.status(404).json({ success: false, message: 'Team not found' });
    }

    if (!team.competition) {
      return res.status(400).json({
        success: false,
        message: 'Team is not associated with a valid competition',
      });
    }

    // Find all users who are already in the team
    const memberUserIds = team.members.map(m => m.user?._id || m.user).filter(Boolean);

    // Find all pending invitations for this team
    const pendingInvitations = await Invitation.find({
      team: team._id,
      status: 'pending',
    }).select('invitee');

    const pendingUserIds = pendingInvitations.map(inv => inv.invitee);

    // Excluded users: current members + pending invitees + self
    const excludedUserIds = [
      ...memberUserIds,
      ...pendingUserIds,
      req.user._id,
    ];

    // Fetch candidate students
    const candidates = await User.find({ role: 'student' }).select('-password');

    // Extract filters from query params
    const filters = {
      role: req.query.role || '',
      availability: req.query.availability || '',
      minScore: req.query.minScore || 0,
    };

    const recommendations = rankTeammates({
      team,
      competition: team.competition,
      candidates,
      excludedUserIds,
      filters,
    });

    res.status(200).json({
      success: true,
      count: recommendations.length,
      team: {
        _id: team._id,
        name: team.name,
        competitionTitle: team.competition.title,
        currentMembersCount: team.members.length,
        maxCapacity: team.competition.teamSize?.max || 4,
      },
      recommendations,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createTeam,
  getMyTeams,
  getTeamById,
  updateTeam,
  deleteTeam,
  addMember,
  removeMember,
  joinTeam,
  getTeamSkillGap,
  getTeammateRecommendations,
};
