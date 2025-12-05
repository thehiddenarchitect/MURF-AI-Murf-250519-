# Frontend Integration Guide

## Overview

This guide shows how to integrate the Vibe Hacking Agent backend with your frontend (bolt.diy or any framework).

## Architecture Flow

```
User Voice Input (ASR)
    ↓
Frontend captures text
    ↓
POST /analyze → Backend AI processes command
    ↓
Frontend receives JSON + audio flag
    ↓
POST /scan → Execute actual security scan
    ↓
POST /tts → Generate voice response
    ↓
Frontend plays audio to user
```

## Step-by-Step Integration

### 1. Capture User Voice Input

```javascript
// Using Web Speech API (ASR)
const recognition = new webkitSpeechRecognition();
recognition.continuous = false;
recognition.interimResults = false;

recognition.onresult = async (event) => {
  const userText = event.results[0][0].transcript;
  console.log("User said:", userText);
  
  // Send to backend
  await analyzeCommand(userText);
};

recognition.start();
```

### 2. Send Command to Backend

```javascript
async function analyzeCommand(text) {
  try {
    const response = await fetch('http://localhost:8000/analyze', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        text: text,
        context: {} // Optional context
      })
    });
    
    const data = await response.json();
    console.log("AI Analysis:", data);
    
    // Display results
    displayAnalysis(data);
    
    // Execute scan if needed
    if (data.actions_required) {
      await executeScan(data.backend_action);
    }
    
    // Play voice response
    await playVoiceResponse(data.voice_response);
    
  } catch (error) {
    console.error("Error:", error);
  }
}
```

### 3. Display Analysis Results

```javascript
function displayAnalysis(data) {
  // Update UI with analysis
  document.getElementById('intent').textContent = data.intent;
  document.getElementById('risk-level').textContent = data.risk_level;
  document.getElementById('security-score').textContent = data.security_score;
  
  // Show vulnerabilities
  const vulnList = document.getElementById('vulnerabilities');
  vulnList.innerHTML = '';
  data.vulnerabilities_found.forEach(vuln => {
    const li = document.createElement('li');
    li.textContent = vuln;
    vulnList.appendChild(li);
  });
  
  // Show recommendations
  document.getElementById('recommendations').textContent = data.recommended_fix;
}
```

### 4. Execute Security Scan

```javascript
async function executeScan(backendAction) {
  if (!backendAction.endpoint) return;
  
  try {
    const response = await fetch(`http://localhost:8000${backendAction.endpoint}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(backendAction.payload)
    });
    
    const scanResult = await response.json();
    console.log("Scan Result:", scanResult);
    
    // Display scan results
    displayScanResults(scanResult);
    
  } catch (error) {
    console.error("Scan error:", error);
  }
}
```

### 5. Play Voice Response

```javascript
async function playVoiceResponse(text) {
  try {
    // Option 1: Get audio from TTS endpoint
    const response = await fetch('http://localhost:8000/tts', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        text: text,
        voice: 'en-US-neural-2-male'
      })
    });
    
    const audioBlob = await response.blob();
    const audioUrl = URL.createObjectURL(audioBlob);
    
    const audio = new Audio(audioUrl);
    audio.play();
    
    // Option 2: Use browser's built-in TTS (fallback)
    // const utterance = new SpeechSynthesisUtterance(text);
    // speechSynthesis.speak(utterance);
    
  } catch (error) {
    console.error("TTS error:", error);
    // Fallback to browser TTS
    const utterance = new SpeechSynthesisUtterance(text);
    speechSynthesis.speak(utterance);
  }
}
```

### 6. Display Scan Results

```javascript
function displayScanResults(result) {
  const resultsDiv = document.getElementById('scan-results');
  
  // Clear previous results
  resultsDiv.innerHTML = '';
  
  // Show scan type and target
  resultsDiv.innerHTML += `
    <h3>Scan Complete: ${result.scan_type}</h3>
    <p>Target: ${result.target}</p>
    <p>Risk Score: ${result.risk_score}/100</p>
  `;
  
  // Show vulnerabilities
  if (result.result.vulnerabilities) {
    const vulnDiv = document.createElement('div');
    vulnDiv.innerHTML = '<h4>Vulnerabilities Found:</h4>';
    
    result.result.vulnerabilities.forEach(vuln => {
      vulnDiv.innerHTML += `
        <div class="vulnerability ${vuln.severity}">
          <strong>${vuln.type}</strong>
          <p>${vuln.description}</p>
        </div>
      `;
    });
    
    resultsDiv.appendChild(vulnDiv);
  }
}
```

## Complete React Example

```jsx
import React, { useState, useEffect } from 'react';

function VibeHackingAgent() {
  const [isListening, setIsListening] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const [scanResults, setScanResults] = useState(null);
  const [loading, setLoading] = useState(false);

  const startListening = () => {
    const recognition = new webkitSpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);

    recognition.onresult = async (event) => {
      const text = event.results[0][0].transcript;
      await analyzeCommand(text);
    };

    recognition.start();
  };

  const analyzeCommand = async (text) => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:8000/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text })
      });
      
      const data = await response.json();
      setAnalysis(data);
      
      // Play voice response
      await playVoice(data.voice_response);
      
      // Execute scan if needed
      if (data.actions_required) {
        await executeScan(data.backend_action);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const executeScan = async (action) => {
    try {
      const response = await fetch(`http://localhost:8000${action.endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(action.payload)
      });
      
      const result = await response.json();
      setScanResults(result);
    } catch (error) {
      console.error(error);
    }
  };

  const playVoice = async (text) => {
    try {
      const response = await fetch('http://localhost:8000/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text })
      });
      
      const blob = await response.blob();
      const audio = new Audio(URL.createObjectURL(blob));
      audio.play();
    } catch (error) {
      // Fallback to browser TTS
      const utterance = new SpeechSynthesisUtterance(text);
      speechSynthesis.speak(utterance);
    }
  };

  return (
    <div className="vibe-hacking-agent">
      <h1>Vibe Hacking Agent</h1>
      
      <button onClick={startListening} disabled={isListening || loading}>
        {isListening ? '🎤 Listening...' : '🎤 Start Voice Command'}
      </button>
      
      {loading && <div className="loading">Processing...</div>}
      
      {analysis && (
        <div className="analysis">
          <h2>Analysis</h2>
          <p><strong>Intent:</strong> {analysis.intent}</p>
          <p><strong>Risk Level:</strong> {analysis.risk_level}</p>
          <p><strong>Security Score:</strong> {analysis.security_score}/100</p>
          <p><strong>Recommendation:</strong> {analysis.recommended_fix}</p>
        </div>
      )}
      
      {scanResults && (
        <div className="scan-results">
          <h2>Scan Results</h2>
          <p><strong>Target:</strong> {scanResults.target}</p>
          <p><strong>Risk Score:</strong> {scanResults.risk_score}/100</p>
          
          {scanResults.result.vulnerabilities && (
            <div className="vulnerabilities">
              <h3>Vulnerabilities Found:</h3>
              {scanResults.result.vulnerabilities.map((vuln, idx) => (
                <div key={idx} className={`vuln ${vuln.severity}`}>
                  <strong>{vuln.type}</strong>
                  <p>{vuln.description}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default VibeHackingAgent;
```

## API Endpoints Reference

### POST /analyze
**Purpose**: Analyze security command with AI

**Request**:
```json
{
  "text": "scan example.com for vulnerabilities",
  "context": {}
}
```

**Response**:
```json
{
  "intent": "Perform vulnerability scan",
  "risk_level": "medium",
  "security_score": 50,
  "voice_response": "Beginning vulnerability scan...",
  "backend_action": {
    "endpoint": "/scan",
    "payload": {"target": "example.com", "scan_type": "vuln"}
  }
}
```

### POST /scan
**Purpose**: Execute security scan

**Request**:
```json
{
  "target": "example.com",
  "scan_type": "vuln",
  "options": {}
}
```

**Response**:
```json
{
  "scan_type": "vuln",
  "target": "example.com",
  "result": {
    "vulnerabilities": [...]
  },
  "risk_score": 65
}
```

### POST /tts
**Purpose**: Generate speech audio

**Request**:
```json
{
  "text": "Security scan complete",
  "voice": "en-US-neural-2-male"
}
```

**Response**: Audio stream (MP3)

## Error Handling

```javascript
async function handleRequest(url, options) {
  try {
    const response = await fetch(url, options);
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error('Request failed:', error);
    
    // Show user-friendly error
    showError('Connection failed. Please check if the backend is running.');
    
    // Fallback voice message
    const utterance = new SpeechSynthesisUtterance(
      'Sorry, I could not connect to the security system.'
    );
    speechSynthesis.speak(utterance);
  }
}
```

## CORS Configuration

The backend already has CORS enabled. For production, update `main.py`:

```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=["https://your-frontend-domain.com"],  # Specific domain
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

## Testing

Test the integration:

```bash
# 1. Start backend
python main.py

# 2. Test from browser console
fetch('http://localhost:8000/analyze', {
  method: 'POST',
  headers: {'Content-Type': 'application/json'},
  body: JSON.stringify({text: 'scan example.com'})
})
.then(r => r.json())
.then(console.log);
```

## Deployment

For production deployment:

1. **Backend**: Deploy to cloud (AWS, GCP, Heroku)
2. **Update CORS**: Set specific frontend domain
3. **HTTPS**: Use SSL certificates
4. **Environment Variables**: Set API keys securely
5. **Rate Limiting**: Add rate limiting middleware

## Support

For issues or questions, check:
- Backend logs: Check terminal running `python main.py`
- API docs: http://localhost:8000/docs
- Health check: http://localhost:8000/health
