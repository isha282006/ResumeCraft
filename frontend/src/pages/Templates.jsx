import React, { useState, useEffect } from 'react';
import { jsPDF } from 'jspdf';
import {
  FileText,
  Save,
  Download,
  Plus,
  Trash2,
  Sparkles,
  Layout,
  Briefcase,
  GraduationCap,
  Code,
  Link as LinkIcon
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import GlassCard from '../components/ui/GlassCard';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';

const Templates = () => {
  const { user } = useAuth();
  
  // Active template style setting
  const [selectedStyle, setSelectedStyle] = useState('professional'); // 'professional' | 'modern' | 'minimal' | 'corporate' | 'student'
  const [activeTab, setActiveTab] = useState('contact'); // 'contact' | 'education' | 'experience' | 'projects' | 'skills'

  // Pre-load default resume fields from User Profile
  const [resumeData, setResumeData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: '+1 (555) 019-2834',
    github: user?.profile?.github || '',
    linkedin: user?.profile?.linkedin || '',
    portfolio: user?.profile?.portfolio || '',
    summary: 'Detail-oriented and results-driven Software Engineer with hands-on experience building web applications and API frameworks.',
    education: [
      {
        school: user?.profile?.university || 'State University of Technology',
        degree: user?.profile?.branch ? `B.Tech in ${user.profile.branch}` : 'B.S. in Computer Science',
        year: user?.profile?.gradYear || '2024 - 2028',
        gpa: '3.8/4.0'
      }
    ],
    experience: [
      {
        company: 'Innovate Tech Solutions',
        position: 'Software Developer Intern',
        duration: 'May 2025 - Aug 2025',
        description: 'Led development of frontend modules. Improved keyword matching metrics and refactored responsive dashboard widgets.'
      }
    ],
    projects: [
      {
        title: 'TaskFlow Planner',
        tech: 'React, Node.js, MongoDB',
        description: 'Developed a task organization tool supporting real-time webhooks, user permissions, and glassmorphic dashboards.'
      }
    ],
    skills: user?.profile?.skills?.join(', ') || 'React, JavaScript, Node.js, Express, MongoDB, Git, HTML, CSS'
  });

  const handleInputChange = (field, val) => {
    setResumeData((prev) => ({ ...prev, [field]: val }));
  };

  const handleNestedChange = (section, idx, field, val) => {
    setResumeData((prev) => {
      const list = [...prev[section]];
      list[idx] = { ...list[idx], [field]: val };
      return { ...prev, [section]: list };
    });
  };

  const addItem = (section, defaultObj) => {
    setResumeData((prev) => ({
      ...prev,
      [section]: [...prev[section], defaultObj]
    }));
  };

  const removeItem = (section, idx) => {
    setResumeData((prev) => ({
      ...prev,
      [section]: prev[section].filter((_, i) => i !== idx)
    }));
  };

  // Compile visual design details client-side using jsPDF
  const exportResumePDF = () => {
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });

    const themeColors = {
      professional: '#1E293B', // Slate
      modern: '#059669',       // Emerald
      minimal: '#000000',      // Black
      corporate: '#1E3A8A',    // Navy
      student: '#5B5FFF'       // Violet
    };

    const activeColor = themeColors[selectedStyle] || '#000000';

    // Fonts & page margin setup
    let y = 15;
    const margin = 15;
    const width = 210 - margin * 2;

    // 1. Header Details
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(22);
    doc.setTextColor(activeColor);
    doc.text(resumeData.name, margin, y);
    
    // Sub-info row
    y += 7;
    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(100, 116, 139);
    
    const contactLine = `${resumeData.email}  |  ${resumeData.phone}  |  ${resumeData.linkedin.replace('https://', '')}`;
    doc.text(contactLine, margin, y);

    if (resumeData.github || resumeData.portfolio) {
      y += 5;
      const linksLine = `GitHub: ${resumeData.github.replace('https://', '')}  |  Portfolio: ${resumeData.portfolio.replace('https://', '')}`;
      doc.text(linksLine, margin, y);
    }

    // Divider Line
    y += 5;
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.4);
    doc.line(margin, y, 210 - margin, y);
    y += 7;

    // Helper: draw section header
    const drawSectionHeader = (title) => {
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(11);
      doc.setTextColor(activeColor);
      doc.text(title.toUpperCase(), margin, y);
      
      // small underline
      y += 2.5;
      doc.setDrawColor(activeColor);
      doc.line(margin, y, margin + 20, y);
      
      y += 6;
    };

    // 2. Summary Section
    if (resumeData.summary) {
      drawSectionHeader('Professional Summary');
      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(9.5);
      doc.setTextColor(71, 85, 105);
      
      const splitSummary = doc.splitTextToSize(resumeData.summary, width);
      doc.text(splitSummary, margin, y);
      y += splitSummary.length * 5 + 4;
    }

    // 3. Work Experience Section
    if (resumeData.experience && resumeData.experience.length > 0) {
      drawSectionHeader('Experience');
      resumeData.experience.forEach(exp => {
        // Job details
        doc.setFont('Helvetica', 'bold');
        doc.setFontSize(10);
        doc.setTextColor(30, 41, 59);
        doc.text(exp.position, margin, y);
        
        doc.setFont('Helvetica', 'normal');
        doc.setFontSize(9.5);
        doc.setTextColor(100, 116, 139);
        const durationText = exp.duration;
        doc.text(durationText, 210 - margin - doc.getTextWidth(durationText), y);

        y += 4.5;
        doc.setFont('Helvetica', 'bold');
        doc.setTextColor(activeColor);
        doc.text(exp.company, margin, y);

        y += 5;
        doc.setFont('Helvetica', 'normal');
        doc.setTextColor(71, 85, 105);
        const splitDesc = doc.splitTextToSize(exp.description, width);
        doc.text(splitDesc, margin, y);
        y += splitDesc.length * 4.5 + 5;
      });
    }

    // 4. Projects Section
    if (resumeData.projects && resumeData.projects.length > 0) {
      drawSectionHeader('Projects');
      resumeData.projects.forEach(proj => {
        doc.setFont('Helvetica', 'bold');
        doc.setFontSize(10);
        doc.setTextColor(30, 41, 59);
        doc.text(proj.title, margin, y);

        doc.setFont('Helvetica', 'normal');
        doc.setFontSize(9);
        doc.setTextColor(100, 116, 139);
        const techText = `[ ${proj.tech} ]`;
        doc.text(techText, 210 - margin - doc.getTextWidth(techText), y);

        y += 4.5;
        doc.setTextColor(71, 85, 105);
        const splitDesc = doc.splitTextToSize(proj.description, width);
        doc.text(splitDesc, margin, y);
        y += splitDesc.length * 4.5 + 5;
      });
    }

    // 5. Education Section
    if (resumeData.education && resumeData.education.length > 0) {
      drawSectionHeader('Education');
      resumeData.education.forEach(edu => {
        doc.setFont('Helvetica', 'bold');
        doc.setFontSize(10);
        doc.setTextColor(30, 41, 59);
        doc.text(edu.school, margin, y);

        doc.setFont('Helvetica', 'normal');
        doc.setFontSize(9.5);
        doc.setTextColor(100, 116, 139);
        const yearText = edu.year;
        doc.text(yearText, 210 - margin - doc.getTextWidth(yearText), y);

        y += 4.5;
        doc.text(`${edu.degree}  |  GPA: ${edu.gpa}`, margin, y);
        y += 8;
      });
    }

    // 6. Skills Section
    if (resumeData.skills) {
      drawSectionHeader('Skills');
      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(9.5);
      doc.setTextColor(71, 85, 105);
      const splitSkills = doc.splitTextToSize(resumeData.skills, width);
      doc.text(splitSkills, margin, y);
    }

    doc.save(`${resumeData.name.replace(/\s+/g, '_')}_Resume.pdf`);
  };

  const getStyleClass = (style) => {
    if (selectedStyle === style) {
      return 'border-emerald-500 bg-emerald-500/10 text-emerald-500 dark:border-emerald-500 dark:bg-emerald-500/10';
    }
    return 'border-slate-200 dark:border-darkBg-border text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-darkBg-card';
  };

  return (
    <div className="flex flex-col gap-8 w-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100 dark:border-darkBg-border pb-4">
        <div>
          <h1 className="text-3xl font-black text-slate-800 dark:text-white font-sans tracking-tight">Resume Templates</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Build a formatted resume, edit sections, and download instantly.
          </p>
        </div>
        <Button
          variant="primary"
          onClick={exportResumePDF}
          icon={Download}
          className="font-bold flex items-center gap-1.5"
        >
          Download Resume PDF
        </Button>
      </div>

      {/* Style selector row */}
      <div className="flex flex-wrap gap-3">
        {['professional', 'modern', 'minimal', 'corporate', 'student'].map((style) => (
          <button
            key={style}
            onClick={() => setSelectedStyle(style)}
            className={`px-4 py-2.5 rounded-xl border text-xs font-bold capitalize transition-all duration-200 focus:outline-none ${getStyleClass(style)}`}
          >
            {style} Theme
          </button>
        ))}
      </div>

      {/* Split Pane Editor */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        
        {/* Left column: editor forms */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          <GlassCard className="p-6">
            
            {/* Tabs selector */}
            <div className="flex border-b border-slate-100 dark:border-darkBg-border pb-3 mb-6 overflow-x-auto gap-4 scrollbar-none">
              {[
                { id: 'contact', label: 'Contact', icon: LinkIcon },
                { id: 'education', label: 'Education', icon: GraduationCap },
                { id: 'experience', label: 'Work', icon: Briefcase },
                { id: 'projects', label: 'Projects', icon: Layout },
                { id: 'skills', label: 'Skills', icon: Code }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`
                    flex items-center gap-1.5 text-xs font-bold pb-2 transition-all border-b-2 whitespace-nowrap focus:outline-none
                    ${activeTab === tab.id 
                      ? 'border-emerald-500 text-emerald-500 dark:text-emerald-400' 
                      : 'border-transparent text-slate-400 hover:text-slate-600'
                    }
                  `}
                >
                  <tab.icon className="h-4 w-4" /> {tab.label}
                </button>
              ))}
            </div>

            {/* TAB CONTENT: CONTACT INFO */}
            {activeTab === 'contact' && (
              <div className="flex flex-col gap-4">
                <Input
                  label="Full Name"
                  value={resumeData.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  placeholder="John Doe"
                />
                <Input
                  label="Email Address"
                  value={resumeData.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  placeholder="john@example.com"
                />
                <Input
                  label="Phone Number"
                  value={resumeData.phone}
                  onChange={(e) => handleInputChange('phone', e.target.value)}
                  placeholder="+1 (555) 000-0000"
                />
                <Input
                  label="LinkedIn URL"
                  value={resumeData.linkedin}
                  onChange={(e) => handleInputChange('linkedin', e.target.value)}
                  placeholder="https://linkedin.com/in/john"
                />
                <Input
                  label="GitHub URL"
                  value={resumeData.github}
                  onChange={(e) => handleInputChange('github', e.target.value)}
                  placeholder="https://github.com/john"
                />
                <Input
                  label="Portfolio URL"
                  value={resumeData.portfolio}
                  onChange={(e) => handleInputChange('portfolio', e.target.value)}
                  placeholder="https://john.dev"
                />
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold tracking-wide text-slate-500 uppercase">Professional Summary</label>
                  <textarea
                    value={resumeData.summary}
                    onChange={(e) => handleInputChange('summary', e.target.value)}
                    rows={4}
                    className="w-full text-sm rounded-xl py-3 px-4 bg-lightBg-input dark:bg-darkBg-input border border-slate-200 dark:border-darkBg-border text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-4 focus:ring-primary/20 focus:border-primary transition-all"
                  />
                </div>
              </div>
            )}

            {/* TAB CONTENT: EDUCATION */}
            {activeTab === 'education' && (
              <div className="flex flex-col gap-6">
                {resumeData.education.map((edu, idx) => (
                  <div key={idx} className="p-4 rounded-xl border border-slate-100 dark:border-darkBg-border/40 flex flex-col gap-3 relative">
                    <button
                      onClick={() => removeItem('education', idx)}
                      className="absolute top-2 right-2 text-red-400 hover:text-red-500 hover:bg-red-500/5 p-1.5 rounded-lg"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                    <Input
                      label="School / University"
                      value={edu.school}
                      onChange={(e) => handleNestedChange('education', idx, 'school', e.target.value)}
                    />
                    <Input
                      label="Degree / Major"
                      value={edu.degree}
                      onChange={(e) => handleNestedChange('education', idx, 'degree', e.target.value)}
                    />
                    <div className="grid grid-cols-2 gap-4">
                      <Input
                        label="Graduation Years"
                        value={edu.year}
                        onChange={(e) => handleNestedChange('education', idx, 'year', e.target.value)}
                      />
                      <Input
                        label="GPA / Mark"
                        value={edu.gpa}
                        onChange={(e) => handleNestedChange('education', idx, 'gpa', e.target.value)}
                      />
                    </div>
                  </div>
                ))}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => addItem('education', { school: '', degree: '', year: '', gpa: '' })}
                  icon={Plus}
                  className="font-bold border-dashed"
                >
                  Add Education
                </Button>
              </div>
            )}

            {/* TAB CONTENT: WORK EXPERIENCE */}
            {activeTab === 'experience' && (
              <div className="flex flex-col gap-6">
                {resumeData.experience.map((exp, idx) => (
                  <div key={idx} className="p-4 rounded-xl border border-slate-100 dark:border-darkBg-border/40 flex flex-col gap-3 relative">
                    <button
                      onClick={() => removeItem('experience', idx)}
                      className="absolute top-2 right-2 text-red-400 hover:text-red-500 hover:bg-red-500/5 p-1.5 rounded-lg"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                    <Input
                      label="Company Name"
                      value={exp.company}
                      onChange={(e) => handleNestedChange('experience', idx, 'company', e.target.value)}
                    />
                    <Input
                      label="Job Title / Position"
                      value={exp.position}
                      onChange={(e) => handleNestedChange('experience', idx, 'position', e.target.value)}
                    />
                    <Input
                      label="Duration (e.g. May 2025 - Present)"
                      value={exp.duration}
                      onChange={(e) => handleNestedChange('experience', idx, 'duration', e.target.value)}
                    />
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-semibold tracking-wide text-slate-500 uppercase">Achievements description</label>
                      <textarea
                        value={exp.description}
                        onChange={(e) => handleNestedChange('experience', idx, 'description', e.target.value)}
                        rows={3}
                        className="w-full text-sm rounded-xl py-3 px-4 bg-lightBg-input dark:bg-darkBg-input border border-slate-200 dark:border-darkBg-border text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-4 focus:ring-primary/20 focus:border-primary transition-all"
                      />
                    </div>
                  </div>
                ))}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => addItem('experience', { company: '', position: '', duration: '', description: '' })}
                  icon={Plus}
                  className="font-bold border-dashed"
                >
                  Add Experience
                </Button>
              </div>
            )}

            {/* TAB CONTENT: PROJECTS */}
            {activeTab === 'projects' && (
              <div className="flex flex-col gap-6">
                {resumeData.projects.map((proj, idx) => (
                  <div key={idx} className="p-4 rounded-xl border border-slate-100 dark:border-darkBg-border/40 flex flex-col gap-3 relative">
                    <button
                      onClick={() => removeItem('projects', idx)}
                      className="absolute top-2 right-2 text-red-400 hover:text-red-500 hover:bg-red-500/5 p-1.5 rounded-lg"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                    <Input
                      label="Project Title"
                      value={proj.title}
                      onChange={(e) => handleNestedChange('projects', idx, 'title', e.target.value)}
                    />
                    <Input
                      label="Tech Stack used (e.g. React, MongoDB)"
                      value={proj.tech}
                      onChange={(e) => handleNestedChange('projects', idx, 'tech', e.target.value)}
                    />
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-semibold tracking-wide text-slate-500 uppercase">Project details</label>
                      <textarea
                        value={proj.description}
                        onChange={(e) => handleNestedChange('projects', idx, 'description', e.target.value)}
                        rows={3}
                        className="w-full text-sm rounded-xl py-3 px-4 bg-lightBg-input dark:bg-darkBg-input border border-slate-200 dark:border-darkBg-border text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-4 focus:ring-primary/20 focus:border-primary transition-all"
                      />
                    </div>
                  </div>
                ))}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => addItem('projects', { title: '', tech: '', description: '' })}
                  icon={Plus}
                  className="font-bold border-dashed"
                >
                  Add Project
                </Button>
              </div>
            )}

            {/* TAB CONTENT: SKILLS */}
            {activeTab === 'skills' && (
              <div className="flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold tracking-wide text-slate-500 uppercase">Core Skills (Comma separated)</label>
                  <textarea
                    value={resumeData.skills}
                    onChange={(e) => handleInputChange('skills', e.target.value)}
                    rows={6}
                    placeholder="React, Redux, Node.js, Express, MongoDB, SQL, Tailwind, Git"
                    className="w-full text-sm rounded-xl py-3 px-4 bg-lightBg-input dark:bg-darkBg-input border border-slate-200 dark:border-darkBg-border text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-4 focus:ring-primary/20 focus:border-primary transition-all"
                  />
                </div>
              </div>
            )}

          </GlassCard>
        </div>

        {/* Right column: live sheet preview */}
        <div className="lg:col-span-7 sticky top-24">
          <GlassCard className="p-0 border border-slate-200 dark:border-darkBg-border bg-white dark:bg-white overflow-hidden shadow-2xl">
            {/* Sheet wrapper */}
            <div className="aspect-[1/1.414] w-full p-8 text-slate-800 bg-white select-none relative flex flex-col gap-4 overflow-y-auto">
              
              {/* Header details preview */}
              <div className="border-b border-slate-100 pb-3 flex flex-col">
                <span
                  className="text-xl font-bold tracking-tight"
                  style={{
                    color:
                      selectedStyle === 'professional' ? '#1E293B' :
                      selectedStyle === 'modern' ? '#059669' :
                      selectedStyle === 'corporate' ? '#1E3A8A' :
                      selectedStyle === 'student' ? '#5B5FFF' : '#000000'
                  }}
                >
                  {resumeData.name || 'John Doe'}
                </span>
                
                <span className="text-[9px] text-slate-400 mt-1">
                  {resumeData.email || 'you@example.com'} | {resumeData.phone} | {resumeData.linkedin || 'linkedin.com/in/user'}
                </span>
                {resumeData.github && (
                  <span className="text-[9px] text-slate-400 mt-0.5">
                    GitHub: {resumeData.github} | Portfolio: {resumeData.portfolio}
                  </span>
                )}
              </div>

              {/* Helper layout segments */}
              {/* Summary */}
              {resumeData.summary && (
                <div className="flex flex-col gap-1">
                  <span
                    className="text-[10px] font-bold uppercase tracking-wider"
                    style={{
                      color:
                        selectedStyle === 'professional' ? '#1E293B' :
                        selectedStyle === 'modern' ? '#059669' :
                        selectedStyle === 'corporate' ? '#1E3A8A' :
                        selectedStyle === 'student' ? '#5B5FFF' : '#000000'
                    }}
                  >
                    Summary
                  </span>
                  <p className="text-[9px] text-slate-600 leading-normal">{resumeData.summary}</p>
                </div>
              )}

              {/* Work */}
              {resumeData.experience.length > 0 && (
                <div className="flex flex-col gap-1.5">
                  <span
                    className="text-[10px] font-bold uppercase tracking-wider border-b border-slate-100 pb-0.5"
                    style={{
                      color:
                        selectedStyle === 'professional' ? '#1E293B' :
                        selectedStyle === 'modern' ? '#059669' :
                        selectedStyle === 'corporate' ? '#1E3A8A' :
                        selectedStyle === 'student' ? '#5B5FFF' : '#000000'
                    }}
                  >
                    Work Experience
                  </span>
                  {resumeData.experience.map((exp, i) => (
                    <div key={i} className="flex flex-col gap-0.5">
                      <div className="flex justify-between font-bold text-[9px] text-slate-800">
                        <span>{exp.position || 'Intern Position'}</span>
                        <span className="text-slate-400">{exp.duration}</span>
                      </div>
                      <span className="text-[8.5px] font-bold text-slate-500">{exp.company || 'Tech Company'}</span>
                      <p className="text-[8.5px] text-slate-600 leading-normal mt-0.5">{exp.description}</p>
                    </div>
                  ))}
                </div>
              )}

              {/* Projects */}
              {resumeData.projects.length > 0 && (
                <div className="flex flex-col gap-1.5">
                  <span
                    className="text-[10px] font-bold uppercase tracking-wider border-b border-slate-100 pb-0.5"
                    style={{
                      color:
                        selectedStyle === 'professional' ? '#1E293B' :
                        selectedStyle === 'modern' ? '#059669' :
                        selectedStyle === 'corporate' ? '#1E3A8A' :
                        selectedStyle === 'student' ? '#5B5FFF' : '#000000'
                    }}
                  >
                    Projects
                  </span>
                  {resumeData.projects.map((proj, i) => (
                    <div key={i} className="flex flex-col gap-0.5">
                      <div className="flex justify-between font-bold text-[9px] text-slate-800">
                        <span>{proj.title || 'Project Name'}</span>
                        <span className="text-slate-400 italic">[{proj.tech}]</span>
                      </div>
                      <p className="text-[8.5px] text-slate-600 leading-normal mt-0.5">{proj.description}</p>
                    </div>
                  ))}
                </div>
              )}

              {/* Education */}
              {resumeData.education.length > 0 && (
                <div className="flex flex-col gap-1.5">
                  <span
                    className="text-[10px] font-bold uppercase tracking-wider border-b border-slate-100 pb-0.5"
                    style={{
                      color:
                        selectedStyle === 'professional' ? '#1E293B' :
                        selectedStyle === 'modern' ? '#059669' :
                        selectedStyle === 'corporate' ? '#1E3A8A' :
                        selectedStyle === 'student' ? '#5B5FFF' : '#000000'
                    }}
                  >
                    Education
                  </span>
                  {resumeData.education.map((edu, i) => (
                    <div key={i} className="flex flex-col gap-0.5">
                      <div className="flex justify-between font-bold text-[9px] text-slate-800">
                        <span>{edu.school || 'State College'}</span>
                        <span className="text-slate-400">{edu.year}</span>
                      </div>
                      <span className="text-[8.5px] text-slate-600">{edu.degree} | GPA: {edu.gpa}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Skills */}
              {resumeData.skills && (
                <div className="flex flex-col gap-1.5">
                  <span
                    className="text-[10px] font-bold uppercase tracking-wider border-b border-slate-100 pb-0.5"
                    style={{
                      color:
                        selectedStyle === 'professional' ? '#1E293B' :
                        selectedStyle === 'modern' ? '#059669' :
                        selectedStyle === 'corporate' ? '#1E3A8A' :
                        selectedStyle === 'student' ? '#5B5FFF' : '#000000'
                    }}
                  >
                    Core Skills
                  </span>
                  <p className="text-[9px] text-slate-600 leading-relaxed">{resumeData.skills}</p>
                </div>
              )}

            </div>
          </GlassCard>
        </div>

      </div>
    </div>
  );
};

export default Templates;
