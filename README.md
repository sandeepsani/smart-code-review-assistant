# 🔍 Smart Code Review Assistant

An AI-powered code review tool that automatically analyzes GitHub pull requests for security vulnerabilities, code quality issues, and performance problems. Built with LangChain, OpenAI GPT-4o-mini, and a modern Next.js dashboard.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Node](https://img.shields.io/badge/node-%3E%3D18-green.svg)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue.svg)

![screenshot](dashboard.png)
![screenshot](dashboard1.png)
![screenshot](dashboard12.png)
![screenshot](dashboard3.png)
![screenshot](dashboard4.png)




## 🏗️ Architecture


```
┌─────────────────────────────────────────────────────────────────────────────┐
│                       SMART CODE REVIEW ASSISTANT                           │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌──────────────────┐      ┌──────────────────┐      ┌──────────────────┐  │
│  │   Next.js 14     │      │   Express API    │      │                  │  │
│  │   (Vercel)       │◄────►│   (Render)       │◄────►│   Supabase*      │  │
│  │                  │      │                  │      │                  │  │
│  │  • Dashboard     │      │  • GitHub API    │      │  • User Auth     │  │
│  │  • PR Reviews    │      │  • AI Engine     │      │  • Reviews DB    │  │
│  │  • Settings      │      │  • Rate Limiter  │      │  • Usage Logs    │  │
│  └──────────────────┘      └────────┬─────────┘      └──────────────────┘  │
│                                     │                                       │
│                          ┌──────────┴──────────┐                           │
│                          │                     │                           │
│                    ┌─────▼─────┐         ┌─────▼─────┐                     │
│                    │  OpenAI   │         │  GitHub   │                     │
│                    │  GPT-4o   │         │  REST API │                     │
│                    │  -mini    │         │           │                     │
│                    └───────────┘         └───────────┘                     │
│                                                                             │
│  * Supabase is optional - demo mode uses in-memory storage                 │
└─────────────────────────────────────────────────────────────────────────────┘
```

## ✨ Features

| Feature | Description |
|---------|-------------|
| 🔐 **Security Scanning** | Detects SQL injection, XSS, hardcoded secrets, insecure auth |
| 📊 **Code Quality** | Identifies anti-patterns, poor error handling, naming issues |
| ⚡ **Performance** | Catches N+1 queries, memory leaks, inefficient algorithms |
| 🏷️ **Severity Levels** | LOW, MEDIUM, HIGH classification for prioritization |
| 📈 **Risk Scoring** | 0-100 risk score per PR based on issue severity |
| 💰 **Cost Control** | Token limits, file size limits, usage tracking |
| 🎯 **Demo Mode** | Works without API keys using realistic mock data |

## 🚀 Quick Start (5 Minutes)

### Prerequisites
- Node.js 18+
- npm or yarn

### 1. Clone & Install

```bash
# Clone the repository
git clone <your-repo-url>
cd smart-code-review-assistant

# Install backend dependencies
cd backend
npm install
cp .env.example .env

# Install frontend dependencies
cd ../frontend
npm install
```

### 2. Start Development Servers

```bash
# Terminal 1: Backend (http://localhost:3001)
cd backend
npm run dev

# Terminal 2: Frontend (http://localhost:3000)
cd frontend
npm run dev
```

### 3. Open http://localhost:3000

The app runs in **demo mode** by default with realistic mock data!

## ⚙️ Environment Variables

### Backend (.env)

```env
# Server
PORT=3001
NODE_ENV=development

# Demo Mode (set to false for production)
DEMO_MODE=true

# OpenAI (required if DEMO_MODE=false)
OPENAI_API_KEY=sk-your-key-here

# GitHub (required if DEMO_MODE=false)  
GITHUB_TOKEN=ghp_your-token-here

# Supabase (optional)
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key

# Rate Limiting
MAX_TOKENS_PER_DAY=100000
MAX_FILE_SIZE_KB=50
MAX_FILES_PER_PR=25
```

### Frontend (.env.local)

```env
NEXT_PUBLIC_API_URL=http://localhost:3001
```

## 🔑 Getting API Keys

### GitHub Personal Access Token

1. Go to [GitHub Settings → Tokens](https://github.com/settings/tokens/new)
2. Select scopes: `repo`, `read:user`
3. Generate and copy the token
4. Add to `.env` as `GITHUB_TOKEN`

### OpenAI API Key

1. Go to [OpenAI API Keys](https://platform.openai.com/api-keys)
2. Create a new secret key
3. Add to `.env` as `OPENAI_API_KEY`

## 🌐 Free Deployment

### Deploy Backend to Render

1. Create a [Render](https://render.com) account (free)
2. New → Web Service → Connect your GitHub repo
3. Configure:
   - **Root Directory**: `backend`
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npm start`
   - **Environment Variables**: Add all from `.env`
4. Deploy!

### Deploy Frontend to Vercel

1. Create a [Vercel](https://vercel.com) account (free)
2. Import your GitHub repository
3. Configure:
   - **Root Directory**: `frontend`
   - **Framework**: Next.js (auto-detected)
   - **Environment Variables**:
     - `NEXT_PUBLIC_API_URL`: Your Render backend URL
4. Deploy!

### Deploy Frontend to Render (Alternative)

1. New → Static Site → Connect GitHub repo
2. Configure:
   - **Root Directory**: `frontend`
   - **Build Command**: `npm install && npm run build`
   - **Publish Directory**: `out`

## 💰 Cost Control

This project is designed to minimize API costs:

| Control | Value | Purpose |
|---------|-------|---------|
| Model | GPT-4o-mini | 10x cheaper than GPT-4 |
| Token Limit | 100K/day | ~$0.015/day max |
| File Size | 50KB max | Skip large files |
| PR Size | 25 files max | Prevent runaway costs |
| Caching | 24 hours | Avoid re-analysis |

**Estimated Monthly Cost**: $0.50-$5 for typical usage

## 🏢 Enterprise Scaling

This demo shows the core concepts. For enterprise deployment:

### GitHub App (vs Personal Token)

```diff
Current: Personal Access Token
- Limited to one user's repos
- Token in backend config

Enterprise: GitHub App
+ Organization-wide installation
+ Per-repo permissions
+ Webhook-based triggers (vs polling)
+ OAuth flow for user auth
```

### Production Enhancements

1. **Background Processing**: Use Redis + Bull for async reviews
2. **Persistent Storage**: Full Supabase/PostgreSQL integration
3. **Webhook Triggers**: Auto-review on PR open/update
4. **Multiple LLM Providers**: Fallback to Claude, Gemini
5. **Custom Rules**: Organization-specific security policies

## 📁 Project Structure

```
smart-code-review-assistant/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── env.ts           # Environment configuration
│   │   ├── routes/
│   │   │   ├── github.routes.ts # GitHub API endpoints
│   │   │   └── review.routes.ts # Review CRUD endpoints
│   │   ├── services/
│   │   │   ├── github.service.ts    # Octokit wrapper
│   │   │   ├── ai-review.service.ts # LangChain + OpenAI
│   │   │   └── rate-limiter.service.ts
│   │   ├── types/
│   │   │   └── index.ts         # TypeScript interfaces
│   │   └── index.ts             # Express server
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── page.tsx         # Landing page
│   │   │   └── dashboard/
│   │   │       ├── page.tsx     # Main dashboard
│   │   │       ├── repos/       # Repository selection
│   │   │       ├── reviews/     # Review list & detail
│   │   │       └── settings/    # API keys config
│   │   ├── components/
│   │   │   ├── Sidebar.tsx
│   │   │   └── ui/
│   │   │       ├── Badge.tsx
│   │   │       ├── Button.tsx
│   │   │       └── Card.tsx
│   │   └── lib/
│   │       └── api.ts           # API client
│   ├── package.json
│   └── tailwind.config.js
│
└── README.md
```

## 🎤 Interview Talking Points

### Technical Decisions

1. **Why LangChain?**
   - Structured output parsing
   - Easy model switching
   - Prompt templating
   - Future: RAG for codebase context

2. **Why GPT-4o-mini vs GPT-4?**
   - 10x cost reduction
   - Sufficient for code analysis
   - Faster response times

3. **Why Demo Mode?**
   - Zero-cost development
   - Easy onboarding
   - Reliable testing

### Security Considerations

- API keys never stored in frontend
- Token validation on every request
- Rate limiting prevents abuse
- Secrets patterns detected, not logged

### Scalability Path

| Stage | Scale | Architecture |
|-------|-------|--------------|
| Demo | 1 user | In-memory, sync |
| MVP | 100 users | Supabase, sync |
| Growth | 10K users | Redis queues, async |
| Enterprise | 100K+ | Distributed, webhooks |

## 👤 Author
**Sandeep Kairamkonda**

- Portfolio: [https://sandeepk-portfolio.vercel.app](https://sandeepk-portfolio.vercel.app)
- LinkedIn: [https://www.linkedin.com/in/sandeep-kairamkonda-0a6887148/](https://www.linkedin.com/in/sandeep-kairamkonda-0a6887148/)
- GitHub: [https://github.com/sandeepsani](https://github.com/sandeepsani)

## 📄 License

MIT License - feel free to use for your portfolio!

---

**Built with ❤️ using Next.js, Express, LangChain, and OpenAI**
