const express = require('express');
const router = express.Router();
const {
  getCompetitions,
  getCompetitionById,
  createCompetition,
  updateCompetition,
  deleteCompetition,
} = require('../controllers/competitionController');
const { protect } = require('../middleware/auth');

router.get('/', getCompetitions);
router.get('/:id', getCompetitionById);
router.post('/', protect, createCompetition);
router.put('/:id', protect, updateCompetition);
router.delete('/:id', protect, deleteCompetition);

module.exports = router;
