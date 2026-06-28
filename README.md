# 🚀 ResumeIQ – Smart ATS Resume Analyzer

ResumeIQ is a modern full-stack web application that helps users evaluate and improve their resumes using a **rule-based ATS (Applicant Tracking System) analysis**. Unlike AI-powered tools, ResumeIQ performs analysis through predefined scoring algorithms, keyword matching, and resume validation rules to provide actionable feedback.

---

## 📖 Overview

Recruiters often use ATS software to filter resumes before they reach hiring managers. ResumeIQ helps users understand how ATS systems evaluate resumes by analyzing essential sections, formatting, and job-specific keywords.

The application provides an ATS score, identifies missing sections, compares resumes against selected job roles, and generates detailed reports—all without relying on external AI APIs.

---

## ✨ Features

### 👤 User Authentication
- Secure Login & Registration
- JWT Authentication
- Password Encryption with bcrypt
- Protected Routes

### 📄 Resume Analysis
- Upload Resume (PDF)
- Rule-Based ATS Score (0–100)
- Resume Preview
- Section-wise Score Breakdown
- Resume History

### 📊 ATS Evaluation
- Personal Information Check
- Education Validation
- Skills Analysis
- Projects Verification
- Experience Evaluation
- Certifications Check
- Resume Formatting Rules

### 🔍 Keyword Matching
Compare resumes with predefined keywords for different job roles:

- Software Engineer
- Frontend Developer
- Backend Developer
- Full Stack Developer
- Java Developer
- Python Developer
- Data Analyst
- Machine Learning Engineer

Displays:
- Match Percentage
- Missing Keywords
- Suggested Keywords
- Keyword Distribution

### 📝 Missing Section Detection

Automatically detects missing sections such as:

- GitHub
- LinkedIn
- Skills
- Projects
- Experience
- Certifications
- Achievements

### ✅ Resume Suggestions

Provides rule-based recommendations including:

- Improve formatting
- Add measurable achievements
- Include action verbs
- Add missing contact details
- Optimize section ordering

### 📈 Dashboard

- ATS Score Overview
- Resume Analytics
- Keyword Match Statistics
- Recent Analyses
- Downloadable Reports

### 📑 Report Generation

Generate professional analysis reports including:

- ATS Score
- Missing Sections
- Keyword Analysis
- Improvement Suggestions

---

# 🛠 Tech Stack

## Frontend

- React.js
- Vite
- Tailwind CSS
- React Router
- Axios
- Framer Motion

## Backend

- Node.js
- Express.js

## Database

- MongoDB

## Authentication

- JWT
- bcrypt

## PDF Processing

- pdf-parse

---

# 📂 Project Structure

```
ResumeIQ
│
├── client
│   ├── src
│   ├── components
│   ├── pages
│   ├── hooks
│   ├── context
│   ├── assets
│   └── services
│
├── server
│   ├── controllers
│   ├── models
│   ├── routes
│   ├── middleware
│   ├── config
│   └── uploads
│
└── README.md
```

---

# 🚀 Getting Started

### Clone the repository

```bash
git clone https://github.com/your-username/ResumeIQ.git
```

### Navigate to the project

```bash
cd ResumeIQ
```

### Install dependencies

Frontend

```bash
cd client
npm install
```

Backend

```bash
cd server
npm install
```

### Configure Environment Variables

Create a `.env` file inside the server directory.

Example:

```env
PORT=5000

MONGO_URI=your_mongodb_connection_string

JWT_SECRET=your_secret_key
```

### Start the Backend

```bash
npm run dev
```

### Start the Frontend

```bash
npm run dev
```

---

# 📊 Future Enhancements

- Resume Version Comparison
- Multiple Resume Management
- Resume Templates
- Export Analysis as PDF
- Dark & Light Mode
- Advanced ATS Rule Engine
- Resume Analytics Dashboard
- Job Description Matching (Rule-Based)

---

# 🎯 Learning Outcomes

This project demonstrates:

- Full Stack Development
- REST API Development
- Authentication & Authorization
- MongoDB Database Design
- File Upload Handling
- PDF Parsing
- Rule-Based Algorithm Design
- Responsive UI Development
- Component-Based Architecture
- Dashboard Design

---

# 📸 Screenshots

Add screenshots here after completing the project.

- Home Page
- Dashboard
- Resume Analysis
- ATS Report
- Profile
- Job Match

---

# 🤝 Contributing

Contributions, suggestions, and improvements are welcome.

1. Fork the repository
2. Create a new branch
3. Commit your changes
4. Push your branch
5. Open a Pull Request

---

# 📄 License

This project is licensed under the MIT License.

---

# 👩‍💻 Developer

**Isha Vishnoi**

Computer Science Engineering Student

If you found this project useful, consider giving it a ⭐ on GitHub.
