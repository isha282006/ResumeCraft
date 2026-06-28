const { analyzeResume } = require('../utils/atsAnalyzer');

const mockResumeText = `
Isha Vishnoi
Email: isha@example.com
Phone: +1 98765 43210
LinkedIn: linkedin.com/in/isha
GitHub: github.com/isha

EDUCATION
Chandigarh University - B.Tech in Computer Science (2024 - 2028)

SKILLS
React, JavaScript, Node.js, Express, MongoDB, Tailwind CSS, Python, C++, SQL

EXPERIENCE
Innovate Tech Solutions - Software Engineer Intern (May 2025 - August 2025)
- Led the development of frontend responsive dashboard widgets.
- Optimized REST API load times by 35% using caching mechanisms.
- Built reusable React components using vanilla CSS and Tailwind.
- Collaborated in an agile scrum environment to deliver weekly increments.

PROJECTS
TaskFlow Planner (React, Node.js, MongoDB)
- Developed a task planning tool with real-time webhooks and user authentication.
- Implemented soft glassmorphic visual designs with responsive styles.

CERTIFICATIONS
AWS Certified Cloud Practitioner

ACHIEVEMENTS
Smart India Hackathon 2025 Winner
`;

// Test execution
const runTest = () => {
  console.log('--- STARTING ATS SCORING ENGINE TEST ---');
  
  // Test with dummy Job Role
  const mockJobRole = {
    title: 'Frontend Developer',
    keywords: ['react', 'javascript', 'html', 'css', 'typescript', 'redux', 'tailwind'],
    suggestedKeywords: ['next.js', 'vue', 'graphql']
  };

  console.log('Running analysis on mock resume text...');
  const result = analyzeResume(mockResumeText, mockJobRole);

  console.log('\n--- ANALYSIS RESULT BREAKDOWN ---');
  console.log(`Overall Score: ${result.score} / 100`);
  console.log('Section Scores:', result.sectionScores);
  console.log('Missing Sections:', result.missingSections);
  console.log('Keyword Analysis Match %:', result.keywordAnalysis.matchPercentage);
  console.log('Matched Keywords:', result.keywordAnalysis.matched);
  console.log('Missing Keywords:', result.keywordAnalysis.missing);
  console.log('Suggested Additions:', result.keywordAnalysis.suggested);
  console.log(`Grammar/Spelling Issues Found: ${result.grammarAnalysis.length}`);
  
  if (result.grammarAnalysis.length > 0) {
    console.log('Sample Observations:');
    result.grammarAnalysis.slice(0, 3).forEach(issue => {
      console.log(`- [${issue.type.toUpperCase()}] ${issue.message}`);
    });
  }

  // Basic assertions
  console.log('\n--- VERIFYING ASSERTIONS ---');
  let failures = 0;

  if (result.score < 50) {
    console.error('❌ FAIL: Score seems too low for a good resume mockup.');
    failures++;
  } else {
    console.log('✅ PASS: Score range looks correct.');
  }

  if (result.missingSections.length > 0) {
    console.error(`❌ FAIL: Detected missing sections when all are present: ${result.missingSections}`);
    failures++;
  } else {
    console.log('✅ PASS: All core sections successfully detected.');
  }

  if (result.keywordAnalysis.matchPercentage < 50) {
    console.error('❌ FAIL: Keyword match percentage is too low for the provided skills list.');
    failures++;
  } else {
    console.log('✅ PASS: Keyword density scanner matches technical items correctly.');
  }

  if (failures === 0) {
    console.log('\n🎉 ALL Scoring Engine Tests Passed Successfully!');
    process.exit(0);
  } else {
    console.error(`\n❌ Tests completed with ${failures} failure(s).`);
    process.exit(1);
  }
};

runTest();
