const Template = require('../models/Template');
const { asyncHandler, AppError } = require('../utils/index');

// @desc  Get all templates
// @route GET /api/templates
const getTemplates = asyncHandler(async (req, res) => {
  const { category, search, page = 1, limit = 20 } = req.query;

  const query = { isActive: true };
  if (category && category !== 'all') query.category = category;
  if (search) query.$text = { $search: search };

  const skip = (parseInt(page) - 1) * parseInt(limit);

  const [templates, total] = await Promise.all([
    Template.find(query)
      .sort('-usageCount -createdAt')
      .skip(skip)
      .limit(parseInt(limit))
      .select('-sections.defaultContent -colorThemes'), // lighter payload for list view
    Template.countDocuments(query),
  ]);

  res.json({ success: true, count: templates.length, total, page: parseInt(page), templates });
});

// @desc  Get single template
// @route GET /api/templates/:id
const getTemplate = asyncHandler(async (req, res) => {
  const filter = { isActive: true };

  // Support both MongoDB ObjectId and slug
  if (req.params.id.match(/^[a-f\d]{24}$/i)) {
    filter._id = req.params.id;
  } else {
    filter.slug = req.params.id;
  }

  const template = await Template.findOne(filter);
  if (!template) throw new AppError('Template not found.', 404);

  // Increment usage count in background (fire and forget)
  Template.findByIdAndUpdate(template._id, { $inc: { usageCount: 1 } }).exec();

  res.json({ success: true, template });
});

module.exports = { getTemplates, getTemplate };
