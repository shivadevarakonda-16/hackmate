const express = require('express');
const router = express.Router();
const {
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
} = require('../controllers/teamController');
const { protect } = require('../middleware/auth');

router.post('/', protect, createTeam);
router.get('/my', protect, getMyTeams);
router.get('/:id', protect, getTeamById);
router.put('/:id', protect, updateTeam);
router.delete('/:id', protect, deleteTeam);

router.post('/:id/members', protect, addMember);
router.delete('/:id/members/:userId', protect, removeMember);
router.post('/:id/join', protect, joinTeam);

router.get('/:id/skill-gap', protect, getTeamSkillGap);
router.get('/:id/recommendations', protect, getTeammateRecommendations);

module.exports = router;
