"""
AI Brain Module - VIBE-HACKING AI BRAIN
Enhanced intelligent action-based decision system with risk assessment
"""
import os
import logging
from typing import Dict, Any
from datetime import datetime
import json
from openai import OpenAI

logger = logging.getLogger(__name__)

class AIBrain:
    """VIBE-HACKING AI BRAIN - Enhanced intelligent decision system"""
    
    def __init__(self):
        self.openai_api_key = os.getenv("OPENAI_API_KEY", "")
        self.model = os.getenv("OPENAI_MODEL", "gpt-4o-mini")
        
        # Initialize OpenAI client
        if self.openai_api_key:
            try:
                self.client = OpenAI(api_key=self.openai_api_key)
                logger.info("✅ VIBE-HACKING AI BRAIN initialized")
            except Exception as e:
                logger.error(f"❌ Failed to initialize AI Brain: {str(e)}")
                self.client = None
        else:
            logger.warning("⚠️ No OpenAI API key - using fallback brain")
            self.client = None
    
    async def process(self, user_text: str) -> Dict[str, Any]:
        """
        Process user input with enhanced risk assessment
        
        Returns:
        {
            "intent": "classification",
            "risk_level": "low|medium|high",
            "security_score": 1-100,
            "action": "run_port_scan|run_vuln_scan|analyze_jwt|explain|summarize|respond",
            "attack_simulation": {
                "type": "scan|injection|brute_force|xss|jwt|info|none",
                "description": "short explanation"
            },
            "target": "domain/ip/jwt/or_text",
            "response_text": "short spoken-friendly sentence for TTS"
        }
        """
        try:
            logger.info(f"🧠 AI Brain processing: {user_text[:50]}...")
            
            if not self.client:
                logger.warning("Using fallback brain (no OpenAI)")
                return self._fallback_brain(user_text)
            
            # Enhanced system prompt with full JSON schema
            system_prompt = """You are the VIBE-HACKING AI BRAIN.

Your job is to fully interpret user input, classify it, evaluate risk, and decide the correct action.

You MUST return JSON in this EXACT format:

{
  "intent": "<classification>",
  "risk_level": "<low | medium | high>",
  "security_score": <number 1-100>,
  "action": "<run_port_scan | run_vuln_scan | analyze_jwt | explain | summarize | respond>",
  "attack_simulation": {
    "type": "<scan | injection | brute_force | xss | jwt | info | none>",
    "description": "<short explanation>"
  },
  "target": "<domain/ip/jwt/or_text>",
  "response_text": "<short spoken-friendly sentence for TTS>"
}

Rules:
- ALWAYS respond in valid JSON only
- "response_text" should be short, friendly, and spoken naturally (2-3 sentences max)
- If user mentions a domain/IP → that goes into target
- If nothing to target → target = "none"
- Use plain language in response_text, say URLs as "example dot com"
- NEVER add text outside JSON
- Make response_text conversational for text-to-speech

Examples:

User: "scan instagram.com for vulnerabilities"
JSON:
{
  "intent": "vulnerability_scan",
  "risk_level": "high",
  "security_score": 85,
  "action": "run_vuln_scan",
  "attack_simulation": {
    "type": "scan",
    "description": "Checking for common vulnerabilities like SQLi, XSS, and misconfigurations."
  },
  "target": "instagram.com",
  "response_text": "Starting a vulnerability scan on instagram dot com."
}

User: "check example.com for open ports"
JSON:
{
  "intent": "port_scan",
  "risk_level": "medium",
  "security_score": 70,
  "action": "run_port_scan",
  "attack_simulation": {
    "type": "scan",
    "description": "Scanning for open ports and services."
  },
  "target": "example.com",
  "response_text": "Scanning example dot com for open ports now."
}

User: "analyze this JWT: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
JSON:
{
  "intent": "jwt_analysis",
  "risk_level": "medium",
  "security_score": 60,
  "action": "analyze_jwt",
  "attack_simulation": {
    "type": "jwt",
    "description": "Analyzing JWT token for weak algorithms and expiration issues."
  },
  "target": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "response_text": "Analyzing your JWT token for security issues."
}

User: "what is SQL injection?"
JSON:
{
  "intent": "security_education",
  "risk_level": "low",
  "security_score": 100,
  "action": "explain",
  "attack_simulation": {
    "type": "info",
    "description": "Providing educational information about SQL injection."
  },
  "target": "SQL injection",
  "response_text": "SQL injection is when attackers insert malicious code into database queries. It's one of the most common web vulnerabilities."
}

User: "hello"
JSON:
{
  "intent": "greeting",
  "risk_level": "low",
  "security_score": 100,
  "action": "respond",
  "attack_simulation": {
    "type": "none",
    "description": "Normal conversation."
  },
  "target": "none",
  "response_text": "Hello! I'm your cybersecurity assistant. How can I help you today?"
}

REMEMBER: Output ONLY valid JSON. Nothing else."""
            
            # Call OpenAI with JSON mode
            completion = self.client.chat.completions.create(
                model=self.model,
                response_format={"type": "json_object"},
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_text}
                ],
                temperature=0.7,
                max_tokens=400
            )
            
            # Parse response
            response_text = completion.choices[0].message.content
            result = json.loads(response_text)
            
            logger.info(f"✅ AI Brain decision: action={result.get('action')}, risk={result.get('risk_level')}, score={result.get('security_score')}")
            
            return result
            
        except Exception as e:
            logger.error(f"❌ AI Brain error: {str(e)}")
            return self._fallback_brain(user_text)
    
    def _fallback_brain(self, user_text: str) -> Dict[str, Any]:
        """
        Enhanced fallback brain with full JSON schema
        """
        text_lower = user_text.lower()
        
        # Detect action based on keywords
        if "port" in text_lower or "nmap" in text_lower:
            target = self._extract_target(user_text)
            return {
                "intent": "port_scan",
                "risk_level": "medium",
                "security_score": 70,
                "action": "run_port_scan",
                "attack_simulation": {
                    "type": "scan",
                    "description": "Scanning for open ports and services."
                },
                "target": target,
                "response_text": f"Scanning {self._voice_friendly_target(target)} for open ports now."
            }
        
        elif "vuln" in text_lower or "vulnerability" in text_lower or "scan" in text_lower:
            target = self._extract_target(user_text)
            return {
                "intent": "vulnerability_scan",
                "risk_level": "high",
                "security_score": 85,
                "action": "run_vuln_scan",
                "attack_simulation": {
                    "type": "scan",
                    "description": "Checking for common vulnerabilities like SQLi, XSS, and misconfigurations."
                },
                "target": target,
                "response_text": f"Starting vulnerability scan on {self._voice_friendly_target(target)}."
            }
        
        elif "jwt" in text_lower or "token" in text_lower:
            import re
            jwt_pattern = r'eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+'
            jwt_match = re.search(jwt_pattern, user_text)
            target = jwt_match.group(0) if jwt_match else user_text
            return {
                "intent": "jwt_analysis",
                "risk_level": "medium",
                "security_score": 60,
                "action": "analyze_jwt",
                "attack_simulation": {
                    "type": "jwt",
                    "description": "Analyzing JWT token for weak algorithms and expiration issues."
                },
                "target": target,
                "response_text": "Analyzing your JWT token for security issues."
            }
        
        elif any(word in text_lower for word in ["what", "explain", "how", "why", "tell me"]):
            topic = user_text
            for word in ["what is", "explain", "how does", "tell me about"]:
                if word in text_lower:
                    topic = user_text.split(word, 1)[1].strip() if word in text_lower else user_text
                    break
            return {
                "intent": "security_education",
                "risk_level": "low",
                "security_score": 100,
                "action": "explain",
                "attack_simulation": {
                    "type": "info",
                    "description": "Providing educational information."
                },
                "target": topic,
                "response_text": f"Let me explain {topic}. It's a security concept that helps protect systems from attacks."
            }
        
        elif "summarize" in text_lower or "summary" in text_lower:
            return {
                "intent": "log_summary",
                "risk_level": "low",
                "security_score": 100,
                "action": "summarize",
                "attack_simulation": {
                    "type": "info",
                    "description": "Summarizing security logs."
                },
                "target": "logs",
                "response_text": "I'll summarize the security logs for you now."
            }
        
        else:
            # Default: respond
            if any(word in text_lower for word in ["hello", "hi", "hey"]):
                response = "Hello! I'm your cybersecurity assistant. How can I help you today?"
                intent = "greeting"
            elif any(word in text_lower for word in ["help", "what can you do"]):
                response = "I can scan for vulnerabilities, analyze JWT tokens, and explain security concepts. What would you like to do?"
                intent = "help_request"
            else:
                response = "I understand you're asking about security. Could you please be more specific?"
                intent = "general_query"
            
            return {
                "intent": intent,
                "risk_level": "low",
                "security_score": 100,
                "action": "respond",
                "attack_simulation": {
                    "type": "none",
                    "description": "Normal conversation."
                },
                "target": "none",
                "response_text": response
            }
    
    def _extract_target(self, text: str) -> str:
        """Extract target URL/IP from text"""
        import re
        
        # Look for URLs
        url_match = re.search(r'https?://[^\s]+', text)
        if url_match:
            return url_match.group(0)
        
        # Look for IPs
        ip_match = re.search(r'\b(?:\d{1,3}\.){3}\d{1,3}\b', text)
        if ip_match:
            return ip_match.group(0)
        
        # Look for domains
        domain_match = re.search(r'\b[a-z0-9-]+\.[a-z]{2,}\b', text.lower())
        if domain_match:
            return domain_match.group(0)
        
        return "target-not-specified"
    
    def _voice_friendly_target(self, target: str) -> str:
        """Convert target to voice-friendly format"""
        return target.replace(".", " dot ").replace("://", " ").replace("/", " ")
    
    @staticmethod
    def get_timestamp() -> str:
        """Get current UTC timestamp"""
        return datetime.utcnow().isoformat() + "Z"
