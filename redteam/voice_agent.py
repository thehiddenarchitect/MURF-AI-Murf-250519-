"""
Voice Agent Module - REWRITTEN
Integrates OpenAI ChatGPT with Murf Falcon TTS
Follows exact workflow: User → OpenAI → Murf → Response
"""
import os
import logging
from typing import Optional, List, Dict, Any, AsyncGenerator
from datetime import datetime
import openai

logger = logging.getLogger(__name__)

class VoiceAgent:
    """Voice-enabled conversational AI agent using OpenAI + Murf TTS"""
    
    def __init__(self):
        self.openai_api_key = os.getenv("OPENAI_API_KEY", "")
        self.model = os.getenv("OPENAI_MODEL", "gpt-4o-mini")  # Use latest model
        self.timeout = 60.0
        
        # Initialize OpenAI client (same as test.py pattern)
        if self.openai_api_key:
            try:
                self.openai_client = openai.OpenAI(api_key=self.openai_api_key)
                logger.info("OpenAI client initialized successfully")
            except Exception as e:
                logger.error(f"Failed to initialize OpenAI client: {str(e)}")
                self.openai_client = None
        else:
            logger.warning("No OpenAI API key configured")
            self.openai_client = None
        
        # Conversation history
        self.conversation_history: List[Dict[str, str]] = []
        self.max_history = 10
        
        # System prompt for voice assistant
        self.system_prompt = """You are a helpful cybersecurity voice assistant for the Vibe Hacking Agent platform.

Your role:
- Assist users with security questions
- Explain vulnerabilities and attack vectors clearly
- Provide security recommendations
- Guide users through security scans
- Answer questions about the platform

Guidelines:
- Keep responses concise (2-3 sentences max for voice)
- Use plain language, avoid heavy jargon
- Be friendly and professional
- Make responses natural for text-to-speech conversion

Remember: Your responses will be converted to speech, so keep them conversational."""
    
    async def chat(self, user_message: str, include_history: bool = True) -> Dict[str, Any]:
        """
        Send a message to the AI and get a response
        
        Args:
            user_message: User's message
            include_history: Whether to include conversation history
            
        Returns:
            Dict with response text, audio flag, and metadata
        """
        try:
            if not self.openai_client:
                return self._fallback_response(user_message)
            
            logger.info(f"Processing voice message: {user_message[:50]}...")
            
            # Build messages array
            messages = [{"role": "system", "content": self.system_prompt}]
            
            # Add conversation history if requested
            if include_history and self.conversation_history:
                messages.extend(self.conversation_history[-self.max_history:])
            
            # Add current user message
            messages.append({"role": "user", "content": user_message})
            
            # Call OpenAI API using the new client
            response = self.openai_client.chat.completions.create(
                model=self.model,
                messages=messages,
                temperature=0.7,
                max_tokens=200,  # Keep responses concise for voice
            )
            
            ai_response = response.choices[0].message.content
            
            # Update conversation history
            self.conversation_history.append({"role": "user", "content": user_message})
            self.conversation_history.append({"role": "assistant", "content": ai_response})
            
            # Trim history if too long
            if len(self.conversation_history) > self.max_history * 2:
                self.conversation_history = self.conversation_history[-self.max_history * 2:]
            
            return {
                "success": True,
                "response": ai_response,
                "user_message": user_message,
                "timestamp": datetime.utcnow().isoformat() + "Z",
                "model": self.model,
                "tokens_used": response.usage.total_tokens if response.usage else 0
            }
                    
        except Exception as e:
            logger.error(f"Voice agent error: {str(e)}")
            return self._fallback_response(user_message)
    

    
    def _fallback_response(self, user_message: str) -> Dict[str, Any]:
        """Generate fallback response when OpenAI is unavailable"""
        
        # Simple keyword-based responses
        message_lower = user_message.lower()
        
        if any(word in message_lower for word in ["hello", "hi", "hey"]):
            response = "Hello! I'm your cybersecurity assistant. How can I help you today?"
        elif any(word in message_lower for word in ["scan", "test", "check"]):
            response = "To perform a security scan, please use the Scanner section. I can guide you through the process if needed."
        elif any(word in message_lower for word in ["vulnerability", "vuln", "security"]):
            response = "I can help you understand vulnerabilities. What specific security topic would you like to know about?"
        elif any(word in message_lower for word in ["help", "how", "what"]):
            response = "I'm here to assist with security questions and guide you through the platform. What would you like to know?"
        else:
            response = "I understand you're asking about security. Could you please rephrase your question?"
        
        return {
            "success": True,
            "response": response,
            "user_message": user_message,
            "timestamp": datetime.utcnow().isoformat() + "Z",
            "model": "fallback",
            "tokens_used": 0
        }
    
    def clear_history(self):
        """Clear conversation history"""
        self.conversation_history = []
        logger.info("Conversation history cleared")
    
    def get_history(self) -> List[Dict[str, str]]:
        """Get conversation history"""
        return self.conversation_history.copy()
    
    def set_system_prompt(self, prompt: str):
        """Update system prompt"""
        self.system_prompt = prompt
        logger.info("System prompt updated")
