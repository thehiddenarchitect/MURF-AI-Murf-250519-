# Quick Start Guide

Get the Vibe Hacking Agent running in 5 minutes!

## 1. Install Dependencies

```bash
pip install -r requirements.txt
```

## 2. Configure (Optional)

```bash
# Copy environment template
cp .env.example .env

# Edit .env and add your API keys (optional)
# MURF_API_KEY=your_key_here
# OPENAI_API_KEY=your_key_here
```

**Note**: The system works without API keys using intelligent fallbacks!

## 3. Start Server

```bash
python main.py
```

You should see:
```
INFO:     Uvicorn running on http://0.0.0.0:8000
INFO:     Application startup complete.
```

## 4. Test It!

Open your browser and visit:
```
http://localhost:8000/docs
```

This opens the interactive API documentation where you can test all endpoints!

## 5. Try Your First Command

### Option A: Using the Browser (Swagger UI)

1. Go to http://localhost:8000/docs
2. Click on `POST /analyze`
3. Click "Try it out"
4. Enter this JSON:
```json
{
  "text": "scan example.com for vulnerabilities"
}
```
5. Click "Execute"
6. See the AI-generated response!

### Option B: Using Command Line

```bash
curl -X POST http://localhost:8000/analyze \
  -H "Content-Type: application/json" \
  -d '{"text":"scan example.com for vulnerabilities"}'
```

### Option C: Using PowerShell (Windows)

```powershell
curl -Method POST -Uri "http://localhost:8000/analyze" `
  -ContentType "application/json" `
  -Body '{"text":"scan example.com for vulnerabilities"}'
```

## 6. Test Voice Responses

```bash
python test_voice.py
```

This shows how different commands are converted to natural speech!

## Example Commands to Try

```
"scan example.com for vulnerabilities"
"test SQL injection on login.example.com"
"check JWT token security"
"run port scan on 192.168.1.1"
"simulate brute force attack"
"test for XSS vulnerabilities"
```

## API Endpoints

- **GET** `/` - Service info
- **GET** `/health` - Health check
- **POST** `/analyze` - AI command analysis
- **POST** `/scan` - Execute security scans
- **POST** `/tts` - Text-to-speech
- **POST** `/attack-sim` - Attack simulations

## Common Issues

### Server won't start?
```bash
# Check if port 8000 is already in use
# Try a different port:
uvicorn main:app --reload --port 8001
```

### Can't access 0.0.0.0:8000?
Use `localhost` instead:
```
http://localhost:8000
```

### Dependencies error?
```bash
# Upgrade pip first
python -m pip install --upgrade pip

# Then install requirements
pip install -r requirements.txt
```

## Next Steps

1. ✅ Server running? Great!
2. 📖 Read `README.md` for detailed documentation
3. 🎤 Check `VOICE_OPTIMIZATION.md` for voice features
4. 🌐 See `FRONTEND_INTEGRATION.md` to build your UI
5. 📊 Review `PROJECT_SUMMARY.md` for complete overview

## Quick Frontend Test

Create `test.html`:

```html
<!DOCTYPE html>
<html>
<head>
    <title>Vibe Hacking Agent Test</title>
</head>
<body>
    <h1>Vibe Hacking Agent</h1>
    <button onclick="testAnalyze()">Test Analyze</button>
    <pre id="result"></pre>

    <script>
        async function testAnalyze() {
            const response = await fetch('http://localhost:8000/analyze', {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({
                    text: 'scan example.com for vulnerabilities'
                })
            });
            const data = await response.json();
            document.getElementById('result').textContent = 
                JSON.stringify(data, null, 2);
        }
    </script>
</body>
</html>
```

Open `test.html` in your browser and click the button!

## That's It!

You now have a working AI cybersecurity assistant! 🎉

For more details, check the other documentation files.
