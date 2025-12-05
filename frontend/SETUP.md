# Quick Setup Guide

## Prerequisites

- Node.js 18+ installed
- npm or yarn package manager
- Backend server running on http://localhost:8000

## Installation Steps

### 1. Install Dependencies

```bash
cd frontend
npm install
```

This will install:
- React 18.2.0
- React Router DOM 6.20.0
- Axios 1.6.2
- Framer Motion 10.16.16
- React Hot Toast 2.4.1
- Lucide React 0.294.0
- Tailwind CSS 3.3.6
- Vite 5.0.8

### 2. Start Development Server

```bash
npm run dev
```

The app will start at: **http://localhost:3000**

### 3. Verify Backend Connection

1. Open http://localhost:3000
2. Check the top navigation bar
3. Backend status should show "online" (green indicator)

If offline:
- Ensure backend is running: `python main.py`
- Check backend is on http://localhost:8000
- Verify CORS is enabled in backend

## Quick Test

### Test Dashboard
1. Navigate to http://localhost:3000
2. You should see system component cards
3. All components should show "operational"

### Test Analyze
1. Click "Analyze" in sidebar
2. Enter: "scan example.com for vulnerabilities"
3. Click "Analyze Command"
4. You should see AI-generated response

### Test Scanner
1. Click "Scanner" in sidebar
2. Enter target: "example.com"
3. Select scan type: "Vulnerability Scan"
4. Click "Start Scan"
5. View results

### Test Voice
1. Click "Voice" in sidebar
2. Enter text: "Security scan complete"
3. Select voice
4. Click "Generate Speech"
5. Play audio

## Common Issues

### Port 3000 Already in Use

```bash
npm run dev -- --port 3001
```

### Dependencies Installation Failed

```bash
rm -rf node_modules package-lock.json
npm cache clean --force
npm install
```

### Backend Connection Failed

1. Check backend is running:
```bash
curl http://localhost:8000/health
```

2. If not running, start it:
```bash
cd ..
python main.py
```

### Build Errors

```bash
npm run build
```

If errors occur, check:
- Node.js version (should be 18+)
- All dependencies installed
- No syntax errors in code

## Production Build

```bash
npm run build
npm run preview
```

Build output will be in `dist/` directory.

## Next Steps

1. ✅ Frontend running
2. ✅ Backend connected
3. 🎨 Customize colors in `tailwind.config.js`
4. 🔧 Modify components in `src/components/`
5. 📄 Add new pages in `src/pages/`
6. 🚀 Deploy to production

## File Structure

```
frontend/
├── src/
│   ├── components/     # Reusable components
│   ├── pages/          # Page components
│   ├── utils/          # Utilities (API, helpers)
│   ├── App.jsx         # Main app
│   ├── main.jsx        # Entry point
│   └── index.css       # Global styles
├── public/             # Static assets
├── index.html          # HTML template
├── package.json        # Dependencies
├── vite.config.js      # Vite configuration
└── tailwind.config.js  # Tailwind configuration
```

## Development Workflow

1. **Make Changes**: Edit files in `src/`
2. **Auto Reload**: Changes appear instantly
3. **Check Console**: Look for errors in browser console
4. **Test Features**: Test each feature after changes
5. **Build**: Run `npm run build` before deploying

## Useful Commands

```bash
# Development
npm run dev              # Start dev server
npm run dev -- --port 3001  # Use different port

# Production
npm run build            # Build for production
npm run preview          # Preview production build

# Maintenance
npm install              # Install dependencies
npm update               # Update dependencies
npm audit fix            # Fix security issues
```

## Tips

1. **Hot Reload**: Save files to see changes instantly
2. **DevTools**: Use React DevTools browser extension
3. **Tailwind**: Use Tailwind CSS IntelliSense VS Code extension
4. **Debugging**: Check browser console and network tab
5. **Performance**: Use React Profiler for optimization

## Support

If you encounter issues:

1. Check this guide
2. Review `README.md`
3. Check browser console for errors
4. Verify backend is running
5. Check network tab in DevTools

---

Happy coding! 🚀
