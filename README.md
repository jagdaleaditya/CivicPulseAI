<div align="center">

<img src="https://via.placeholder.com/140x140.png?text=CP" alt="CivicPulse AI logo" width="120" />

# CivicPulse AI

### AI-Powered Smart Civic Complaint Management Platform

<a href="https://civic-pulse-ai-three.vercel.app">
  <img src="https://readme-typing-svg.demolab.com?font=Fira+Code&size=20&pause=1000&color=2563EB&center=true&vCenter=true&width=560&lines=Report+civic+issues+in+seconds.;AI+reads%2C+summarizes+%26+routes+complaints.;Built+for+citizens.+Built+for+cities." alt="Typing SVG" />
</a>

<br/>

[![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev)
[![Node.js](https://img.shields.io/badge/Node.js-Express-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org)
[![Groq](https://img.shields.io/badge/AI-Groq-F55036?style=for-the-badge&logo=lightning&logoColor=white)](https://groq.com)
[![JWT](https://img.shields.io/badge/Auth-JWT-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white)](https://jwt.io)
[![Tailwind](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Railway](https://img.shields.io/badge/DB-Railway_MySQL-0B0D0E?style=for-the-badge&logo=railway&logoColor=white)](https://railway.app)
[![Vercel](https://img.shields.io/badge/Frontend-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://vercel.com)
[![Render](https://img.shields.io/badge/Backend-Render-46E3B7?style=for-the-badge&logo=render&logoColor=white)](https://render.com)
[![License](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)](#-license)

[**Live App**](https://civic-pulse-ai-three.vercel.app) · [**Admin Portal**](https://civic-pulse-ai-three.vercel.app/admin/login) · [**API**](https://civicpulseai-klc0.onrender.com) · [**Report a Bug**](https://github.com/jagdaleaditya/CivicPulseAI/issues)

</div>

<br/>

## 📖 Table of Contents

<details>
<summary>Click to expand</summary>

- [Why CivicPulse AI](#-why-civicpulse-ai)
- [Features](#-features)
- [AI Workflow](#-ai-workflow)
- [System Architecture](#-system-architecture)
- [Tech Stack](#-tech-stack)
- [Folder Structure](#-folder-structure)
- [Installation](#-installation)
- [Environment Variables](#-environment-variables)
- [API Overview](#-api-overview)
- [Deployment](#-deployment)
- [Current Status](#-current-status)
- [Future Scope](#-future-scope)
- [Developer](#-developer)
- [Support](#-support)
- [License](#-license)

</details>

<br/>

## 💡 Why CivicPulse AI

Municipal complaint systems today are stuck in the past — paper registers, phone calls, and inboxes nobody reads fast enough. The result:

| Problem | Impact |
|---|---|
| 📝 Manual complaint processing | Slow triage, human error |
| 🐌 Slow response times | Citizens lose trust |
| 🕳️ Lack of transparency | No visibility into status |
| 📞 Poor communication | Complaints get lost between departments |
| 🗂️ Difficult categorization | Wrong department, wasted time |

**CivicPulse AI** closes this gap. Citizens report an issue with a photo, a description, and a pin on the map. On the backend, **Groq**-powered AI reads the complaint, writes a clean summary, and recommends the right municipal department — so admins spend their time solving problems, not reading paragraphs.

<br/>

## ✨ Features

<table>
<tr>
<td width="33%" valign="top">

### 🧑‍💼 Citizen Portal
- Registration & Login
- JWT-secured sessions
- Create complaint
- Upload complaint image
- Interactive map location picker
- Edit complaint
- View complaint details
- "My Complaints" view
- Personal dashboard
- Complaint status tracking
- Fully responsive UI

</td>
<td width="33%" valign="top">

### 🛠️ Admin Portal
- Secure admin login
- Admin dashboard
- View all complaints
- Update complaint status
- End-to-end complaint management

</td>
<td width="33%" valign="top">

### 🤖 AI Engine (Groq)
- Complaint analysis
- Auto-summarization
- Department recommendation
- Complaint classification

</td>
</tr>
</table>

<br/>

## 🧠 AI Workflow

```
   Citizen writes a complaint
              │
              ▼
      ┌───────────────┐
      │    Backend     │
      │  (Node/Express)│
      └───────┬───────┘
              │
              ▼
      ┌───────────────┐
      │    Groq AI     │
      └───────┬───────┘
              │
   ┌──────────┼──────────┐
   ▼          ▼          ▼
Summary   Category   Department
   │          │          │
   └──────────┼──────────┘
              ▼
     Stored in Database
              │
              ▼
      Admin Dashboard
```

<br/>

## 🏗️ System Architecture

```
┌─────────────┐      HTTPS       ┌──────────────┐      SQL       ┌────────────────┐
│   React     │ ───────────────▶ │   Express     │ ─────────────▶ │  Railway MySQL  │
│  (Vercel)   │ ◀─────────────── │   (Render)    │ ◀───────────── │                │
└─────────────┘                  └───────┬──────┘                └────────────────┘
                                          │
                                          ▼
                                   ┌─────────────┐
                                   │   Groq API   │
                                   │  (AI Layer)  │
                                   └─────────────┘
```

<br/>

## 🧰 Tech Stack

<table>
<tr><th>Layer</th><th>Technology</th></tr>
<tr><td><b>Frontend</b></td><td>React, Vite, Tailwind CSS, React Router, Axios, React Hot Toast, React Leaflet, Lucide React</td></tr>
<tr><td><b>Backend</b></td><td>Node.js, Express.js, JWT, bcrypt, Multer</td></tr>
<tr><td><b>Database</b></td><td>Railway MySQL</td></tr>
<tr><td><b>AI</b></td><td>Groq API</td></tr>
<tr><td><b>Deployment</b></td><td>Vercel (Frontend) · Render (Backend) · Railway (Database)</td></tr>
</table>

### 🔐 Authentication
- JWT-based authentication
- Protected citizen routes
- Protected admin routes
- Role-based authorization
- Password hashing with bcrypt

<br/>

## 📂 Folder Structure

```
CivicPulseAI/
├── client/          # React + Vite frontend
├── server/          # Node.js + Express backend
└── README.md
```

<br/>

## ⚙️ Installation

<details>
<summary><b>Click to expand setup instructions</b></summary>

```bash
# Clone the repository
git clone https://github.com/jagdaleaditya/CivicPulseAI.git
cd CivicPulseAI

# Install backend dependencies
cd server
npm install

# Install frontend dependencies
cd ../client
npm install
```

**Run the backend**
```bash
cd server
npm run dev
```

**Run the frontend**
```bash
cd client
npm run dev
```

</details>

<br/>

## 🔑 Environment Variables

<details>
<summary><b>Backend (server/.env)</b></summary>

```env
PORT=5000
DATABASE_URL=your_railway_mysql_url
JWT_SECRET=your_jwt_secret
GROQ_API_KEY=your_groq_api_key
```

</details>

<details>
<summary><b>Frontend (client/.env)</b></summary>

```env
VITE_API_BASE_URL=https://civicpulseai-klc0.onrender.com
```

</details>

<br/>

## 🔌 API Overview

<table>
<tr><th>Category</th><th>Description</th></tr>
<tr><td><b>Authentication</b></td><td>Register, login, JWT issuance for citizens and admins</td></tr>
<tr><td><b>Complaint</b></td><td>Create, edit, view, and track complaints with image + location</td></tr>
<tr><td><b>Dashboard</b></td><td>Citizen dashboard with complaint stats and recent activity</td></tr>
<tr><td><b>Admin</b></td><td>View all complaints, update status, manage records</td></tr>
<tr><td><b>AI</b></td><td>Analyze, summarize, classify, and recommend department for a complaint</td></tr>
</table>

<br/>

## 🚀 Deployment

| Component | Platform |
|---|---|
| Frontend | [Vercel](https://vercel.com) |
| Backend | [Render](https://render.com) |
| Database | [Railway](https://railway.app) |

<br/>

## 📊 Current Status

| Module | Status |
|---|---|
| Citizen Portal | 🟩🟩🟩🟩🟩 Complete |
| Admin Portal | 🟩🟩🟩🟩🟩 Complete |
| AI Integration (Groq) | 🟩🟩🟩🟩🟩 Complete |
| Deployment | 🟩🟩🟩🟩🟩 Live |

<br/>

## 🔭 Future Scope

- 🔁 Duplicate complaint detection
- ⚡ Priority prediction
- ☁️ Cloud storage integration
- 📧 Email notifications
- 🔔 Push notifications
- 📱 Mobile app
- 📈 Advanced analytics

<br/>

## 👨‍💻 Developer

<div align="center">

<table>
<tr>
<td align="center">
<b>Aditya Jagdale</b><br/>
Computer Engineering Student<br/>
Jaihind College of Engineering, Kuran — Pune, Maharashtra<br/><br/>
<a href="https://github.com/jagdaleaditya"><img src="https://img.shields.io/badge/GitHub-jagdaleaditya-181717?style=for-the-badge&logo=github"/></a>
<a href="https://www.linkedin.com/in/jagdaleaditya"><img src="https://img.shields.io/badge/LinkedIn-jagdaleaditya-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white"/></a>
</td>
</tr>
</table>

</div>

<br/>

## 💬 Support

If you find CivicPulse AI useful, consider giving the repo a ⭐ — it helps others discover the project.

For issues or feature requests, please [open an issue](https://github.com/jagdaleaditya/CivicPulseAI/issues).

<br/>

## 📄 License

Licensed under the **MIT License**. See [LICENSE](LICENSE) for details.

<br/>

<div align="center">

Made with ❤️ and ⚡ by **Aditya Jagdale**

</div>
