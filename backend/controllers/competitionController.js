const Competition = require('../models/Competition');
const Team = require('../models/Team');

// @desc Get all competitions
// @route GET /api/competitions
// @access Public / Private
const getCompetitions = async (req, res, next) => {
  try {
    const { search, domain, skill } = req.query;
    const query = {};

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { organizer: { $regex: search, $options: 'i' } },
      ];
    }

    if (domain && domain !== 'All') {
      query.domain = { $regex: domain, $options: 'i' };
    }

    if (skill) {
      query.requiredSkills = { $regex: skill, $options: 'i' };
    }

    const competitions = await Competition.find(query).sort({ deadline: 1 });

    // Fetch team counts for each competition
    const competitionsWithCounts = await Promise.all(
      competitions.map(async comp => {
        const teamCount = await Team.countDocuments({ competition: comp._id });
        return {
          ...comp.toObject(),
          teamCount,
        };
      })
    );

    res.status(200).json({
      success: true,
      count: competitionsWithCounts.length,
      competitions: competitionsWithCounts,
    });
  } catch (error) {
    next(error);
  }
};

// @desc Get single competition with registered teams
// @route GET /api/competitions/:id
// @access Public / Private
const getCompetitionById = async (req, res, next) => {
  try {
    const competition = await Competition.findById(req.params.id);
    if (!competition) {
      return res.status(404).json({ success: false, message: 'Competition not found' });
    }

    const teams = await Team.find({ competition: competition._id })
      .populate('leader', 'name avatar email college')
      .populate('members.user', 'name avatar skills preferredRoles');

    res.status(200).json({
      success: true,
      competition,
      teams,
    });
  } catch (error) {
    next(error);
  }
};

// @desc Create a new competition
// @route POST /api/competitions
// @access Private
const createCompetition = async (req, res, next) => {
  try {
    const {
      title,
      description,
      organizer,
      domain,
      tags,
      requiredSkills,
      teamSize,
      deadline,
      prizePool,
      bannerUrl,
    } = req.body;

    if (!title || !description || !deadline) {
      return res.status(400).json({
        success: false,
        message: 'Please provide title, description, and deadline',
      });
    }

    const competition = await Competition.create({
      title,
      description,
      organizer: organizer || 'HackMate Community',
      domain: domain || 'General Tech',
      tags: Array.isArray(tags) ? tags : [],
      requiredSkills: Array.isArray(requiredSkills) ? requiredSkills : [],
      teamSize: teamSize || { min: 2, max: 4 },
      deadline,
      prizePool: prizePool || '₹50,000',
      bannerUrl: bannerUrl || '',
    });

    res.status(201).json({
      success: true,
      competition,
    });
  } catch (error) {
    next(error);
  }
};

// @desc Update competition
// @route PUT /api/competitions/:id
// @access Private
const updateCompetition = async (req, res, next) => {
  try {
    const competition = await Competition.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );

    if (!competition) {
      return res.status(404).json({ success: false, message: 'Competition not found' });
    }

    res.status(200).json({ success: true, competition });
  } catch (error) {
    next(error);
  }
};

// @desc Delete competition
// @route DELETE /api/competitions/:id
// @access Private
const deleteCompetition = async (req, res, next) => {
  try {
    const competition = await Competition.findByIdAndDelete(req.params.id);
    if (!competition) {
      return res.status(404).json({ success: false, message: 'Competition not found' });
    }

    // Also clean up associated teams
    await Team.deleteMany({ competition: req.params.id });

    res.status(200).json({
      success: true,
      message: 'Competition and associated teams removed successfully',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCompetitions,
  getCompetitionById,
  createCompetition,
  updateCompetition,
  deleteCompetition,
};
