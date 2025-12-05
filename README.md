# 🎯 Vibe Hacking Agent

**Autonomous AI Red-Team Cybersecurity Assistant with Voice Capabilities**

An intelligent cybersecurity platform powered by OpenAI GPT-4o-mini and Murf Falcon TTS, featuring real-time vulnerability scanning, JWT analysis, and natural voice interactions.

![Version](https://img.shields.io/badge/version-3.0.0-blue)
![Python](https://img.shields.io/badge/python-3.10+-green)
![React](https://img.shields.io/badge/react-18.0+-61dafb)
![License](https://img.shields.io/badge/license-MIT-orange)

## ✨ Features

### 🧠 AI-Powered Intelligence
- **VIBE-HACKING AI BRAIN** - Intelligent action-based decision system
- Intent classification and risk assessment
- Security score calculation (1-100)
- Automatic action selection based on user input

### 🔍 Security Scanning
- **Port Scanning** - Discover open ports and services
- **Vulnerability Scanning** - Detect common security issues
- **JWT Analysis** - Analyze token security
- **SQL Injection Testing** - Test for SQLi vulnerabilities
- **XSS Detection** - Cross-site scripting checks
- **Brute Force Simulation** - Password strength testing

### 🎤 Voice Capabilities
- **Text-to-Speech** - Murf Falcon TTS integration
- **Voice Input** - Web Speech API support
- **Natural Conversations** - AI-powered chat assistant
- **Multiple Voices** - 4 professional voice options
- **Auto-play Audio** - Responses play automatically in browser

### 🎨 Modern UI
- **Futuristic Design** - Cyberpunk-inspired interface
- **GSAP Animations** - Smooth, professional animations
- **Particle Effects** - Dynamic background visuals
- **Responsive Layout** - Works on desktop, tablet, and mobile
- **Dark Mode** - Eye-friendly dark theme with neon accents

## 🚀 Quick Start

### Prerequisites
- Python 3.10+
- Node.js 16+
- OpenAI API Key
- Murf API Key

### Backend Setup

1. **Clone the repository**
```bash
git clone https://github.com/yourusername/vibe-hacking-agent.git
cd vibe-hacking-agent
```

2. **Install Python dependencies**
```bash
pip install -r requirements.txt
```

3. **Configure environment variables**
```bash
cp .env.example .env
# Edit .env and add your API keys:
# OPENAI_API_KEY=your-openai-key
# MURF_API_KEY=your-murf-key
```

4. **Start the backend**
```bash
python main.py
```

Backend will run on `http://localhost:8000`

### Frontend Setup

1. **Navigate to frontend directory**
```bash
cd frontend
```

2. **Install dependencies**
```bash
npm install
```

3. **Start development server**
```bash
npm run dev
```

Frontend will run on `http://localhost:3000`

## 📖 Usage

### Analyze Page
Type natural language commands:
- "scan example.com for vulnerabilities"
- "check instagram.com for open ports"
- "analyze this JWT token: eyJhbGc..."
- "what is SQL injection?"

### Voice Agent Page
- Chat with AI assistant
- Use voice input (click microphone)
- Get spoken responses automatically
- View conversation history

### Scanner Page
- Select scan type (Port, Vulnerability, SQLi, XSS, JWT, Brute Force)
- Enter target URL/IP
- View detailed results
- Download reports

## 🎯 Workflow

```
User Input → AI Brain → Action Decision → Execute Scan → Generate Voice → Play Audio
```

### Example Flow

**User:** "scan instagram.com for vulnerabilities"

**AI Brain Decision:**
```json
{
  "intent": "vulnerability_scan",
  "risk_level": "high",
  "security_score": 85,
  "action": "run_vuln_scan",
  "attack_simulation": {
    "type": "scan",
    "description": "Checking for common vulnerabilities..."
  },
  "target": "instagram.com",
  "response_text": "Starting vulnerability scan on instagram dot com."
}
```

**Backend:**
1. Executes vulnerability scan
2. Generates voice with Murf TTS
3. Returns results + base64 audio

**Frontend:**
- Displays scan results
- Shows risk assessment
- **Plays audio automatically** 🔊

## 🛠️ Tech Stack

### Backend
- **FastAPI** - Modern Python web framework
- **OpenAI GPT-4o-mini** - AI intelligence
- **Murf Falcon TTS** - Text-to-speech
- **Python-nmap** - Port scanning
- **Bandit** - Security analysis
- **PyJWT** - JWT token analysis

### Frontend
- **React 18** - UI framework
- **Vite** - Build tool
- **Tailwind CSS** - Styling
- **Framer Motion** - Animations
- **GSAP** - Advanced animations
- **React Query** - Data management
- **Axios** - HTTP client

## 📁 Project Structure

```
vibe-hacking-agent/
├── main.py                 # FastAPI application
├── requirements.txt        # Python dependencies
├── .env                    # Environment variables
├── redteam/
│   ├── ai_brain.py        # AI decision engine
│   ├── scanner.py         # Security scanning
│   ├── attacks.py         # Attack simulation
│   ├── tts.py             # Murf TTS integration
│   └── voice_agent.py     # Voice chat agent
├── frontend/
│   ├── src/
│   │   ├── pages/         # React pages
│   │   ├── components/    # Reusable components
│   │   └── utils/         # Utilities
│   ├── package.json       # Node dependencies
│   └── vite.config.js     # Vite configuration
└── README.md              # This file
```

## 🔑 API Endpoints

### Main Endpoints

**POST /analyze**
- Analyzes user commands with AI Brain
- Executes appropriate actions
- Returns results + voice audio

**POST /scan**
- Executes security scans
- Supports multiple scan types
- Returns detailed results

**POST /tts**
- Converts text to speech
- Returns base64 audio
- Supports multiple voices

**POST /voice-agent**
- Chat with AI assistant
- Returns text + audio response
- Maintains conversation history

**GET /health**
- Health check endpoint
- Returns component status

## 🎤 Available Voices

- **Natalie** - US Female (Default)
- **Matthew** - US Male
- **Charles** - UK Male
- **Terrell** - US Male

## 🔒 Security Features

- **Risk Assessment** - Automatic risk level calculation
- **Security Scoring** - 1-100 security score
- **Attack Simulation** - Safe testing environment
- **JWT Analysis** - Token security validation
- **Vulnerability Detection** - Common security issues
- **Port Scanning** - Network reconnaissance

## 📊 AI Brain Actions

The AI Brain can decide between 6 actions:

1. **run_port_scan** - Port scanning
2. **run_vuln_scan** - Vulnerability scanning
3. **analyze_jwt** - JWT token analysis
4. **explain** - Security education
5. **summarize** - Log summarization
6. **respond** - Normal conversation

## 🎨 UI Features

- **Cyber-themed Design** - Futuristic interface
- **Animated Components** - Smooth transitions
- **Particle Background** - Dynamic visuals
- **Waveform Visualizer** - Audio playback visualization
- **Typing Indicators** - Real-time feedback
- **Status Widgets** - Live system status
- **Responsive Layout** - Mobile-friendly

## 🚧 Development

### Run Tests
```bash
python test_workflow.py
```

### Build Frontend
```bash
cd frontend
npm run build
```

### Lint Code
```bash
# Python
flake8 .

# JavaScript
cd frontend
npm run lint
```

## 📝 Environment Variables

```env
# OpenAI Configuration
OPENAI_API_KEY=your-openai-api-key
OPENAI_MODEL=gpt-4o-mini

# Murf TTS Configuration
MURF_API_KEY=your-murf-api-key

# Server Configuration
HOST=0.0.0.0
PORT=8000
```

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- **OpenAI** - GPT-4o-mini AI model
- **Murf AI** - Falcon TTS engine
- **FastAPI** - Modern Python web framework
- **React** - UI library
- **Tailwind CSS** - Utility-first CSS framework

## 📧 Contact

For questions or support, please open an issue on GitHub.

## 🎉 Features Showcase

### Real-time Voice Responses
Audio plays automatically in the browser - no downloads needed!

### Intelligent Decision Making
AI Brain understands natural language and chooses the right action.

### Comprehensive Security Scanning
Multiple scan types for thorough security assessment.

### Beautiful UI
Cyberpunk-inspired design with smooth animations.

---

**Built with ❤️ for cybersecurity professionals**
