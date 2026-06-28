const Template = require('../models/Template');

const DEFAULT_TEMPLATES = [
  {
    name: 'Professional Slate',
    category: 'professional',
    structure: {
      themeColor: '#1E293B', // Slate
      fontFamily: 'Inter',
      layout: 'traditional',
      sectionsOrder: ['summary', 'experience', 'education', 'skills', 'projects', 'certifications']
    }
  },
  {
    name: 'Modern Emerald',
    category: 'modern',
    structure: {
      themeColor: '#059669', // Emerald
      fontFamily: 'Outfit',
      layout: 'two-column',
      sectionsOrder: ['summary', 'skills', 'experience', 'projects', 'education']
    }
  },
  {
    name: 'Minimal Clean',
    category: 'minimal',
    structure: {
      themeColor: '#000000', // Black
      fontFamily: 'Outfit',
      layout: 'minimalist',
      sectionsOrder: ['experience', 'education', 'skills', 'projects']
    }
  },
  {
    name: 'Corporate Navy',
    category: 'corporate',
    structure: {
      themeColor: '#1E3A8A', // Navy Blue
      fontFamily: 'Inter',
      layout: 'executive',
      sectionsOrder: ['summary', 'experience', 'skills', 'education', 'certifications']
    }
  },
  {
    name: 'Student Tech',
    category: 'student',
    structure: {
      themeColor: '#5B5FFF', // Violet Accent
      fontFamily: 'Outfit',
      layout: 'education-first',
      sectionsOrder: ['education', 'projects', 'skills', 'experience']
    }
  }
];

/**
 * @desc    Get all resume templates
 * @route   GET /api/templates
 * @access  Public
 */
const getTemplates = async (req, res) => {
  try {
    const templates = await Template.find({}).sort({ category: 1 });
    return res.json({ success: true, data: templates });
  } catch (error) {
    console.error('Error fetching templates:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    Seed default resume templates
 * @route   POST /api/templates/seed
 * @access  Public
 */
const seedTemplates = async (req, res) => {
  try {
    const count = await Template.countDocuments({});
    if (count > 0) {
      return res.json({ success: true, message: 'Templates already seeded.', count });
    }

    const seeded = await Template.insertMany(DEFAULT_TEMPLATES);
    return res.status(201).json({
      success: true,
      message: 'Seeded templates successfully',
      data: seeded
    });
  } catch (error) {
    console.error('Error seeding templates:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    Create a new Resume Template
 * @route   POST /api/templates
 * @access  Private/Admin
 */
const createTemplate = async (req, res) => {
  try {
    const { name, category, structure } = req.body;

    if (!name || !category || !structure) {
      return res.status(400).json({ success: false, message: 'Please provide all details (name, category, structure).' });
    }

    const template = await Template.create({ name, category, structure });
    return res.status(201).json({ success: true, data: template });
  } catch (error) {
    console.error('Error creating template:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    Update a Template
 * @route   PUT /api/templates/:id
 * @access  Private/Admin
 */
const updateTemplate = async (req, res) => {
  try {
    const template = await Template.findById(req.params.id);
    if (!template) {
      return res.status(404).json({ success: false, message: 'Template not found.' });
    }

    template.name = req.body.name || template.name;
    template.category = req.body.category || template.category;
    template.structure = req.body.structure || template.structure;

    const updatedTemplate = await template.save();
    return res.json({ success: true, data: updatedTemplate });
  } catch (error) {
    console.error('Error updating template:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    Delete a Template
 * @route   DELETE /api/templates/:id
 * @access  Private/Admin
 */
const deleteTemplate = async (req, res) => {
  try {
    const template = await Template.findById(req.params.id);
    if (!template) {
      return res.status(404).json({ success: false, message: 'Template not found.' });
    }

    await template.deleteOne();
    return res.json({ success: true, message: 'Template deleted successfully.' });
  } catch (error) {
    console.error('Error deleting template:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getTemplates,
  seedTemplates,
  createTemplate,
  updateTemplate,
  deleteTemplate
};
