# Feedback Summarizer – AI-Powered Feedback Intelligence System

<p align="center">
  <strong>Transform Unstructured Feedback into Meaningful Insights</strong>
</p>

<p align="center">
  AI-powered feedback analysis using Google Gemini, React, TypeScript, and Supabase.
</p>

---

## 📌 Project Overview

**Feedback Summarizer** is an AI-powered web application designed to analyze feedback responses and extract meaningful observations.

The application uses Google's Gemini AI to summarize feedback, identify sentiment, discover common themes, detect recurring problems, and generate actionable recommendations.

It helps organizations, educational institutions, and businesses understand feedback without manually reviewing every response.

## 🎯 Problem Statement

Organizations receive large amounts of feedback through surveys, questionnaires, forms, and reviews. Manually analyzing these responses is time-consuming and makes it difficult to identify common concerns and improvement opportunities.

Feedback Summarizer addresses this problem by automatically processing feedback and converting unstructured responses into clear, organized, and actionable insights.

## 💡 Proposed Solution

The system provides an intelligent feedback analysis platform that:

- Extracts important observations from feedback.
- Identifies positive, negative, and neutral sentiment.
- Detects frequently mentioned keywords.
- Groups similar feedback into common topics.
- Generates concise AI-powered summaries.
- Identifies recurring problems and strengths.
- Suggests actionable improvements.
- Displays insights through an interactive dashboard.

## ✨ Key Features

| Feature | Description |
|---|---|
| Feedback Input | Enter individual or multiple feedback responses. |
| CSV Upload | Import feedback datasets. |
| AI Summarization | Generate concise summaries using Gemini. |
| Sentiment Analysis | Classify feedback as positive, negative, or neutral. |
| Keyword Extraction | Identify frequently mentioned terms. |
| Topic Detection | Discover common feedback themes. |
| Key Observations | Extract important findings. |
| Recommendations | Generate improvement suggestions. |
| Analytics Dashboard | Visualize feedback statistics. |
| Analysis History | Access previously analyzed feedback. |
| Report Generation | Export analysis results. |

## 🛠️ Technology Stack

### Frontend
- React.js
- TypeScript
- Tailwind CSS
- Recharts
- Lucide React

### Backend
- Node.js
- Server-side API endpoints

### Artificial Intelligence
- Google Gemini API
- Generative AI
- Natural Language Processing (NLP)
- Sentiment Analysis
- Text Summarization

### Database
- Supabase
- PostgreSQL

### Deployment
- Google AI Studio
- GitHub
- Vercel

## 🏗️ System Architecture

```text
             USER
               |
               v
       REACT FRONTEND
               |
               v
       BACKEND API
               |
        +------+------+
        |             |
        v             v
    GEMINI AI      SUPABASE
        |             |
        v             v
   AI ANALYSIS    DATA STORAGE
        |             |
        +------+------+
               |
               v
       ANALYTICS DASHBOARD
               |
               v
        INSIGHTS & REPORTS
```

## 📂 Project Structure

```text
Feedback-Summarizer/
│
├── api/
│   ├── analyze.ts
│   ├── feedback.ts
│   └── health.ts
│
├── public/
│
├── src/
│   ├── components/
│   │   ├── dashboard/
│   │   ├── feedback/
│   │   ├── analysis/
│   │   └── layout/
│   │
│   ├── pages/
│   ├── services/
│   ├── lib/
│   ├── types/
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
│
├── supabase/
│   └── migrations/
│
├── .env.example
├── .gitignore
├── package.json
├── tsconfig.json
├── vite.config.ts
├── vercel.json
└── README.md
```

## ⚙️ Installation and Setup

### Prerequisites

Make sure the following tools are installed:

- Node.js
- npm
- Git
- Google AI Studio account
- Supabase account
- GitHub account

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/Feedback-Summarizer.git
```

### 2. Navigate to the Project

```bash
cd Feedback-Summarizer
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env.local` file in the project root.

```env
GEMINI_API_KEY=your_gemini_api_key

SUPABASE_URL=your_supabase_project_url

SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
```

**Security:** Keep the Gemini API key on the server only. Do not expose it through frontend environment variables or commit it to GitHub.

### 5. Start Development Server

```bash
npm run dev
```

Open:

```text
http://localhost:5173
```

### 6. Build for Production

```bash
npm run build
```

## 🤖 AI Analysis Workflow

The application follows this workflow:

1. Collect feedback responses from users.
2. Validate and preprocess the input.
3. Send the feedback securely to the Gemini API.
4. Analyze sentiment and identify common themes.
5. Extract important observations and keywords.
6. Generate a concise summary.
7. Suggest actionable improvements.
8. Store the analysis results in Supabase.
9. Display results in the dashboard.

## 📊 Expected Output

The system generates:

- Overall feedback summary.
- Positive, negative, and neutral observations.
- Commonly mentioned topics.
- Important keywords.
- Major issues and concerns.
- Strengths identified from feedback.
- Suggested improvements.

## 🗄️ Database Design

The planned Supabase database includes:

| Table | Purpose |
|---|---|
| profiles | User profile information |
| feedback_batches | Feedback analysis sessions |
| feedback_responses | Individual feedback records |
| analysis_results | AI-generated analysis |
| extracted_topics | Identified topics and keywords |

## 🚀 Deployment

The application will be deployed using Vercel.

Deployment workflow:

1. Push the source code to GitHub.
2. Import the GitHub repository into Vercel.
3. Configure production environment variables.
4. Deploy the application.
5. Verify frontend and backend functionality.

**Live Application:** Coming soon.

## 🔮 Future Enhancements

- Multi-language feedback analysis.
- Advanced topic clustering.
- Feedback trend analysis.
- Automated survey integration.
- Customizable analysis reports.
- User authentication and role management.
- Real-time feedback monitoring.

## 🎓 Project Purpose

This project demonstrates practical applications of:

- Artificial Intelligence
- Generative AI
- Natural Language Processing
- Full-Stack Web Development
- Database Management
- Data Visualization
- Cloud Deployment

## 👨‍💻 Developer

**Shivakumar**

AI/ML and Software Development Student

**University:** REVA University

**Course:** B.Tech – Computer Science Engineering (AI & ML)

## 📄 License

This project is intended for educational and learning purposes.

---

<p align="center">
  <strong>Feedback Summarizer</strong><br/>
  Turning Feedback into Actionable Intelligence with AI.
</p>
