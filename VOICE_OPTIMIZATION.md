# Voice Optimization Guide

## Overview

The Vibe Hacking Agent is optimized for voice output using Murf Falcon TTS. All AI responses follow voice-friendly guidelines for natural speech.

## Voice Response Rules

### ✅ DO:
- Keep sentences short (under 20 words)
- Use plain, conversational language
- Speak URLs as "dot" (example.com → "example dot com")
- Speak IPs as "dot" (192.168.1.1 → "192 dot 168 dot 1 dot 1")
- End with what happens next
- Use active voice
- Be friendly and professional

### ❌ DON'T:
- Use emojis or special characters
- Use markdown formatting
- Include technical jargon in voice responses
- Make responses longer than 3 sentences
- Use abbreviations without explanation
- Include URLs in raw format

## Example Transformations

### Bad (Not Voice-Friendly):
```
"Initiating vuln scan on https://example.com/login?id=123 🔍 
Checking for: SQLi, XSS, CSRF, etc..."
```

### Good (Voice-Optimized):
```
"Starting vulnerability scan on example dot com. 
Looking for security weaknesses now."
```

## Voice Response Templates

### Vulnerability Scan:
```
"Beginning vulnerability scan on [target]. Looking for security weaknesses now."
```

### SQL Injection Test:
```
"Testing [target] for SQL injection. Checking database security."
```

### Port Scan:
```
"Starting port scan on [target]. Checking for open ports and services."
```

### XSS Test:
```
"Scanning [target] for cross site scripting vulnerabilities. Testing input validation."
```

### JWT Analysis:
```
"Analyzing JWT token security. Checking for weak algorithms and expiration."
```

### Brute Force:
```
"Simulating brute force attack on [target]. Testing password strength."
```

### Error Response:
```
"Sorry, I had trouble understanding that. Could you please rephrase your request?"
```

## System Prompt for LLM

The AI brain uses this voice-optimized system prompt:

```
You are the voice assistant of Vibe Hacking Agent, an expert cybersecurity red-team AI.

Voice Response Rules:
- Keep sentences short and natural, suitable for speaking
- Use plain language, avoid technical jargon in voice responses
- No emojis, markdown, or special characters
- Make it sound conversational and friendly
- Limit to 2-3 sentences maximum
- End with what will happen next
```

## Testing Voice Responses

Run the test script to see voice-optimized responses:

```bash
python test_voice.py
```

This will show how different security commands are converted to natural speech.

## Integration with TTS

The voice responses are designed to work seamlessly with Murf Falcon TTS:

```python
# Get AI analysis
analysis = await ai_brain.process_command("scan example.com")

# Extract voice response
voice_text = analysis["voice_response"]
# "Beginning vulnerability scan on example dot com. Looking for security weaknesses now."

# Generate speech
audio = await tts.generate_speech(voice_text)
```

## Best Practices

1. **Target Formatting**: Always convert URLs/IPs to spoken format
   - `example.com` → `"example dot com"`
   - `192.168.1.1` → `"192 dot 168 dot 1 dot 1"`

2. **Technical Terms**: Use plain language equivalents
   - `SQLi` → `"SQL injection"`
   - `XSS` → `"cross site scripting"`
   - `CSRF` → `"cross site request forgery"`

3. **Action Clarity**: Always state what's happening
   - ✅ "Starting port scan"
   - ❌ "Port scan initiated"

4. **Length Control**: Keep under 50 words total
   - Shorter responses = better TTS quality
   - Easier for users to understand

5. **Emotion**: Maintain professional but friendly tone
   - ✅ "Looking for security weaknesses now"
   - ❌ "Executing vulnerability detection protocol"

## Response Structure

Every AI response includes:

```json
{
  "voice_response": "Natural language for TTS (2-3 sentences max)",
  "intent": "Technical description for logs",
  "recommended_fix": "Technical recommendations (not spoken)"
}
```

The `voice_response` field is specifically optimized for TTS, while other fields can contain technical details.

## Customization

To customize voice responses, edit `redteam/ai_brain.py`:

```python
voice_responses = {
    "port": "Your custom port scan message",
    "vuln": "Your custom vulnerability scan message",
    # ... etc
}
```

## Testing Checklist

Before deploying, verify:
- [ ] No emojis in voice responses
- [ ] No markdown formatting
- [ ] URLs converted to "dot" format
- [ ] Sentences under 20 words
- [ ] Total response under 50 words
- [ ] Natural when read aloud
- [ ] Clear action statement
- [ ] Friendly, professional tone

## Example Test

```python
# Input
"scan https://example.com/admin for SQL injection"

# Voice Response (Good)
"Testing example dot com admin page for SQL injection. Checking database security."

# Not This (Bad)
"Initiating SQLi vuln scan on https://example.com/admin 🔍"
```
