import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { jsPDF } from 'jspdf';
import {
  UploadCloud,
  FileCheck,
  AlertTriangle,
  Bookmark,
  Sparkles,
  Download,
  AlertCircle,
  CheckCircle,
  HelpCircle,
  RefreshCw,
  FolderOpen
} from 'lucide-react';
import api from '../utils/api';
import GlassCard from '../components/ui/GlassCard';
import Button from '../components/ui/Button';
import LoadingSkeleton from '../components/ui/LoadingSkeleton';
import { ScoreRadial, CategoryBarChart } from '../components/Charts';

const AnalyzeResume = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const reportIdParam = searchParams.get('reportId');

  const fileInputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [jobRoles, setJobRoles] = useState([]);
  const [selectedJobRoleId, setSelectedJobRoleId] = useState('');
  
  // Loading & uploading states
  const [uploading, setUploading] = useState(false);
  const [uploadProgressText, setUploadProgressText] = useState('');
  const [report, setReport] = useState(null);
  const [error, setError] = useState('');
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [pageLoading, setPageLoading] = useState(false);

  // Fetch job roles on load
  useEffect(() => {
    const fetchJobRoles = async () => {
      try {
        const res = await api.get('/job-roles');
        if (res.data.success) {
          setJobRoles(res.data.data);
        }
      } catch (err) {
        console.error('Error fetching job roles:', err);
      }
    };
    fetchJobRoles();
  }, []);

  // Fetch existing report if parameter is present
  useEffect(() => {
    if (reportIdParam) {
      const fetchReport = async () => {
        setPageLoading(true);
        setError('');
        try {
          const res = await api.get(`/reports/${reportIdParam}`);
          if (res.data.success) {
            setReport(res.data.data);
            setIsBookmarked(res.data.data.isBookmarked);
          }
        } catch (err) {
          console.error('Error fetching report:', err);
          setError('Failed to load report. It may have been deleted.');
        } finally {
          setPageLoading(false);
        }
      };
      fetchReport();
    } else {
      setReport(null);
    }
  }, [reportIdParam]);

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const droppedFile = e.dataTransfer.files[0];
    validateAndSetFile(droppedFile);
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    validateAndSetFile(selectedFile);
  };

  const validateAndSetFile = (file) => {
    setError('');
    if (!file) return;

    if (file.type !== 'application/pdf') {
      setError('Unsupported file type. Please select a PDF file.');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('File is too large. Maximum size is 5MB.');
      return;
    }

    setFile(file);
  };

  const triggerUpload = async () => {
    if (!file) {
      setError('Please select or drop a PDF resume file.');
      return;
    }

    setUploading(true);
    setError('');
    
    // Progressive upload text animation
    const progressSteps = [
      'Reading PDF file buffer...',
      'Extracting text characters...',
      'Running rule-based ATS checks...',
      'Scanning tech keyword dictionary...',
      'Validating grammar & double spaces...',
      'Compiling final ATS score report...'
    ];

    let stepIdx = 0;
    setUploadProgressText(progressSteps[stepIdx]);
    
    const progressInterval = setInterval(() => {
      if (stepIdx < progressSteps.length - 1) {
        stepIdx++;
        setUploadProgressText(progressSteps[stepIdx]);
      }
    }, 800);

    try {
      const formData = new FormData();
      formData.append('file', file);
      if (selectedJobRoleId) {
        formData.append('jobRoleId', selectedJobRoleId);
      }

      const res = await api.post('/resumes/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      if (res.data.success) {
        // Redirect to view report
        navigate(`/analyze?reportId=${res.data.data.reportId}`);
        setFile(null);
      }
    } catch (err) {
      console.error('Upload failed:', err);
      setError(err.response?.data?.message || 'Resume upload or analysis failed. Try again.');
    } finally {
      clearInterval(progressInterval);
      setUploading(false);
    }
  };

  const toggleBookmark = async () => {
    if (!report) return;
    try {
      const res = await api.put(`/reports/${report._id}/bookmark`);
      if (res.data.success) {
        setIsBookmarked(res.data.data.isBookmarked);
      }
    } catch (err) {
      console.error('Bookmark error:', err);
    }
  };

  // client-side PDF Report generation with jsPDF
  const downloadPDFReport = () => {
    if (!report) return;

    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });

    const filename = report.resumeId?.filename || 'Resume';
    const roleTitle = report.jobRoleId ? report.jobRoleId.title : 'Generic Tech';

    // Fonts setup
    doc.setFont('Helvetica', 'bold');
    
    // Header banner
    doc.setFillColor(11, 16, 32); // DarkBg color
    doc.rect(0, 0, 210, 40, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(22);
    doc.text('ResumeIQ', 15, 20);
    
    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(16, 185, 129); // Emerald accent
    doc.text('PREMIUM ATS REPORT', 15, 26);

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(11);
    doc.text(`Analyzed on: ${new Date(report.createdAt).toLocaleDateString()}`, 145, 26);

    // Document Info section
    doc.setTextColor(30, 41, 59);
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(14);
    doc.text('Resume Information', 15, 55);

    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(10);
    doc.text(`File Name: ${filename}`, 15, 63);
    doc.text(`Target Job Role: ${roleTitle}`, 15, 69);
    doc.text(`Overall ATS Score: ${report.score} / 100`, 15, 75);

    // Draw lines
    doc.setDrawColor(226, 232, 240);
    doc.line(15, 80, 195, 80);

    // Section scores
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(14);
    doc.text('Score Breakdown', 15, 92);

    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(10);
    let y = 100;
    const scores = [
      { l: 'Contact details info validation', v: report.sectionScores.personalInfo },
      { l: 'Education trigger checks', v: report.sectionScores.education },
      { l: 'Technical skills triggers', v: report.sectionScores.skills },
      { l: 'Experience structures', v: report.sectionScores.experience },
      { l: 'Projects highlights', v: report.sectionScores.projects },
      { l: 'Formatting and lengths', v: report.sectionScores.formatting },
      { l: 'Keyword density matches', v: report.sectionScores.keywordMatch },
      { l: 'Grammar and typos', v: report.sectionScores.grammar }
    ];

    scores.forEach(s => {
      doc.text(s.l, 15, y);
      doc.text(`${s.v}%`, 130, y);
      // Progress Bar
      doc.setFillColor(241, 245, 249);
      doc.rect(145, y - 3, 50, 4, 'F');
      doc.setFillColor(91, 95, 255); // primary color
      doc.rect(145, y - 3, (s.v / 100) * 50, 4, 'F');
      y += 8;
    });

    // Page Break
    doc.addPage();
    
    // Page 2 header
    doc.setFillColor(11, 16, 32);
    doc.rect(0, 0, 210, 20, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(12);
    doc.text('ResumeIQ Analysis Details', 15, 13);

    // Missing sections
    let y2 = 35;
    doc.setTextColor(30, 41, 59);
    doc.setFontSize(14);
    doc.text('Missing Resume Sections', 15, y2);
    y2 += 8;

    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(10);
    if (report.missingSections && report.missingSections.length > 0) {
      report.missingSections.forEach(sec => {
        doc.text(`- Missing Section: ${sec}`, 18, y2);
        y2 += 6;
      });
    } else {
      doc.text('All standard sections (Education, Skills, Experience, Projects, Certifications) detected!', 15, y2);
      y2 += 6;
    }

    y2 += 6;
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(14);
    doc.text('Keyword Density Analysis', 15, y2);
    y2 += 8;

    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(10);
    doc.text(`Match Percentage: ${report.keywordAnalysis.matchPercentage}%`, 15, y2);
    y2 += 6;
    doc.text(`Matched Keywords: ${report.keywordAnalysis.matched.slice(0, 8).join(', ')}${report.keywordAnalysis.matched.length > 8 ? '...' : ''}`, 15, y2);
    y2 += 6;
    
    const missing = report.keywordAnalysis.missing || [];
    doc.text(`Missing Keywords: ${missing.slice(0, 8).join(', ')}${missing.length > 8 ? '...' : ''}`, 15, y2);
    y2 += 12;

    // Grammar & spelling issues
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(14);
    doc.text('Grammar & Formatting Observations', 15, y2);
    y2 += 8;

    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(10);
    const grammarIssues = report.grammarAnalysis || [];
    if (grammarIssues.length > 0) {
      grammarIssues.slice(0, 6).forEach(issue => {
        doc.text(`- [${issue.type.toUpperCase()}] ${issue.message}`, 15, y2);
        y2 += 6;
      });
    } else {
      doc.text('No critical spelling, spacing, or repeated words flagged!', 15, y2);
      y2 += 6;
    }

    // Save PDF
    doc.save(`ResumeIQ_Report_${filename.replace(/\.pdf$/i, '')}.pdf`);
  };

  if (pageLoading) {
    return (
      <div className="flex flex-col gap-6 w-full py-8">
        <LoadingSkeleton height="h-10 w-48" />
        <LoadingSkeleton height="h-96" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8 w-full">
      {/* View/Upload Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-800 dark:text-white font-sans tracking-tight">
            {report ? 'Analysis Results' : 'Analyze Resume'}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {report 
              ? `Reviewing report of ${report.resumeId?.filename}` 
              : 'Upload your resume PDF and choose a target role to check keywords.'
            }
          </p>
        </div>

        {report && (
          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={toggleBookmark}
              icon={Bookmark}
              className={`font-bold ${isBookmarked ? 'bg-amber-500/10 text-amber-500 border-amber-500/30' : ''}`}
            >
              {isBookmarked ? 'Bookmarked' : 'Bookmark'}
            </Button>
            <Button
              variant="primary"
              onClick={downloadPDFReport}
              icon={Download}
              className="font-bold flex items-center gap-1.5"
            >
              Export Report
            </Button>
          </div>
        )}
      </div>

      {error && (
        <div className="px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 text-sm font-semibold flex items-center gap-2">
          <AlertCircle className="h-5 w-5" /> {error}
        </div>
      )}

      {/* RENDER 1: Results Report View */}
      {report ? (
        <div className="grid lg:grid-cols-3 gap-6">
          
          {/* Left panel breakdown */}
          <div className="lg:col-span-2 flex flex-col gap-6">
            
            {/* Score Breakdown details */}
            <GlassCard className="p-6">
              <h2 className="text-base font-extrabold text-slate-800 dark:text-white border-b border-slate-100 dark:border-darkBg-border pb-4 mb-4 flex items-center gap-2">
                <FileCheck className="h-5 w-5 text-emerald-500" /> Scoring Metrics breakdown
              </h2>
              <CategoryBarChart sectionScores={report.sectionScores} />
            </GlassCard>

            {/* Keyword matches */}
            <GlassCard className="p-6">
              <div className="flex justify-between items-center border-b border-slate-100 dark:border-darkBg-border pb-4 mb-4">
                <h2 className="text-base font-extrabold text-slate-800 dark:text-white flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-emerald-500" /> Target Keyword Match
                </h2>
                <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-500">
                  {report.keywordAnalysis.matchPercentage}% match
                </span>
              </div>

              <div className="flex flex-col gap-5">
                {/* Matched */}
                <div>
                  <span className="text-xs font-extrabold text-slate-400 uppercase tracking-wider block mb-2">Matched Keywords ({report.keywordAnalysis.matched.length})</span>
                  {report.keywordAnalysis.matched.length === 0 ? (
                    <span className="text-xs text-slate-400 italic">None matched yet.</span>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {report.keywordAnalysis.matched.map((kw, i) => (
                        <span key={i} className="text-xs font-semibold px-3 py-1 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/10">
                          {kw}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Missing */}
                <div>
                  <span className="text-xs font-extrabold text-slate-400 uppercase tracking-wider block mb-2">Missing Keywords ({report.keywordAnalysis.missing.length})</span>
                  {report.keywordAnalysis.missing.length === 0 ? (
                    <span className="text-xs text-emerald-500 font-semibold">Perfect! No missing keywords detected.</span>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {report.keywordAnalysis.missing.map((kw, i) => (
                        <span key={i} className="text-xs font-semibold px-3 py-1 rounded-lg bg-red-500/10 text-red-500 border border-red-500/10">
                          {kw}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Suggestions */}
                {report.keywordAnalysis.suggested && report.keywordAnalysis.suggested.length > 0 && (
                  <div>
                    <span className="text-xs font-extrabold text-slate-400 uppercase tracking-wider block mb-2">Suggested Skill Additions ({report.keywordAnalysis.suggested.length})</span>
                    <div className="flex flex-wrap gap-2">
                      {report.keywordAnalysis.suggested.map((kw, i) => (
                        <span key={i} className="text-xs font-semibold px-3 py-1 rounded-lg bg-amber-500/10 text-amber-500 border border-amber-500/10">
                          {kw}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </GlassCard>

            {/* Grammar Observations list */}
            <GlassCard className="p-6">
              <h2 className="text-base font-extrabold text-slate-800 dark:text-white border-b border-slate-100 dark:border-darkBg-border pb-4 mb-4 flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-amber-500" /> Style, Grammar & Typos
              </h2>

              {report.grammarAnalysis.length === 0 ? (
                <div className="flex items-center gap-2 text-emerald-500 text-sm font-semibold py-4">
                  <CheckCircle className="h-5 w-5" /> No grammar issues or typos detected in lowercase text!
                </div>
              ) : (
                <div className="flex flex-col gap-4">
                  {report.grammarAnalysis.map((item, idx) => (
                    <div key={idx} className="p-4 rounded-xl border border-slate-100 dark:border-darkBg-border/40 bg-slate-50/50 dark:bg-darkBg-input/50 flex flex-col gap-1.5">
                      <div className="flex justify-between">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${item.type === 'typo' ? 'bg-red-500/10 text-red-500' : 'bg-amber-500/10 text-amber-500'}`}>
                          {item.type.replace('_', ' ')}
                        </span>
                      </div>
                      <p className="text-xs font-bold text-slate-800 dark:text-white mt-1">{item.message}</p>
                      {item.context && <p className="text-[10px] text-slate-400 font-mono italic">Context: {item.context}</p>}
                      <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-1 font-semibold">Suggestion: {item.suggestion}</p>
                    </div>
                  ))}
                </div>
              )}
            </GlassCard>
          </div>

          {/* Right panel: radial gauges & missing sections */}
          <div className="flex flex-col gap-6">
            
            {/* Radial score */}
            <GlassCard className="p-6 flex flex-col items-center">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest self-start border-b border-slate-100 dark:border-darkBg-border pb-3 mb-6 w-full">ATS Score Gauge</h3>
              <ScoreRadial score={report.score} size={150} />
            </GlassCard>

            {/* Missing Sections */}
            <GlassCard className="p-6">
              <h3 className="text-base font-extrabold text-slate-800 dark:text-white border-b border-slate-100 dark:border-darkBg-border pb-4 mb-4">Missing Sections</h3>
              {report.missingSections.length === 0 ? (
                <div className="flex items-center gap-2 text-emerald-500 text-sm font-semibold py-2">
                  <CheckCircle className="h-5 w-5" /> All standard ATS core sections detected.
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  {report.missingSections.map((sec, idx) => (
                    <div key={idx} className="flex justify-between items-center p-3 rounded-xl border border-red-500/10 bg-red-500/5 text-red-500 text-xs font-bold">
                      <span>Missing "{sec}" section</span>
                      <Link to="/profile" className="px-2 py-1 rounded-md bg-red-500/10 hover:bg-red-500/20 text-[10px]">
                        Add
                      </Link>
                    </div>
                  ))}
                </div>
              )}
            </GlassCard>

            {/* Upload another */}
            <GlassCard className="p-6 flex flex-col gap-4 text-center items-center">
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Made corrections? Upload the updated resume file to track score improvements.
              </p>
              <Button
                variant="outline"
                className="w-full font-bold text-xs"
                onClick={() => {
                  navigate('/analyze');
                  setReport(null);
                }}
              >
                Scan Updated Resume
              </Button>
            </GlassCard>
          </div>

        </div>
      ) : (
        
        // RENDER 2: Upload Resume Form
        <div className="max-w-2xl mx-auto w-full">
          {uploading ? (
            <GlassCard className="p-10 flex flex-col items-center justify-center gap-6 min-h-[300px]">
              <RefreshCw className="h-10 w-10 text-emerald-500 animate-spin" />
              <div className="text-center flex flex-col gap-1.5">
                <span className="font-extrabold text-slate-800 dark:text-white tracking-tight">Analyzing Resume...</span>
                <span className="text-xs text-slate-400 dark:text-slate-500 animate-pulse">{uploadProgressText}</span>
              </div>
              <div className="w-64 h-2 bg-slate-100 dark:bg-darkBg-border rounded-full overflow-hidden">
                <div className="h-full bg-emerald-500 animate-pulse rounded-full" style={{ width: '60%' }} />
              </div>
            </GlassCard>
          ) : (
            <GlassCard className="p-6 sm:p-8 flex flex-col gap-6">
              
              {/* Role Selection */}
              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold tracking-wide text-slate-500 dark:text-slate-400 uppercase">
                  Target Job Role
                </label>
                <select
                  value={selectedJobRoleId}
                  onChange={(e) => setSelectedJobRoleId(e.target.value)}
                  className="w-full text-sm rounded-xl py-3 px-4 bg-lightBg-input dark:bg-darkBg-input border border-slate-200 dark:border-darkBg-border text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-4 focus:ring-primary/20 focus:border-primary transition-all duration-200"
                >
                  <option value="">Generic tech scan (Default)</option>
                  {jobRoles.map((role) => (
                    <option key={role._id} value={role._id}>
                      {role.title}
                    </option>
                  ))}
                </select>
              </div>

              {/* Drag and Drop Box */}
              <div
                onDragOver={handleDragOver}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current.click()}
                className="border-2 border-dashed border-slate-200 dark:border-darkBg-border rounded-2xl p-10 flex flex-col items-center justify-center gap-4 cursor-pointer hover:border-emerald-500/60 dark:hover:border-emerald-500/60 bg-slate-50/50 dark:bg-darkBg-input/20 hover:bg-slate-50 dark:hover:bg-darkBg-input/45 transition-all duration-200 text-center"
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  accept=".pdf"
                  className="hidden"
                />
                
                {file ? (
                  <>
                    <FileCheck className="h-12 w-12 text-emerald-500" />
                    <div className="flex flex-col gap-1">
                      <span className="font-extrabold text-sm text-slate-800 dark:text-white truncate max-w-[300px]">
                        {file.name}
                      </span>
                      <span className="text-[10px] text-slate-400">
                        {(file.size / 1024).toFixed(1)} KB • PDF Document
                      </span>
                    </div>
                  </>
                ) : (
                  <>
                    <UploadCloud className="h-12 w-12 text-slate-300 dark:text-slate-600" />
                    <div className="flex flex-col gap-1">
                      <span className="font-bold text-sm text-slate-700 dark:text-slate-200">
                        Drag & Drop or Click to Upload
                      </span>
                      <span className="text-[10px] text-slate-400">
                        Supports PDF files up to 5MB size limit.
                      </span>
                    </div>
                  </>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex justify-between items-center mt-2 gap-4">
                {file && (
                  <Button
                    variant="outline"
                    className="font-bold text-xs"
                    onClick={() => setFile(null)}
                  >
                    Clear File
                  </Button>
                )}
                <Button
                  variant="primary"
                  className={`flex-1 py-3.5 font-bold ${!file ? 'opacity-50 pointer-events-none' : ''}`}
                  disabled={!file}
                  onClick={triggerUpload}
                >
                  Analyze Resume
                </Button>
              </div>

            </GlassCard>
          )}
        </div>
      )}
    </div>
  );
};

export default AnalyzeResume;
