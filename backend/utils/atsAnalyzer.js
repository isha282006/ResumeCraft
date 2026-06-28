const dictionarySet = require('./dictionary');

/**
 * Standard Action Verbs list for resumes
 */
const ACTION_VERBS = [
  'led', 'developed', 'designed', 'implemented', 'optimized', 'built', 'created',
  'increased', 'reduced', 'delivered', 'coordinated', 'analyzed', 'managed',
  'structured', 'formulated', 'engineered', 'spearheaded', 'automated', 'integrated',
  'directed', 'facilitated', 'executed', 'formulated', 'launched', 'overhauled',
  'maximized', 'monitored', 'strengthened', 'improved', 'pioneered', 'solved'
];

/**
 * Weak/passive phrases to flag
 */
const WEAK_PHRASES = [
  { phrase: 'was responsible for', suggestion: 'Use an active verb (e.g. "Led", "Managed")' },
  { phrase: 'worked on', suggestion: 'Use action-oriented verbs (e.g. "Developed", "Engineered")' },
  { phrase: 'assisted in', suggestion: 'Specify your exact contribution with a strong verb' },
  { phrase: 'helped with', suggestion: 'Explain what you built or coordinated' },
  { phrase: 'duties included', suggestion: 'Focus on achievements rather than tasks' }
];

/**
 * ATS Resume Analyzer Engine
 * @param {string} text - Plain text extracted from PDF
 * @param {Object} jobRole - Predefined JobRole document containing keywords
 */
function analyzeResume(text, jobRole = null) {
  if (!text) {
    return {
      score: 0,
      sectionScores: { personalInfo: 0, education: 0, skills: 0, projects: 0, experience: 0, formatting: 0, keywordMatch: 0, grammar: 0 },
      missingSections: [],
      keywordAnalysis: { matched: [], missing: [], matchPercentage: 0, suggested: [] },
      grammarAnalysis: []
    };
  }

  const normalizedText = text.toLowerCase();
  const lines = text.split(/\r?\n/).map(line => line.trim()).filter(line => line.length > 0);
  
  // 1. Personal Info Score (Max 10 pts)
  let personalInfoScore = 0;
  const hasEmail = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/.test(text);
  const hasPhone = /(\+?\d{1,4}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/.test(text);
  const hasLinkedIn = /linkedin\.com/i.test(text);
  const hasGitHub = /github\.com/i.test(text);
  
  // Name detection heuristic: check if the first 3 lines contain capitalized words
  let hasName = false;
  for (let i = 0; i < Math.min(3, lines.length); i++) {
    if (/^[A-Z][a-z]+(\s+[A-Z][a-z]+)+$/.test(lines[i])) {
      hasName = true;
      break;
    }
  }
  // Alternate name heuristic: check if line is 2-4 words long and mostly uppercase letters
  if (!hasName && lines.length > 0) {
    const firstLine = lines[0];
    const wordCount = firstLine.split(/\s+/).length;
    if (wordCount >= 2 && wordCount <= 4 && /^[A-Z][A-Za-z\s]+$/.test(firstLine)) {
      hasName = true;
    }
  }

  if (hasName) personalInfoScore += 2;
  if (hasEmail) personalInfoScore += 3;
  if (hasPhone) personalInfoScore += 2;
  if (hasLinkedIn) personalInfoScore += 2;
  if (hasGitHub) personalInfoScore += 1;

  // 2. Sections Score (Max 25 pts)
  // Check presence of core sections (Education, Skills, Experience, Projects, Certifications, Achievements)
  let sectionScore = 0;
  const missingSections = [];
  
  const sectionsToCheck = [
    { name: 'Education', patterns: [/education/i, /academic/i, /qualification/i], points: 5 },
    { name: 'Skills', patterns: [/skills/i, /technical skills/i, /expertise/i, /technologies/i], points: 5 },
    { name: 'Experience', patterns: [/experience/i, /employment/i, /work history/i, /professional background/i], points: 5 },
    { name: 'Projects', patterns: [/projects/i, /academic projects/i, /personal projects/i], points: 5 },
    { name: 'Certifications', patterns: [/certifications/i, /certificates/i, /licenses/i], points: 3 },
    { name: 'Achievements', patterns: [/achievements/i, /awards/i, /honors/i], points: 2 }
  ];

  sectionsToCheck.forEach(sec => {
    let found = false;
    for (const line of lines) {
      if (line.length < 30) { // Sections headers are usually short lines
        if (sec.patterns.some(p => p.test(line))) {
          found = true;
          break;
        }
      }
    }
    if (found) {
      sectionScore += sec.points;
    } else {
      missingSections.push(sec.name);
    }
  });

  // Calculate separate educational / skills / experience / projects components
  const educationScore = normalizedText.includes('education') || normalizedText.includes('academic') ? 5 : 0;
  const skillsScore = normalizedText.includes('skills') || normalizedText.includes('expertise') ? 5 : 0;
  const experienceScore = normalizedText.includes('experience') || normalizedText.includes('employment') ? 5 : 0;
  const projectsScore = normalizedText.includes('projects') ? 5 : 0;

  // 3. Formatting & Structure Score (Max 20 pts)
  let formattingScore = 0;
  
  // Word count check (ideal: 300 - 800 words)
  const words = text.split(/\s+/).filter(w => w.length > 0);
  const wordCount = words.length;
  let wordCountScore = 0;
  if (wordCount >= 300 && wordCount <= 800) {
    wordCountScore = 8; // Optimal length
  } else if ((wordCount >= 200 && wordCount < 300) || (wordCount > 800 && wordCount <= 1100)) {
    wordCountScore = 5;
  } else if (wordCount > 0) {
    wordCountScore = 2;
  }
  formattingScore += wordCountScore;

  // Bullet points density (ideal: at least 10 lines beginning with bullet characters or dashes)
  const bulletLines = lines.filter(line => /^[•\-\*]\s+/.test(line));
  let bulletScore = 0;
  if (bulletLines.length >= 12) {
    bulletScore = 6;
  } else if (bulletLines.length >= 6) {
    bulletScore = 4;
  } else if (bulletLines.length > 0) {
    bulletScore = 2;
  }
  formattingScore += bulletScore;

  // Action verbs usage
  let actionVerbCount = 0;
  const uniqueActionVerbsFound = [];
  ACTION_VERBS.forEach(verb => {
    const regex = new RegExp(`\\b${verb}\\b`, 'i');
    if (regex.test(normalizedText)) {
      actionVerbCount++;
      uniqueActionVerbsFound.push(verb);
    }
  });
  let actionVerbScore = 0;
  if (actionVerbCount >= 8) {
    actionVerbScore = 6;
  } else if (actionVerbCount >= 4) {
    actionVerbScore = 4;
  } else if (actionVerbCount > 0) {
    actionVerbScore = 2;
  }
  formattingScore += actionVerbScore;

  // 4. Grammar & Quality Checks (Max 20 pts)
  const grammarAnalysis = [];
  let grammarScore = 20;

  // Rule 4.1: Spacing Check (multiple spaces)
  const doubleSpacesCount = (text.match(/[^\S\r\n]{3,}/g) || []).length; // Match spaces but not newlines
  if (doubleSpacesCount > 0) {
    const penalty = Math.min(4, doubleSpacesCount);
    grammarScore -= penalty;
    grammarAnalysis.push({
      type: 'extra_spaces',
      message: `Found ${doubleSpacesCount} instances of excessive spacing (3+ spaces).`,
      context: 'Formatting inconsistency',
      suggestion: 'Remove consecutive spaces and replace with a single space.'
    });
  }

  // Rule 4.2: Repeated words check (consecutive identical words)
  const repeatedWordsRegex = /\b([a-zA-Z]+)\s+\1\b/gi;
  let repeatedMatch;
  let repeatedCount = 0;
  while ((repeatedMatch = repeatedWordsRegex.exec(text)) !== null) {
    repeatedCount++;
    if (repeatedCount <= 5) {
      grammarAnalysis.push({
        type: 'repeated_words',
        message: `Repeated word: "${repeatedMatch[1]} ${repeatedMatch[1]}".`,
        context: `"...${text.substring(Math.max(0, repeatedMatch.index - 15), Math.min(text.length, repeatedMatch.index + 25))}..."`,
        suggestion: `Remove the duplicate word.`
      });
    }
  }
  if (repeatedCount > 0) {
    grammarScore -= Math.min(4, repeatedCount * 2);
  }

  // Rule 4.3: Weak action verbs / Passive voice phrases
  let weakPhrasesCount = 0;
  WEAK_PHRASES.forEach(item => {
    const regex = new RegExp(`\\b${item.phrase}\\b`, 'gi');
    let match;
    while ((match = regex.exec(text)) !== null) {
      weakPhrasesCount++;
      if (weakPhrasesCount <= 4) {
        grammarAnalysis.push({
          type: 'passive_voice',
          message: `Weak phrase used: "${item.phrase}".`,
          context: `"...${text.substring(Math.max(0, match.index - 15), Math.min(text.length, match.index + 25))}..."`,
          suggestion: item.suggestion
        });
      }
    }
  });
  if (weakPhrasesCount > 0) {
    grammarScore -= Math.min(4, weakPhrasesCount);
  }

  // Rule 4.4: Simple Typo Check using our dictionary
  // Filter tokens: only words (letters only), length > 2
  // We ignore capitalized words to avoid flagging names, cities, universities (which won't be in our dict).
  let typoCount = 0;
  const ignoredCapitalizedWords = new Set();
  const rawWords = text.match(/\b[a-zA-Z']+\b/g) || [];
  
  const potentialTypos = [];
  rawWords.forEach(word => {
    // If word starts with capital letter, we skip it to reduce false positives for proper nouns
    if (word[0] === word[0].toUpperCase()) {
      ignoredCapitalizedWords.add(word);
      return;
    }

    const cleanedWord = word.toLowerCase();
    // Check if word is in our dictionary
    if (!dictionarySet.has(cleanedWord)) {
      potentialTypos.push(word);
    }
  });

  const uniqueTypos = [...new Set(potentialTypos)];
  if (uniqueTypos.length > 0) {
    const penalty = Math.min(8, uniqueTypos.length);
    grammarScore -= penalty;
    uniqueTypos.slice(0, 5).forEach(typo => {
      grammarAnalysis.push({
        type: 'typo',
        message: `Potential typo found: "${typo}".`,
        context: `Verification against dictionary failed.`,
        suggestion: 'Verify spelling or add to custom technical glossary.'
      });
    });
    if (uniqueTypos.length > 5) {
      grammarAnalysis.push({
        type: 'typo',
        message: `Found ${uniqueTypos.length - 5} other potential spelling errors.`,
        context: 'Offline Dictionary spellcheck',
        suggestion: 'Perform a comprehensive proofreading of all lowercase technical terms.'
      });
    }
  }

  grammarScore = Math.max(0, grammarScore);

  // 5. Keyword Matching Score (Max 25 pts)
  let keywordMatchScore = 15; // Default score if no role selected
  let matchedKeywords = [];
  let missingKeywords = [];
  let matchPercentage = 0;
  let suggestedKeywords = [];

  if (jobRole) {
    const mandatoryList = jobRole.keywords || [];
    const suggestionList = jobRole.suggestedKeywords || [];
    
    mandatoryList.forEach(keyword => {
      const escapedKeyword = keyword.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
      const regex = new RegExp(`\\b${escapedKeyword}\\b`, 'i');
      if (regex.test(normalizedText)) {
        matchedKeywords.push(keyword);
      } else {
        missingKeywords.push(keyword);
      }
    });

    suggestionList.forEach(keyword => {
      const escapedKeyword = keyword.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
      const regex = new RegExp(`\\b${escapedKeyword}\\b`, 'i');
      if (!regex.test(normalizedText)) {
        suggestedKeywords.push(keyword);
      }
    });

    if (mandatoryList.length > 0) {
      matchPercentage = Math.round((matchedKeywords.length / mandatoryList.length) * 100);
      keywordMatchScore = Math.round((matchedKeywords.length / mandatoryList.length) * 25);
    } else {
      matchPercentage = 100;
      keywordMatchScore = 25;
    }
  }

  // Compile final overall score out of 100
  // Distribution:
  // Personal Info: 10
  // Sections (Education, Skills, Experience, Projects, Certs, Achievements): 25
  // Formatting: 20
  // Grammar: 20
  // Keyword Match: 25
  const overallScore = Math.min(100, personalInfoScore + sectionScore + formattingScore + grammarScore + keywordMatchScore);

  return {
    score: overallScore,
    sectionScores: {
      personalInfo: personalInfoScore * 10, // scale to 100
      education: educationScore * 20, // scale to 100 (5 points max)
      skills: skillsScore * 20, // scale to 100 (5 points max)
      projects: projectsScore * 20, // scale to 100 (5 points max)
      experience: experienceScore * 20, // scale to 100 (5 points max)
      formatting: formattingScore * 5, // scale to 100 (20 points max)
      keywordMatch: Math.round(keywordMatchScore * 4), // scale to 100 (25 points max)
      grammar: grammarScore * 5 // scale to 100 (20 points max)
    },
    missingSections,
    keywordAnalysis: {
      matched: matchedKeywords,
      missing: missingKeywords,
      matchPercentage,
      suggested: suggestedKeywords
    },
    grammarAnalysis
  };
}

module.exports = {
  analyzeResume,
  ACTION_VERBS,
  WEAK_PHRASES
};
