import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  GitCompare,
  TrendingUp,
  TrendingDown,
  CheckCircle,
  AlertCircle,
  Code
} from 'lucide-react';
import api from '../utils/api';
import GlassCard from '../components/ui/GlassCard';
import LoadingSkeleton from '../components/ui/LoadingSkeleton';

const CompareResumes = () => {
  const [searchParams] = useSearchParams();
  const reportId1 = searchParams.get('reportId1');
  const reportId2 = searchParams.get('reportId2');

  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchComparison = async () => {
      if (!reportId1 || !reportId2) {
        setError('Missing report IDs for comparison.');
        setLoading(false);
        return;
      }

      try {
        const res = await api.post('/resumes/compare', { reportId1, reportId2 });
        if (res.data.success) {
          setData(res.data.data);
        }
      } catch (err) {
        console.error('Error fetching comparison:', err);
        setError('Failed to fetch resume comparison data.');
      } finally {
        setLoading(false);
      }
    };

    fetchComparison();
  }, [reportId1, reportId2]);

  if (loading) {
    return (
      <div className="flex flex-col gap-6 w-full py-8">
        <LoadingSkeleton height="h-10 w-48" />
        <LoadingSkeleton height="h-96" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex flex-col gap-4 max-w-md mx-auto py-16 text-center items-center">
        <AlertCircle className="h-12 w-12 text-red-500" />
        <p className="text-sm font-bold text-slate-800 dark:text-white">{error || 'Something went wrong.'}</p>
        <Link to="/history">
          <button className="px-5 py-2.5 bg-slate-800 hover:bg-slate-900 text-white rounded-xl text-xs font-bold transition-all">
            Back to History
          </button>
        </Link>
      </div>
    );
  }

  const { resume1, resume2 } = data;
  const scoreDiff = resume2.score - resume1.score;

  const compareCategories = [
    { key: 'personalInfo', label: 'Contact Details' },
    { key: 'education', label: 'Education Section' },
    { key: 'skills', label: 'Technical Skills' },
    { key: 'experience', label: 'Work Experience' },
    { key: 'projects', label: 'Projects Section' },
    { key: 'formatting', label: 'ATS Formatting' },
    { key: 'keywordMatch', label: 'Keyword Matching' },
    { key: 'grammar', label: 'Grammar & Style' }
  ];

  return (
    <div className="flex flex-col gap-8 w-full">
      {/* Header Navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100 dark:border-darkBg-border pb-4">
        <div className="flex flex-col gap-1.5">
          <Link to="/history" className="inline-flex items-center gap-1.5 text-slate-400 hover:text-slate-800 dark:hover:text-white transition-colors text-xs font-bold mb-1">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to History
          </Link>
          <h1 className="text-3xl font-black text-slate-800 dark:text-white font-sans tracking-tight flex items-center gap-2.5">
            <GitCompare className="h-7 w-7 text-emerald-500" /> Resume Comparison
          </h1>
        </div>

        {/* Delta display */}
        <div className="flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 font-extrabold text-sm">
          {scoreDiff >= 0 ? (
            <>
              <TrendingUp className="h-4.5 w-4.5" /> Score Improvement: +{scoreDiff} pts
            </>
          ) : (
            <>
              <TrendingDown className="h-4.5 w-4.5 text-red-500" /> Score Difference: {scoreDiff} pts
            </>
          )}
        </div>
      </div>

      {/* Side-by-Side Summary Cards */}
      <div className="grid md:grid-cols-2 gap-6">
        
        {/* Resume 1 */}
        <GlassCard className="p-6 border border-slate-200/60 dark:border-darkBg-border/60">
          <div className="flex justify-between items-start border-b border-slate-100 dark:border-darkBg-border pb-4 mb-4">
            <div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 dark:bg-darkBg-border text-slate-500 dark:text-slate-400 uppercase tracking-wide">Version A</span>
              <h2 className="text-base font-extrabold text-slate-800 dark:text-white mt-1 truncate max-w-[220px]" title={resume1.filename}>
                {resume1.filename}
              </h2>
            </div>
            <div className="text-right">
              <span className="text-2xl font-black text-slate-800 dark:text-white">{resume1.score}</span>
              <span className="text-xs text-slate-400 block font-semibold">ATS Score</span>
            </div>
          </div>

          <div className="flex flex-col gap-2.5 text-xs text-slate-500 dark:text-slate-400">
            <div>Target Role: <span className="font-semibold text-slate-700 dark:text-slate-200">{resume1.jobRole}</span></div>
            <div>Missing Sections: <span className="font-semibold text-red-500">{resume1.missingSections.join(', ') || 'None'}</span></div>
            <div>Grammar Issues: <span className="font-semibold text-slate-700 dark:text-slate-200">{resume1.grammarErrorsCount} flagged</span></div>
            <div>Spelling Typos: <span className="font-semibold text-red-500">{resume1.typosCount} flagged</span></div>
          </div>
        </GlassCard>

        {/* Resume 2 */}
        <GlassCard className="p-6 border border-emerald-500/15 bg-gradient-to-br from-emerald-500/5 to-teal-400/5">
          <div className="flex justify-between items-start border-b border-slate-100 dark:border-darkBg-border pb-4 mb-4">
            <div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-500 uppercase tracking-wide">Version B (Latest)</span>
              <h2 className="text-base font-extrabold text-slate-800 dark:text-white mt-1 truncate max-w-[220px]" title={resume2.filename}>
                {resume2.filename}
              </h2>
            </div>
            <div className="text-right">
              <span className="text-2xl font-black text-emerald-500">{resume2.score}</span>
              <span className="text-xs text-slate-400 block font-semibold">ATS Score</span>
            </div>
          </div>

          <div className="flex flex-col gap-2.5 text-xs text-slate-500 dark:text-slate-400">
            <div>Target Role: <span className="font-semibold text-slate-700 dark:text-slate-200">{resume2.jobRole}</span></div>
            <div>Missing Sections: <span className="font-semibold text-emerald-500">{resume2.missingSections.join(', ') || 'None'}</span></div>
            <div>Grammar Issues: <span className="font-semibold text-slate-700 dark:text-slate-200">{resume2.grammarErrorsCount} flagged</span></div>
            <div>Spelling Typos: <span className="font-semibold text-emerald-500">{resume2.typosCount} flagged</span></div>
          </div>
        </GlassCard>

      </div>

      {/* Grid for detailed comparisons */}
      <GlassCard className="p-6 sm:p-8">
        <h3 className="text-base font-extrabold text-slate-800 dark:text-white border-b border-slate-100 dark:border-darkBg-border pb-4 mb-6">
          Section Scores Comparison
        </h3>
        
        {/* Scores Table */}
        <div className="flex flex-col gap-6 w-full">
          {compareCategories.map((cat, i) => {
            const score1 = resume1.sectionScores[cat.key] || 0;
            const score2 = resume2.sectionScores[cat.key] || 0;
            const delta = score2 - score1;

            return (
              <div key={i} className="grid grid-cols-3 sm:grid-cols-4 items-center gap-4 border-b border-slate-50 dark:border-darkBg-border/20 pb-4 last:border-0 last:pb-0">
                <span className="col-span-1 text-xs font-bold text-slate-600 dark:text-slate-300">
                  {cat.label}
                </span>

                <div className="col-span-1 flex flex-col gap-1.5">
                  <div className="flex justify-between items-center text-[10px] text-slate-400 font-bold">
                    <span>A: {score1}%</span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 dark:bg-darkBg-border rounded-full overflow-hidden">
                    <div className="h-full bg-slate-400 rounded-full" style={{ width: `${score1}%` }} />
                  </div>
                </div>

                <div className="col-span-1 flex flex-col gap-1.5">
                  <div className="flex justify-between items-center text-[10px] text-emerald-500 font-bold">
                    <span>B: {score2}%</span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 dark:bg-darkBg-border rounded-full overflow-hidden">
                    <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${score2}%` }} />
                  </div>
                </div>

                <div className="hidden sm:block col-span-1 text-right">
                  <span className={`
                    text-xs font-black px-2 py-0.5 rounded
                    ${delta > 0 ? 'bg-emerald-500/10 text-emerald-500' : delta < 0 ? 'bg-red-500/10 text-red-500' : 'bg-slate-100 dark:bg-darkBg-border text-slate-400'}
                  `}>
                    {delta > 0 ? `+${delta}%` : `${delta}%`}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </GlassCard>

      {/* Keywords Comparison Lists */}
      <div className="grid md:grid-cols-2 gap-6">
        
        {/* Keywords Matched in version B but missing in A */}
        <GlassCard className="p-6">
          <h3 className="text-sm font-extrabold text-slate-800 dark:text-white border-b border-slate-100 dark:border-darkBg-border pb-3 mb-4 flex items-center gap-1.5">
            <CheckCircle className="h-4.5 w-4.5 text-emerald-500" /> Keywords Added in Latest Scan
          </h3>
          
          {(() => {
            const addedKws = resume2.keywordMatch.matched.filter(kw => !resume1.keywordMatch.matched.includes(kw));
            if (addedKws.length === 0) {
              return <p className="text-xs text-slate-400 italic py-2">No new job role keywords were matched in the latest version.</p>;
            }
            return (
              <div className="flex flex-wrap gap-2">
                {addedKws.map((kw, i) => (
                  <span key={i} className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/10">
                    {kw}
                  </span>
                ))}
              </div>
            );
          })()}
        </GlassCard>

        {/* Keywords still missing in both */}
        <GlassCard className="p-6">
          <h3 className="text-sm font-extrabold text-slate-800 dark:text-white border-b border-slate-100 dark:border-darkBg-border pb-3 mb-4 flex items-center gap-1.5">
            <Code className="h-4.5 w-4.5 text-red-500" /> Keywords Still Missing
          </h3>

          {(() => {
            const stillMissing = resume2.keywordMatch.missing;
            if (stillMissing.length === 0) {
              return <p className="text-xs text-emerald-500 font-semibold py-2">Awesome! You have matched all required keywords.</p>;
            }
            return (
              <div className="flex flex-wrap gap-2">
                {stillMissing.map((kw, i) => (
                  <span key={i} className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-red-500/10 text-red-500 border border-red-500/10">
                    {kw}
                  </span>
                ))}
              </div>
            );
          })()}
        </GlassCard>

      </div>
    </div>
  );
};

export default CompareResumes;
