# 🎤 Voice Agent Integration Guide

## Overview

The Vibe Hacking Agent now includes a complete **Voice Agent** system that integrates:
- **OpenAI ChatGPT** for intelligent conversations
- **Murf Falcon TTS** for natural voice synthesis
- **Web Speech API** for voice input (browser-based)

---

## 🏗️ Architecture

```
User Voice Input (Browser Speech Recognition)
    ↓
Frontend captures text
    ↓
POST /voice-agent → OpenAI ChatGPT processes message
    ↓
AI generates response
    ↓
Murf Falcon TTS converts to speech
    ↓
Frontend plays audio + displays text
```

---

## 🔧 Backend Components

### 1. Voice Agent Module (`redteam/voice_agent.py`)

**Features**:
- OpenAI ChatGPT integration
- Conversation history management
- Streaming support
- Fallback responses
- Cybersecurity-focused system prompt

**Key Methods**:
```python
async def chat(user_message, include_history=True)
    # Get AI response with conversation context
    
async def chat_stream(user_message, include_history=True)
    # Stream AI response word by word
    
def clear_history()
    # Clear conversation history
    
def get_history()
    # Get conversation history
```

### 2. Enhanced TTS Module (`redteam/tts.py`)

**New Features**:
- Murf Falcon API integration
- Streaming support
- Multiple voice options
- MP3 audio generation

**Murf Falcon Voices**:
- `en-US-matthew` - Matthew (US Male)
- `en-US-natalie` - Natalie (US Female)
- `en-GB-charles` - Charles (UK Male)
- `en-US-terrell` - Terrell (US Male)

**API Format**:
```python
{
    "voice_id": "en-US-matthew",
    "text": "Your text here",
    "multi_native_locale": "en-US",
    "model": "FALCON",
    "format": "MP3",
    "sampleRate": 24000,
    "channelType": "MONO"
}
```

---

## 🌐 API Endpoints

### 1. POST /voice-agent

**Purpose**: Get AI response with optional audio generation

**Request**:
```json
{
  "message": "What is SQL injection?",
  "include_history": true,
  "generate_audio": true,
  "voice": "en-US-matthew"
}
```

**Response**:
```json
{
  "success": true,
  "user_message": "What is SQL injection?",
  "ai_response": "SQL injection is a code injection technique...",
  "timestamp": "2025-12-04T10:30:00Z",
  "model": "gpt-4",
  "tokens_used": 150,
  "audio_available": true,
  "audio_size": 45678
}
```

---

### 2. POST /voice-agent-audio

**Purpose**: Get AI response as audio stream directly

**Request**:
```json
{
  "message": "Explain XSS vulnerabilities",
  "include_history": false,
  "voice": "en-US-natalie"
}
```

**Response**: Audio stream (MP3) with headers:
```
Content-Type: audio/mpeg
X-AI-Response: "Cross-site scripting (XSS) is..."
X-Model: gpt-4
X-Tokens: 120
```

---

### 3. GET /voice-agent/history

**Purpose**: Get conversation history

**Response**:
```json
{
  "success": true,
  "history": [
    {"role": "user", "content": "Hello"},
    {"role": "assistant", "content": "Hi! How can I help?"}
  ],
  "count": 2
}
```

---

### 4. DELETE /voice-agent/history

**Purpose**: Clear conversation history

**Response**:
```json
{
  "success": true,
  "message": "Conversation history cleared"
}
```

---

### 5. GET /voice-agent/voices

**Purpose**: Get available Murf Falcon voices

**Response**:
```json
{
  "success": true,
  "voices": [
    {
      "id": "en-US-matthew",
      "name": "Matthew (US Male)",
      "language": "en-US",
      "gender": "male"
    }
  ]
}
```

---

## 💻 Frontend Integration

### Voice Agent Page (`frontend/src/pages/VoiceAgent.jsx`)

**Features**:
- Chat interface with AI
- Voice input (microphone button)
- Voice output (auto-play responses)
- Conversation history
- Voice selection
- Waveform visualizer
- Typing indicator

**Key Components**:
```jsx
// Voice input using Web Speech API
const recognition = new webkitSpeechRecognition()
recognition.onresult = (event) => {
  const transcript = event.results[0][0].transcript
  setMessage(transcript)
}

// Send message to AI
const response = await api.post('/voice-agent', {
  message: userMessage,
  include_history: true,
  generate_audio: true,
  voice: selectedVoice
})

// Play audio response
const audioResponse = await api.post('/voice-agent-audio', {
  message: userMessage,
  voice: selectedVoice
}, { responseType: 'blob' })

const audioUrl = URL.createObjectURL(audioResponse.data)
audio.play()
```

---

## 🔑 Configuration

### Environment Variables

Add to `.env`:
```bash
# OpenAI Configuration
OPENAI_API_KEY=sk-your-openai-api-key-here
OPENAI_MODEL=gpt-4

# Murf TTS Configuration
MURF_API_KEY=your-murf-api-key-here
```

### Get API Keys

**OpenAI**:
1. Visit https://platform.openai.com
2. Sign up / Log in
3. Go to API Keys
4. Create new secret key
5. Copy and add to `.env`

**Murf Falcon TTS**:
1. Visit https://murf.ai
2. Sign up for an account
3. Navigate to API settings
4. Generate API key
5. Copy and add to `.env`

---

## 🎯 Usage Examples

### Example 1: Simple Question

**User**: "What is a vulnerability?"

**AI Response**: "A vulnerability is a weakness in a system that can be exploited by attackers to gain unauthorized access or cause harm. It can exist in software, hardware, or processes."

**Audio**: Natural voice synthesis of the response

---

### Example 2: Security Guidance

**User**: "How do I scan for SQL injection?"

**AI Response**: "To scan for SQL injection, use the Scanner section. Select 'SQL Injection' as the scan type, enter your target URL, and click 'Start Scan'. The system will test various SQL injection payloads."

**Audio**: Voice guidance with clear instructions

---

### Example 3: Platform Help

**User**: "What features does this platform have?"

**AI Response**: "The Vibe Hacking Agent offers vulnerability scanning, attack simulation, AI-powered analysis, voice synthesis, and comprehensive security testing tools. You can perform port scans, test for SQL injection, XSS, and more."

**Audio**: Comprehensive feature overview

---

## 🎨 Frontend Features

### Chat Interface
- User messages on right (cyan gradient)
- AI messages on left (purple gradient)
- Timestamps
- Token usage display
- Audio availability indicator

### Voice Input
- Microphone button
- Real-time speech recognition
- Visual feedback (pulsing when recording)
- Automatic transcription

### Voice Output
- Auto-play AI responses
- Waveform visualizer
- Audio controls
- Download option

### Voice Selection
- 4 voice options
- Easy switching
- Visual selection indicator

---

## 🔧 Customization

### Change System Prompt

Edit `redteam/voice_agent.py`:
```python
self.system_prompt = """Your custom prompt here"""
```

### Add More Voices

Edit `redteam/tts.py`:
```python
def _get_default_voices(self):
    return [
        {
            "id": "your-voice-id",
            "name": "Your Voice Name",
            "language": "en-US",
            "gender": "male"
        }
    ]
```

### Adjust Response Length

Edit `redteam/voice_agent.py`:
```python
"max_tokens": 200,  # Increase for longer responses
```

---

## 🎤 Voice Input Setup

### Browser Support
- Chrome/Edge: ✅ Full support
- Firefox: ⚠️ Limited support
- Safari: ⚠️ Limited support

### Enable Microphone
1. Browser will request microphone permission
2. Click "Allow"
3. Click microphone button to start recording
4. Speak your message
5. Recording stops automatically

---

## 🔊 Voice Output Features

### Auto-Play
- AI responses automatically play
- Can be disabled in settings
- Smooth audio transitions

### Waveform Visualizer
- Real-time visualization
- 40 animated bars
- Synced with audio playback

### Audio Controls
- Play/Pause
- Volume control
- Progress bar
- Download option

---

## 📊 Conversation Management

### History
- Last 10 messages kept
- Provides context for AI
- Can be cleared anytime

### Clear History
- Click "Clear History" button
- Removes all messages
- Starts fresh conversation

---

## 🚀 Testing

### Test Voice Agent

```bash
# Start backend
python main.py

# Test endpoint
curl -X POST http://localhost:8000/voice-agent \
  -H "Content-Type: application/json" \
  -d '{
    "message": "Hello, how are you?",
    "include_history": true,
    "generate_audio": true,
    "voice": "en-US-matthew"
  }'
```

### Test Audio Generation

```bash
curl -X POST http://localhost:8000/voice-agent-audio \
  -H "Content-Type: application/json" \
  -d '{
    "message": "Test audio generation",
    "voice": "en-US-matthew"
  }' \
  --output test_audio.mp3
```

---

## 🐛 Troubleshooting

### No Audio Output
1. Check `MURF_API_KEY` is set
2. Verify API key is valid
3. Check browser audio permissions
4. Try different voice

### Speech Recognition Not Working
1. Use Chrome/Edge browser
2. Allow microphone permission
3. Check microphone is working
4. Try typing instead

### AI Not Responding
1. Check `OPENAI_API_KEY` is set
2. Verify API key is valid
3. Check internet connection
4. Review backend logs

### Conversation Context Lost
1. History might be cleared
2. Check history endpoint
3. Restart conversation

---

## 💡 Best Practices

### For Users
1. Speak clearly for voice input
2. Ask specific questions
3. Use conversation history for context
4. Clear history for new topics

### For Developers
1. Keep responses concise (2-3 sentences)
2. Use plain language
3. Test with different voices
4. Monitor token usage
5. Handle errors gracefully

---

## 📈 Performance

### Response Times
- AI Response: 2-5 seconds
- TTS Generation: 1-3 seconds
- Total: 3-8 seconds

### Token Usage
- Average: 100-200 tokens per exchange
- System prompt: ~150 tokens
- History: ~50 tokens per message

### Audio Quality
- Format: MP3
- Sample Rate: 24000 Hz
- Channel: MONO
- Quality: High (Murf Falcon)

---

## 🎁 Features Summary

✅ **OpenAI ChatGPT Integration**
✅ **Murf Falcon TTS**
✅ **Voice Input (Speech Recognition)**
✅ **Voice Output (Auto-play)**
✅ **Conversation History**
✅ **Multiple Voices**
✅ **Waveform Visualizer**
✅ **Typing Indicator**
✅ **Chat Interface**
✅ **Token Tracking**
✅ **Error Handling**
✅ **Fallback Responses**

---

## 🏆 Complete Integration

You now have a **fully functional voice agent** that:
- Understands natural language
- Provides intelligent responses
- Speaks with natural voice
- Maintains conversation context
- Offers multiple voice options
- Works seamlessly with the platform

**Status**: ✅ **READY TO USE!**

---

**Built with cutting-edge AI technology for cybersecurity professionals** 🚀
