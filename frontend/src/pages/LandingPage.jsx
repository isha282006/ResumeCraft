import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Sparkles,
  ShieldCheck,
  FileCheck,
  Zap,
  CheckCircle2,
  ChevronDown,
  ArrowRight,
  TrendingUp,
  Award,
  Users,
  Layers,
  FileSpreadsheet
} from 'lucide-react';
import Navbar from '../components/layout/Navbar';

const LandingPage = () => {
  const navigate = useNavigate();
  const [activeFaq, setActiveFaq] = useState(null);

  const stats = [
    { value: '10,000+', label: 'Resumes Analyzed', icon: Users },
    { value: '5,000+', label: 'Happy Students', icon: Award },
    { value: '95%', label: 'ATS Accuracy', icon: ShieldCheck },
    { value: '500+', label: 'Resume Templates', icon: FileSpreadsheet }
  ];

  const features = [
    {
      title: 'Rule-Based ATS Scoring',
      desc: 'Get an instant overall score parsed using official corporate recruitment rules.',
      icon: FileCheck,
      color: 'text-emerald-500 bg-emerald-500/10'
    },
    {
      title: 'Keyword Density Analyzer',
      desc: 'Select a job role and see matching technical keywords vs. what is missing in your text.',
      icon: Layers,
      color: 'text-blue-500 bg-blue-500/10'
    },
    {
      title: 'Grammar & Style Guard',
      desc: 'Scans for double spaces, duplicate words, weak verbs, passive voice, and local typos.',
      icon: Zap,
      color: 'text-purple-500 bg-purple-500/10'
    },
    {
      title: 'Resume Version Controls',
      desc: 'Track score improvement history and compare iterations side-by-side.',
      icon: TrendingUp,
      color: 'text-cyan-500 bg-cyan-500/10'
    }
  ];

  const faqs = [
    {
      q: 'How does the ATS score get calculated?',
      a: 'The scoring is fully rule-based and deterministic. It assigns up to 10 points for contact info, 25 points for core sections (Education, Skills, Experience), 20 points for formatting (word count, bullet points, action verbs), 20 points for grammar & style (spacing, repeated words, typos), and 25 points for role-specific keyword density matches.'
    },
    {
      q: 'Does this app send my resume to external APIs?',
      a: 'No. ResumeIQ processes everything locally. All calculations, keyword matching, and typo spellchecks are executed in our custom backend engine with zero external API calls, keeping your private data 100% secure.'
    },
    {
      q: 'What formats are supported for upload?',
      a: 'Currently, the application processes standard PDF documents. Make sure the PDF is not scanned as an image, so that text parsing works correctly.'
    },
    {
      q: 'Can I edit templates and download them?',
      a: 'Yes. Our Resume Templates section lets you choose a template layout, customize details (pre-filled from your profile), edit details live in the form, and download your finalized professional resume as a PDF.'
    }
  ];

  return (
    <div className="min-h-screen bg-lightBg dark:bg-darkBg transition-colors duration-300">
      <Navbar />

      {/* Hero Section */}
      <section id="hero" className="relative pt-12 pb-20 md:py-32 overflow-hidden px-6">
        {/* Glow circles */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-emerald-500/10 dark:bg-emerald-500/5 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute top-1/3 left-1/3 w-[300px] h-[300px] bg-cyan-500/10 dark:bg-cyan-500/5 rounded-full blur-[80px] pointer-events-none" />

        <div className="max-w-5xl mx-auto text-center flex flex-col items-center gap-6 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 dark:bg-emerald-500/5 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-bold uppercase tracking-wider"
          >
            <Sparkles className="h-3 w-3 fill-emerald-500/20 animate-pulse" />
            ATS Resume Analyzer
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl sm:text-6xl md:text-7xl font-black tracking-tight text-slate-800 dark:text-white leading-[1.08] font-sans"
          >
            Build a Resume <br className="hidden sm:inline" />
            That Gets You <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-500">Hired.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-base sm:text-lg md:text-xl text-slate-500 dark:text-slate-400 max-w-2xl leading-relaxed mt-2"
          >
            Analyze your resume using industry-standard ATS rules, discover missing sections, improve keyword matching, and increase your chances of landing interviews.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-col sm:flex-row gap-4 mt-6 w-full sm:w-auto"
          >
            <Link to="/register" className="w-full sm:w-auto">
              <button className="w-full gradient-btn-primary px-8 py-3.5 rounded-xl font-extrabold text-sm flex items-center justify-center gap-2">
                Analyze My Resume <ArrowRight className="h-4 w-4" />
              </button>
            </Link>
            <button
              onClick={() => {
                const el = document.getElementById('ats-preview');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }}
              className="w-full sm:w-auto border border-slate-200 dark:border-darkBg-border text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-darkBg-card px-8 py-3.5 rounded-xl font-bold text-sm"
            >
              View Demo
            </button>
          </motion.div>
        </div>
      </section>

      {/* Stats Counter Section */}
      <section className="py-12 border-y border-slate-200/60 dark:border-darkBg-border/60 bg-white/20 dark:bg-darkBg-card/5 px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8">
          {stats.map((stat, idx) => (
            <div key={idx} className="flex flex-col items-center text-center gap-2">
              <div className="p-3 rounded-xl bg-emerald-500/10 dark:bg-emerald-500/5 text-emerald-500">
                <stat.icon className="h-6 w-6" />
              </div>
              <span className="text-2xl sm:text-3xl font-black text-slate-800 dark:text-white mt-1">
                {stat.value}
              </span>
              <span className="text-xs sm:text-sm font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                {stat.label}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-20 md:py-32 px-6">
        <div className="max-w-6xl mx-auto flex flex-col gap-16">
          <div className="text-center flex flex-col items-center gap-4">
            <span className="text-xs font-bold text-emerald-500 uppercase tracking-widest">Premium Features</span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-800 dark:text-white font-sans tracking-tight">
              Designed for Modern Recruitment
            </h2>
            <p className="text-slate-400 max-w-xl leading-relaxed text-sm sm:text-base">
              A comprehensive scoring system packed with validation checks to optimize your document.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feat, idx) => (
              <div
                key={idx}
                className="p-6 rounded-2xl border border-slate-200 dark:border-darkBg-border bg-white dark:bg-darkBg-card shadow-premium hover:shadow-lg dark:hover:shadow-2xl transition-all duration-300 group hover:-translate-y-1"
              >
                <div className={`p-3 rounded-xl w-fit ${feat.color} mb-6`}>
                  <feat.icon className="h-6 w-6" />
                </div>
                <h3 className="text-base font-extrabold text-slate-800 dark:text-white mb-2 tracking-tight group-hover:text-emerald-500 transition-colors">
                  {feat.title}
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                  {feat.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive ATS Score Mockup Preview */}
      <section id="ats-preview" className="py-20 md:py-32 border-t border-slate-200/60 dark:border-darkBg-border/60 bg-slate-50/50 dark:bg-darkBg-card/10 px-6">
        <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-12 items-center">
          <div className="flex flex-col gap-6">
            <span className="text-xs font-bold text-emerald-500 uppercase tracking-widest">Interactive Preview</span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-800 dark:text-white font-sans tracking-tight leading-tight">
              Review Your Score Insights Before Applying
            </h2>
            <p className="text-slate-500 dark:text-slate-400 leading-relaxed text-sm sm:text-base">
              Our interactive analysis shows a complete visual breakdown. Find spacing errors, identify missing portfolio links, and examine technical keyword density in real-time.
            </p>

            <div className="flex flex-col gap-4 mt-2">
              {[
                'Contact Details Validation (Email, LinkedIn, GitHub)',
                'Educational & Career Section Triggers',
                'Word Count & Bullet Count Validation',
                'Grammar Syntax check & spell checking'
              ].map((item, idx) => (
                <div key={idx} className="flex items-center gap-3">
                  <CheckCircle2 className="h-5 w-5 text-emerald-500 flex-shrink-0" />
                  <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">{item}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Score mockup card */}
          <div className="relative p-6 sm:p-8 rounded-3xl border border-slate-200 dark:border-darkBg-border bg-white dark:bg-darkBg-card shadow-2xl relative overflow-hidden group">
            {/* Ambient glows inside card */}
            <div className="absolute -top-16 -right-16 w-32 h-32 bg-emerald-500/10 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-500" />
            <div className="absolute -bottom-16 -left-16 w-32 h-32 bg-cyan-500/10 rounded-full blur-2xl" />

            <div className="flex flex-col gap-6 relative z-10">
              <div className="flex justify-between items-center border-b border-slate-100 dark:border-darkBg-border pb-4">
                <span className="font-extrabold text-slate-800 dark:text-white tracking-tight">ATS Score Review</span>
                <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-500">Active Scan</span>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-8 justify-center py-4">
                {/* SVG Mock Circular Score */}
                <div className="relative w-36 h-36 flex items-center justify-center">
                  <svg className="transform -rotate-90 w-full h-full">
                    <circle cx="72" cy="72" r="62" className="stroke-slate-100 dark:stroke-darkBg-border fill-none" strokeWidth="10" />
                    <circle cx="72" cy="72" r="62" fill="none" stroke="#10B981" strokeWidth="10" strokeDasharray="390" strokeDashoffset="50" strokeLinecap="round" />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-3xl font-extrabold text-slate-800 dark:text-white">87</span>
                    <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest mt-0.5">Score</span>
                  </div>
                </div>

                {/* Score breakdown metrics mockup */}
                <div className="flex-1 flex flex-col gap-3.5 w-full">
                  <div>
                    <div className="flex justify-between text-xs font-bold text-slate-500 dark:text-slate-400 mb-1">
                      <span>Content Scoring</span>
                      <span className="text-emerald-500">90%</span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 dark:bg-darkBg-border rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-500 rounded-full" style={{ width: '90%' }} />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-xs font-bold text-slate-500 dark:text-slate-400 mb-1">
                      <span>Formatting Validation</span>
                      <span className="text-emerald-500 font-bold">85%</span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 dark:bg-darkBg-border rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-500 rounded-full" style={{ width: '85%' }} />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-xs font-bold text-slate-500 dark:text-slate-400 mb-1">
                      <span>Keyword Density</span>
                      <span className="text-amber-500">72%</span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 dark:bg-darkBg-border rounded-full overflow-hidden">
                      <div className="h-full bg-amber-500 rounded-full" style={{ width: '72%' }} />
                    </div>
                  </div>
                </div>
              </div>

              {/* Suggestions items preview */}
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-darkBg-input border border-slate-100 dark:border-darkBg-border/40 flex flex-col gap-2.5">
                <span className="text-xs font-extrabold text-slate-500 uppercase tracking-wider">Score Improvements</span>
                <div className="flex items-start gap-2.5 text-xs text-slate-600 dark:text-slate-300">
                  <span className="text-emerald-500 mt-0.5">●</span>
                  <p>Add 4 more technical keywords (e.g. <span className="font-semibold text-slate-800 dark:text-white">Docker</span>, <span className="font-semibold text-slate-800 dark:text-white">Jest</span>)</p>
                </div>
                <div className="flex items-start gap-2.5 text-xs text-slate-600 dark:text-slate-300">
                  <span className="text-emerald-500 mt-0.5">●</span>
                  <p>Add your missing LinkedIn profile URL</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-20 md:py-32 px-6">
        <div className="max-w-5xl mx-auto flex flex-col gap-16">
          <div className="text-center flex flex-col items-center gap-4">
            <span className="text-xs font-bold text-emerald-500 uppercase tracking-widest">Workflow Guide</span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-800 dark:text-white tracking-tight">
              Get Analyzed in 3 Simple Steps
            </h2>
            <p className="text-slate-400 max-w-md text-sm sm:text-base leading-relaxed">
              No complex setup. Upload and refine your resume details within minutes.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 relative">
            {/* Connecting lines for desktop */}
            <div className="hidden md:block absolute top-1/3 left-[20%] right-[20%] h-0.5 bg-gradient-to-r from-emerald-500/30 to-teal-500/10 z-0" />

            {[
              { step: '01', title: 'Upload Resume PDF', desc: 'Drag and drop your file. We validate the file size and PDF format criteria locally.' },
              { step: '02', title: 'Choose Target Job Role', desc: 'Select your tech stack to compare technical keyword density values.' },
              { step: '03', title: 'Review & Download Report', desc: 'Implement detailed corrections and download your revised professional report PDF.' }
            ].map((step, idx) => (
              <div key={idx} className="flex flex-col items-center text-center gap-4 relative z-10 group">
                <div className="w-14 h-14 rounded-2xl bg-white dark:bg-darkBg-card border border-slate-200 dark:border-darkBg-border shadow-md text-emerald-500 flex items-center justify-center font-black text-lg group-hover:scale-110 group-hover:bg-emerald-500 group-hover:text-white transition-all duration-300">
                  {step.step}
                </div>
                <h3 className="text-base font-extrabold text-slate-800 dark:text-white tracking-tight">{step.title}</h3>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed max-w-xs">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Resume Templates Preview */}
      <section id="templates-preview" className="py-20 md:py-32 border-t border-slate-200/60 dark:border-darkBg-border/60 bg-slate-50/50 dark:bg-darkBg-card/10 px-6">
        <div className="max-w-5xl mx-auto flex flex-col gap-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="flex flex-col gap-4">
              <span className="text-xs font-bold text-emerald-500 uppercase tracking-widest">Resume Builder</span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-800 dark:text-white tracking-tight font-sans">
                Professional Resume Layouts
              </h2>
            </div>
            <Link to="/templates">
              <button className="border border-slate-200 dark:border-darkBg-border text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-darkBg-card px-6 py-2.5 rounded-xl font-bold text-xs tracking-wide">
                Browse All Templates
              </button>
            </Link>
          </div>

          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-6">
            {[
              { name: 'Professional Slate', desc: 'Classic, traditional styling matching strict corporate application forms.', category: 'Professional' },
              { name: 'Modern Emerald', desc: 'Elegant two-column layout ideal for technology startups and digital agencies.', category: 'Modern' },
              { name: 'Minimal Clean', desc: 'Sleek, black accent minimalist design with generous spacing ratios.', category: 'Minimal' }
            ].map((tmpl, idx) => (
              <div key={idx} className="flex flex-col gap-4 p-5 rounded-2xl border border-slate-200 dark:border-darkBg-border bg-white dark:bg-darkBg-card shadow-sm group">
                <div className="aspect-[4/5] rounded-xl bg-slate-100 dark:bg-darkBg-input border border-slate-200/60 dark:border-darkBg-border/40 flex flex-col justify-between p-4 overflow-hidden relative">
                  <div className="w-full flex items-center justify-between">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 uppercase tracking-wide">{tmpl.category}</span>
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  </div>
                  {/* Mock content lines to look like a resume page */}
                  <div className="flex flex-col gap-2.5">
                    <div className="w-2/3 h-3.5 bg-slate-300 dark:bg-slate-700 rounded" />
                    <div className="w-1/2 h-2 bg-slate-200 dark:bg-slate-800 rounded" />
                    <div className="w-full h-1 bg-slate-200 dark:bg-slate-800 rounded mt-2" />
                    <div className="w-full h-1 bg-slate-200 dark:bg-slate-800 rounded" />
                    <div className="w-5/6 h-1 bg-slate-200 dark:bg-slate-800 rounded" />
                  </div>
                  {/* Overlay button */}
                  <div className="absolute inset-0 bg-slate-900/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                    <Link to="/templates">
                      <button className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-lg text-xs tracking-wide shadow-md">
                        Use Template
                      </button>
                    </Link>
                  </div>
                </div>
                <div>
                  <h3 className="font-extrabold text-slate-800 dark:text-white tracking-tight">{tmpl.name}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed mt-1">{tmpl.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 md:py-32 px-6">
        <div className="max-w-5xl mx-auto flex flex-col gap-16">
          <div className="text-center flex flex-col items-center gap-4">
            <span className="text-xs font-bold text-emerald-500 uppercase tracking-widest">Testimonials</span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-800 dark:text-white tracking-tight">
              Loved by Students & Job Seekers
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              { q: "ResumeIQ helped me identify that I was missing key react and redux words from my frontend resume. After adding them and fixing some spacing bugs, my ATS score went from 60 to 87 and I landed 3 interviews!", u: "Isha Vishnoi", r: "Computer Science Student" },
              { q: "The side-by-side resume comparisons are incredible. I could see exactly how much my formatting score improved as I edited my document. An absolutely premium software portfolio project.", u: "Akash Sharma", r: "Backend Engineer Intern" },
              { q: "I love the clean dark mode styling. Generating the PDF reports on my improvements was super fast. A real time-saver instead of guessing what recruiters want.", u: "Rohan Patel", r: "Full Stack Applicant" }
            ].map((testi, idx) => (
              <div key={idx} className="p-6 rounded-2xl border border-slate-200 dark:border-darkBg-border bg-white dark:bg-darkBg-card shadow-premium flex flex-col justify-between gap-6">
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 italic leading-relaxed">
                  "{testi.q}"
                </p>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-slate-200 dark:bg-darkBg-border flex items-center justify-center font-bold text-emerald-500 text-xs">
                    {testi.u[0]}
                  </div>
                  <div>
                    <h4 className="text-xs font-extrabold text-slate-800 dark:text-white">{testi.u}</h4>
                    <span className="text-[10px] text-slate-400">{testi.r}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Accordion Section */}
      <section className="py-20 md:py-32 border-t border-slate-200/60 dark:border-darkBg-border/60 bg-slate-50/50 dark:bg-darkBg-card/10 px-6">
        <div className="max-w-3xl mx-auto flex flex-col gap-12">
          <div className="text-center flex flex-col items-center gap-4">
            <span className="text-xs font-bold text-emerald-500 uppercase tracking-widest">FAQ</span>
            <h2 className="text-3xl font-extrabold text-slate-800 dark:text-white tracking-tight">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="flex flex-col gap-4">
            {faqs.map((faq, idx) => {
              const active = activeFaq === idx;
              return (
                <div
                  key={idx}
                  className="rounded-2xl border border-slate-200 dark:border-darkBg-border bg-white dark:bg-darkBg-card overflow-hidden"
                >
                  <button
                    onClick={() => setActiveFaq(active ? null : idx)}
                    type="button"
                    className="w-full px-6 py-4 flex items-center justify-between text-left font-bold text-slate-800 dark:text-white text-sm sm:text-base focus:outline-none"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown className={`h-5 w-5 text-slate-400 transition-transform duration-300 ${active ? 'transform rotate-180' : ''}`} />
                  </button>
                  <div
                    className={`
                      transition-all duration-300 ease-in-out overflow-hidden
                      ${active ? 'max-h-48 border-t border-slate-100 dark:border-darkBg-border p-6' : 'max-h-0'}
                    `}
                  >
                    <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                      {faq.a}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-slate-200/60 dark:border-darkBg-border/60 bg-white dark:bg-darkBg px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center text-white font-extrabold text-base shadow-sm">
              R
            </div>
            <span className="font-bold text-lg text-slate-800 dark:text-white">
              Resume<span className="text-emerald-500">IQ</span>
            </span>
          </div>

          <p className="text-xs text-slate-400 dark:text-slate-500 text-center">
            &copy; {new Date().getFullYear()} ResumeIQ. Built for modern portfolios. Completely rule-based offline checks.
          </p>

          <div className="flex gap-6 text-xs text-slate-400 dark:text-slate-500 font-semibold">
            <Link to="/login" className="hover:text-emerald-500">Login</Link>
            <Link to="/register" className="hover:text-emerald-500">Register</Link>
            <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="hover:text-emerald-500">GitHub Reference</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
