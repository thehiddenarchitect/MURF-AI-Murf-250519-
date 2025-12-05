# Vibe Hacking Agent - Frontend

A modern, futuristic React frontend for the Vibe Hacking Agent cybersecurity platform.

## Features

- 🎨 **Stunning UI**: Futuristic design with neon highlights and dark mode
- ⚡ **Fast & Responsive**: Built with React 18 and Vite
- 🎭 **Smooth Animations**: Framer Motion for fluid transitions
- 🎯 **Complete Integration**: All backend endpoints connected
- 📱 **Mobile Friendly**: Responsive design for all devices
- 🔔 **Real-time Notifications**: Toast notifications for user feedback

## Tech Stack

- **React 18** - Modern React with hooks
- **Vite** - Lightning-fast build tool
- **Tailwind CSS** - Utility-first CSS framework
- **Framer Motion** - Animation library
- **React Router v6** - Client-side routing
- **Axios** - HTTP client
- **Lucide React** - Beautiful icons
- **React Hot Toast** - Notifications

## Project Structure

```
frontend/
├── src/
│   ├── components/
│   │   ├── Sidebar.jsx          # Navigation sidebar
│   │   └── TopNav.jsx            # Top navigation bar
│   ├── pages/
│   │   ├── Dashboard.jsx         # Main dashboard
│   │   ├── Analyze.jsx           # AI analysis page
│   │   ├── Scanner.jsx           # Security scanner
│   │   ├── Voice.jsx             # TTS voice synthesis
│   │   ├── AttackSim.jsx         # Attack simulator
│   │   └── Logs.jsx              # API logs viewer
│   ├── utils/
│   │   └── api.js                # Axios API configuration
│   ├── App.jsx                   # Main app component
│   ├── main.jsx                  # Entry point
│   └── index.css                 # Global styles
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
└── postcss.config.js
```

## Installation

### Prerequisites

- Node.js 18+ and npm
- Backend server running on http://localhost:8000

### Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The app will open at http://localhost:3000

## Available Scripts

```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run preview  # Preview production build
```

## Pages & Features

### 1. Dashboard
- Backend health status monitoring
- System component status cards
- Quick stats overview
- Recent activity feed

### 2. Analyze
- AI-powered command analysis
- Chat-style interface
- Real-time risk assessment
- Voice response preview
- Example commands

### 3. Scanner
- Multiple scan types (port, vuln, SQLi, XSS, JWT, brute)
- Target input with validation
- Color-coded vulnerability results
- Risk score calculation
- Detailed scan reports

### 4. Voice
- Text-to-speech generation
- Multiple voice options
- Audio player with controls
- Download generated audio
- Voice optimization tips
- Example texts

### 5. Attack Simulator
- Multiple attack types (SQLi, XSS, brute force, CSRF, XXE)
- Authorization warning
- Simulation logs
- Success/failure indicators
- Detailed results

### 6. Logs
- API request/response viewer
- Filter by status (all, success, error)
- Expandable log details
- Timestamp and duration tracking
- Color-coded status indicators

## API Integration

The frontend connects to the backend via Axios. Configuration in `src/utils/api.js`:

```javascript
const api = axios.create({
  baseURL: 'http://localhost:8000',
  timeout: 30000,
})
```

### Endpoints Used

- `GET /health` - Backend health check
- `POST /analyze` - AI command analysis
- `POST /scan` - Security scanning
- `POST /tts` - Text-to-speech
- `POST /attack-sim` - Attack simulation

## Customization

### Colors

Edit `tailwind.config.js` to customize the color scheme:

```javascript
colors: {
  cyber: { /* your colors */ },
  neon: { /* your neon colors */ }
}
```

### Animations

Modify animations in `src/index.css`:

```css
@keyframes glow {
  /* your animation */
}
```

### API URL

Change the API base URL in `vite.config.js` or create a `.env` file:

```
VITE_API_URL=http://your-backend-url:8000
```

## Design System

### Color Palette

- **Primary**: Cyan (#06b6d4) - Main accent color
- **Secondary**: Blue (#3b82f6) - Secondary accent
- **Success**: Green (#10b981) - Success states
- **Warning**: Yellow (#f59e0b) - Warning states
- **Error**: Red (#ef4444) - Error states
- **Background**: Gray-900 (#111827) - Dark background

### Components

#### Cyber Card
```jsx
<div className="cyber-card">
  {/* Content */}
</div>
```

#### Cyber Button
```jsx
<button className="cyber-button">
  Click Me
</button>
```

#### Cyber Input
```jsx
<input className="cyber-input" />
```

### Risk Level Colors

- **Critical**: Red
- **High**: Orange
- **Medium**: Yellow
- **Low**: Green

## Responsive Breakpoints

- **Mobile**: < 768px
- **Tablet**: 768px - 1024px
- **Desktop**: > 1024px

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Performance

- Code splitting with React.lazy
- Optimized bundle size
- Fast refresh in development
- Production build optimization

## Troubleshooting

### Backend Connection Issues

If you can't connect to the backend:

1. Ensure backend is running on http://localhost:8000
2. Check CORS settings in backend
3. Verify API URL in `vite.config.js`

### Build Errors

```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

### Port Already in Use

```bash
# Use a different port
npm run dev -- --port 3001
```

## Development Tips

1. **Hot Reload**: Changes auto-reload in development
2. **React DevTools**: Install for debugging
3. **Tailwind IntelliSense**: VS Code extension recommended
4. **ESLint**: Configure for code quality

## Production Deployment

### Build

```bash
npm run build
```

Output will be in `dist/` directory.

### Deploy Options

- **Vercel**: `vercel deploy`
- **Netlify**: Drag & drop `dist/` folder
- **AWS S3**: Upload `dist/` to S3 bucket
- **Docker**: Create Dockerfile with nginx

### Environment Variables

Create `.env.production`:

```
VITE_API_URL=https://your-production-api.com
```

## Contributing

1. Follow the existing code style
2. Use functional components with hooks
3. Add comments for complex logic
4. Test on multiple screen sizes

## License

MIT License - Use freely for your projects!

## Support

For issues or questions:
- Check backend logs
- Verify API connectivity
- Review browser console
- Check network tab in DevTools

---

Built with ❤️ for cybersecurity professionals
