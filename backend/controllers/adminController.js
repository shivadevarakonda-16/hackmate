const User = require('../models/User');
const Competition = require('../models/Competition');
const Team = require('../models/Team');
const Invitation = require('../models/Invitation');

// @desc Get platform statistics for Admin Dashboard
// @route GET /api/admin/stats
// @access Private/Admin
const getAdminStats = async (req, res, next) => {
  try {
    const [
      totalStudents,
      totalTeams,
      totalCompetitions,
      totalInvitations,
      acceptedInvitations,
      rejectedInvitations,
      pendingInvitations,
    ] = await Promise.all([
      User.countDocuments({ role: 'student' }),
      Team.countDocuments(),
      Competition.countDocuments(),
      Invitation.countDocuments(),
      Invitation.countDocuments({ status: 'accepted' }),
      Invitation.countDocuments({ status: 'rejected' }),
      Invitation.countDocuments({ status: 'pending' }),
    ]);

    const acceptanceRate = totalInvitations > 0
      ? Math.round((acceptedInvitations / totalInvitations) * 100)
      : 0;

    // Skill distribution across competitions
    const competitions = await Competition.find().select('requiredSkills domain');
    const skillCountMap = {};
    const domainCountMap = {};

    competitions.forEach(comp => {
      // Domains
      const domain = comp.domain || 'Other';
      domainCountMap[domain] = (domainCountMap[domain] || 0) + 1;

      // Skills
      (comp.requiredSkills || []).forEach(skill => {
        skillCountMap[skill] = (skillCountMap[skill] || 0) + 1;
      });
    });

    const topSkills = Object.entries(skillCountMap)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);

    const domainDistribution = Object.entries(domainCountMap)
      .map(([domain, count]) => ({ domain, count }))
      .sort((a, b) => b.count - a.count);

    // Recent activity
    const recentStudents = await User.find({ role: 'student' })
      .select('name email college branch createdAt skills')
      .sort({ createdAt: -1 })
      .limit(5);

    const recentTeams = await Team.find()
      .populate('leader', 'name email avatar')
      .populate('competition', 'title')
      .sort({ createdAt: -1 })
      .limit(5);

    const recentInvitations = await Invitation.find()
      .populate('inviter', 'name email')
      .populate('invitee', 'name email')
      .populate('team', 'name')
      .populate('competition', 'title')
      .sort({ createdAt: -1 })
      .limit(10);

    res.status(200).json({
      success: true,
      stats: {
        totalStudents,
        totalTeams,
        totalCompetitions,
        totalInvitations,
        acceptedInvitations,
        rejectedInvitations,
        pendingInvitations,
        acceptanceRate,
      },
      topSkills,
      domainDistribution,
      recentStudents,
      recentTeams,
      recentInvitations,
    });
  } catch (error) {
    next(error);
  }
};

// @desc Get all invitations (admin review)
// @route GET /api/admin/invitations
// @access Private/Admin
const getAllInvitations = async (req, res, next) => {
  try {
    const invitations = await Invitation.find()
      .populate('inviter', 'name email college')
      .populate('invitee', 'name email college skills')
      .populate('team', 'name')
      .populate('competition', 'title domain')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: invitations.length,
      invitations,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAdminStats,
  getAllInvitations,
};
