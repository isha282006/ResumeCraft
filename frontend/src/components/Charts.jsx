import React from 'react';

/**
 * Premium SVG-based Circular Progress Chart for ATS Score
 */
export const ScoreRadial = ({ score = 0, size = 160, strokeWidth = 14 }) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  // Determine color theme based on score
  let strokeColor = '#EF4444'; // Red
  let textLabel = 'Needs Work ⚠️';
  let textClass = 'text-red-500';

  if (score >= 80) {
    strokeColor = '#10B981'; // Green
    textLabel = 'Excellent 🚀';
    textClass = 'text-emerald-500';
  } else if (score >= 60) {
    strokeColor = '#F59E0B'; // Orange
    textLabel = 'Good Progress 👍';
    textClass = 'text-amber-500';
  }

  return (
    <div className="flex flex-col items-center justify-center">
      <div className="relative" style={{ width: size, height: size }}>
        <svg className="transform -rotate-90 w-full h-full">
          {/* Background circle */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            className="stroke-slate-100 dark:stroke-darkBg-border fill-none"
            strokeWidth={strokeWidth}
          />
          {/* Progress circle */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={strokeColor}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            className="transition-all duration-1000 ease-out"
          />
        </svg>
        {/* Core text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center select-none">
          <span className="text-4xl font-extrabold tracking-tight text-slate-800 dark:text-white">
            {score}
          </span>
          <span className="text-xs font-semibold text-slate-400 mt-0.5">/ 100</span>
        </div>
      </div>
      <span className={`text-sm font-bold mt-4 tracking-wide ${textClass}`}>{textLabel}</span>
    </div>
  );
};

/**
 * SVG-based Area Line Chart for Score Progress Over Time
 */
export const ScoreProgressLine = ({ data = [], height = 150 }) => {
  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center text-slate-400 text-sm italic" style={{ height }}>
        Upload resumes to view score history
      </div>
    );
  }

  // Handle single data point case
  const points = data.length === 1 ? [...data, { date: 'Next', score: data[0].score }] : data;

  const maxVal = 100;
  const padding = 20;
  const chartHeight = height - padding * 2;
  
  // Calculate coordinates
  const width = 500;
  const stepX = (width - padding * 2) / (points.length - 1);
  
  const getCoordinates = () => {
    return points.map((p, idx) => {
      const x = padding + idx * stepX;
      // Invert Y because SVG origin is top-left
      const y = padding + chartHeight - (p.score / maxVal) * chartHeight;
      return { x, y };
    });
  };

  const coords = getCoordinates();
  
  // Generate Path D attribute
  let pathD = `M ${coords[0].x} ${coords[0].y}`;
  for (let i = 1; i < coords.length; i++) {
    pathD += ` L ${coords[i].x} ${coords[i].y}`;
  }

  // Generate Area Path D attribute
  const areaD = `${pathD} L ${coords[coords.length - 1].x} ${height - padding} L ${coords[0].x} ${height - padding} Z`;

  return (
    <div className="w-full">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto overflow-visible">
        <defs>
          <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#5B5FFF" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#5B5FFF" stopOpacity="0.0" />
          </linearGradient>
        </defs>

        {/* Horizontal grid lines */}
        {[0, 25, 50, 75, 100].map((grid, idx) => {
          const y = padding + chartHeight - (grid / maxVal) * chartHeight;
          return (
            <g key={idx}>
              <line
                x1={padding}
                y1={y}
                x2={width - padding}
                y2={y}
                className="stroke-slate-100 dark:stroke-darkBg-border"
                strokeWidth="1"
                strokeDasharray="4 4"
              />
              <text x={padding - 5} y={y + 4} className="fill-slate-400 text-[10px] text-right font-medium" textAnchor="end">
                {grid}
              </text>
            </g>
          );
        })}

        {/* Area fill */}
        <path d={areaD} fill="url(#areaGrad)" />

        {/* Line path */}
        <path
          d={pathD}
          fill="none"
          stroke="#5B5FFF"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Dots on coordinate intersections */}
        {coords.map((c, idx) => (
          <g key={idx} className="group cursor-pointer">
            <circle
              cx={c.x}
              cy={c.y}
              r="5"
              fill="#FFFFFF"
              stroke="#5B5FFF"
              strokeWidth="2.5"
              className="hover:r-7 transition-all duration-150"
            />
            {/* Tooltip on hover */}
            <rect
              x={c.x - 20}
              y={c.y - 30}
              width="40"
              height="20"
              rx="4"
              className="fill-slate-800 dark:fill-slate-900 opacity-0 group-hover:opacity-100 transition-opacity duration-200"
            />
            <text
              x={c.x}
              y={c.y - 17}
              className="fill-white text-[10px] font-bold text-center opacity-0 group-hover:opacity-100 transition-opacity duration-200"
              textAnchor="middle"
            >
              {points[idx].score}
            </text>
          </g>
        ))}

        {/* X Axis Labels */}
        {coords.map((c, idx) => (
          <text
            key={idx}
            x={c.x}
            y={height - 2}
            className="fill-slate-400 text-[9px] font-medium"
            textAnchor="middle"
          >
            {points[idx].date}
          </text>
        ))}
      </svg>
    </div>
  );
};

/**
 * Category Scores Breakdown Progress Bar list
 */
export const CategoryBarChart = ({ sectionScores = {} }) => {
  const categories = [
    { key: 'personalInfo', label: 'Contact Details' },
    { key: 'education', label: 'Education Section' },
    { key: 'skills', label: 'Technical Skills' },
    { key: 'experience', label: 'Work Experience' },
    { key: 'projects', label: 'Projects Section' },
    { key: 'formatting', label: 'ATS Formatting' },
    { key: 'keywordMatch', label: 'Role Keyword Density' },
    { key: 'grammar', label: 'Grammar & Style' }
  ];

  const getBarColor = (score) => {
    if (score >= 80) return 'bg-emerald-500';
    if (score >= 60) return 'bg-amber-500';
    return 'bg-red-500';
  };

  return (
    <div className="flex flex-col gap-4 w-full">
      {categories.map((cat, idx) => {
        const val = sectionScores[cat.key] || 0;
        return (
          <div key={idx} className="flex flex-col gap-1">
            <div className="flex justify-between items-center text-xs font-semibold text-slate-600 dark:text-slate-300">
              <span>{cat.label}</span>
              <span className="font-bold">{val}%</span>
            </div>
            <div className="w-full h-2.5 bg-slate-100 dark:bg-darkBg-border rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-1000 ${getBarColor(val)}`}
                style={{ width: `${val}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};
