const JobRole = require('../models/JobRole');

// Predefined seed data for job roles and keywords
const DEFAULT_ROLES = [
  {
    title: 'Frontend Developer',
    description: 'Specializes in user interfaces, client-side rendering, and interactive web pages.',
    keywords: ['react', 'javascript', 'html', 'css', 'typescript', 'redux', 'tailwind', 'sass', 'webpack', 'git', 'vite', 'npm', 'responsive design', 'browser api', 'testing', 'jest'],
    suggestedKeywords: ['next.js', 'vue.js', 'angular', 'graphql', 'figma', 'material-ui', 'seo', 'accessibility', 'a11y', 'performance optimization']
  },
  {
    title: 'Backend Developer',
    description: 'Responsible for server-side logic, database interactions, API integrations, and architecture.',
    keywords: ['node.js', 'express', 'mongodb', 'mongoose', 'sql', 'postgres', 'postgresql', 'rest api', 'apis', 'javascript', 'git', 'docker', 'mvc', 'json', 'jwt', 'security'],
    suggestedKeywords: ['redis', 'graphql', 'aws', 'kubernetes', 'typescript', 'serverless', 'microservices', 'cicd', 'jenkins', 'nginx']
  },
  {
    title: 'Full Stack Developer',
    description: 'Expertise in both frontend client-side technologies and backend server-side modules.',
    keywords: ['react', 'node.js', 'express', 'mongodb', 'javascript', 'html', 'css', 'typescript', 'rest api', 'git', 'sql', 'database', 'apis', 'tailwind', 'jwt', 'docker'],
    suggestedKeywords: ['next.js', 'redux', 'aws', 'graphql', 'microservices', 'cicd', 'jest', 'kubernetes', 'redis', 'cloud']
  },
  {
    title: 'Java Developer',
    description: 'Focussed on enterprise applications, object-oriented systems, and Spring frameworks.',
    keywords: ['java', 'spring boot', 'spring', 'hibernate', 'mvc', 'sql', 'mysql', 'maven', 'gradle', 'git', 'rest api', 'oop', 'microservices', 'multithreading', 'junit', 'data structures'],
    suggestedKeywords: ['docker', 'aws', 'kubernetes', 'jenkins', 'jpa', 'security', 'oracle', 'kafka', 'redis', 'cloud']
  },
  {
    title: 'Python Developer',
    description: 'Focussed on script automations, backend services, web applications, and analytics pipelines.',
    keywords: ['python', 'django', 'flask', 'fastapi', 'sql', 'postgresql', 'git', 'rest api', 'apis', 'oop', 'numpy', 'pandas', 'unittest', 'pytest', 'scripting', 'json'],
    suggestedKeywords: ['docker', 'aws', 'celery', 'redis', 'scikit-learn', 'graphql', 'mongodb', 'airflow', 'etl', 'machine learning']
  },
  {
    title: 'Data Analyst',
    description: 'Gathers, cleans, and studies data sets to help solve problems and guide business decisions.',
    keywords: ['python', 'sql', 'pandas', 'numpy', 'excel', 'tableau', 'power bi', 'data visualization', 'statistics', 'matplotlib', 'seaborn', 'cleaning', 'etl', 'reporting', 'databases', 'analytics'],
    suggestedKeywords: ['r', 'jupyter', 'probability', 'machine learning', 'predictive modeling', 'mysql', 'bigquery', 'snowflake', 'spark', 'kpis']
  },
  {
    title: 'Machine Learning Engineer',
    description: 'Designs and builds algorithms, models, and architectures to analyze data and predict outcomes.',
    keywords: ['python', 'machine learning', 'deep learning', 'scikit-learn', 'tensorflow', 'pytorch', 'pandas', 'numpy', 'sql', 'git', 'nlp', 'statistics', 'data structures', 'algorithms', 'linear algebra', 'models'],
    suggestedKeywords: ['docker', 'aws', 'keras', 'opencv', 'mlops', 'gpu', 'huggingface', 'spark', 'hadoop', 'jupyter']
  },
  {
    title: 'Cyber Security Specialist',
    description: 'Secures information systems, monitors networks, designs firewalls, and assesses vulnerabilities.',
    keywords: ['security', 'network', 'firewall', 'linux', 'vulnerability', 'cryptography', 'penetration testing', 'cyber security', 'incident response', 'risk assessment', 'routing', 'dns', 'wireshark', 'siem', 'owasp', 'compliance'],
    suggestedKeywords: ['python', 'aws', 'bash', 'kali linux', 'cissp', 'ceh', 'audit', 'threat intelligence', 'soc', 'iam']
  },
  {
    title: 'Software Engineer',
    description: 'Generalist engineering focusing on computer science fundamentals, design patterns, and robust code systems.',
    keywords: ['data structures', 'algorithms', 'software engineering', 'git', 'oop', 'system design', 'testing', 'sdlc', 'agile', 'scrum', 'debugging', 'code review', 'problem solving', 'collaboration'],
    suggestedKeywords: ['docker', 'cloud', 'aws', 'cicd', 'microservices', 'sql', 'nosql', 'design patterns']
  }
];

/**
 * @desc    Get all Job Roles
 * @route   GET /api/job-roles
 * @access  Public
 */
const getJobRoles = async (req, res) => {
  try {
    const roles = await JobRole.find({}).sort({ title: 1 });
    return res.json({ success: true, data: roles });
  } catch (error) {
    console.error('Error fetching job roles:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    Seed default job roles
 * @route   POST /api/job-roles/seed
 * @access  Public
 */
const seedJobRoles = async (req, res) => {
  try {
    const count = await JobRole.countDocuments({});
    if (count > 0) {
      return res.json({ success: true, message: 'Job roles already seeded.', count });
    }

    const seeded = await JobRole.insertMany(DEFAULT_ROLES);
    return res.status(201).json({
      success: true,
      message: 'Seeded job roles successfully',
      data: seeded
    });
  } catch (error) {
    console.error('Error seeding job roles:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    Create a new Job Role
 * @route   POST /api/job-roles
 * @access  Private/Admin
 */
const createJobRole = async (req, res) => {
  try {
    const { title, keywords, suggestedKeywords, description } = req.body;

    if (!title || !keywords || !Array.isArray(keywords)) {
      return res.status(400).json({ success: false, message: 'Please provide a title and keywords array.' });
    }

    const roleExists = await JobRole.findOne({ title });
    if (roleExists) {
      return res.status(400).json({ success: false, message: 'Job role already exists.' });
    }

    const role = await JobRole.create({
      title,
      keywords,
      suggestedKeywords: suggestedKeywords || [],
      description: description || ''
    });

    return res.status(201).json({ success: true, data: role });
  } catch (error) {
    console.error('Error creating job role:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    Update a Job Role
 * @route   PUT /api/job-roles/:id
 * @access  Private/Admin
 */
const updateJobRole = async (req, res) => {
  try {
    const role = await JobRole.findById(req.params.id);
    if (!role) {
      return res.status(404).json({ success: false, message: 'Job role not found.' });
    }

    role.title = req.body.title || role.title;
    role.description = req.body.description !== undefined ? req.body.description : role.description;
    role.keywords = req.body.keywords || role.keywords;
    role.suggestedKeywords = req.body.suggestedKeywords || role.suggestedKeywords;

    const updatedRole = await role.save();
    return res.json({ success: true, data: updatedRole });
  } catch (error) {
    console.error('Error updating job role:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    Delete a Job Role
 * @route   DELETE /api/job-roles/:id
 * @access  Private/Admin
 */
const deleteJobRole = async (req, res) => {
  try {
    const role = await JobRole.findById(req.params.id);
    if (!role) {
      return res.status(404).json({ success: false, message: 'Job role not found.' });
    }

    await role.deleteOne();
    return res.json({ success: true, message: 'Job role deleted successfully.' });
  } catch (error) {
    console.error('Error deleting job role:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getJobRoles,
  seedJobRoles,
  createJobRole,
  updateJobRole,
  deleteJobRole
};
