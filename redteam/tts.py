"""
Murf TTS Module - REWRITTEN
Converts text to speech using Murf SDK
Returns base64 audio (same pattern as test.py)
"""
import os
import logging
from typing import Optional
import base64
import httpx
from murf import Murf

logger = logging.getLogger(__name__)

class MurfTTS:
    """Murf TTS wrapper - converts text to base64 audio"""
    
    def __init__(self):
        self.api_key = os.getenv("MURF_API_KEY", "")
        self.timeout = 30.0
        
        # Initialize Murf client (same pattern as test.py)
        if self.api_key:
            try:
                self.client = Murf(api_key=self.api_key)
                logger.info("✅ Murf SDK initialized")
            except Exception as e:
                logger.error(f"❌ Failed to initialize Murf: {str(e)}")
                self.client = None
        else:
            logger.warning("⚠️ No Murf API key configured")
            self.client = None
    
    async def generate_speech(self, text: str, voice: Optional[str] = None) -> Optional[str]:
        """
        Generate speech from text using Murf SDK
        
        Workflow (same as test.py):
        1. Call Murf API with text
        2. Get audio URL
        3. Download audio file
        4. Convert to base64
        5. Return base64 string
        
        Args:
            text: Text to convert to speech
            voice: Voice ID (default: en-US-natalie)
            
        Returns:
            Base64 encoded audio string or None on error
        """
        try:
            if not self.client:
                logger.warning("Murf client not initialized, using fallback")
                return self._generate_fallback_audio()
            
            logger.info(f"🎤 Generating TTS for: {text[:50]}...")
            
            # Call Murf API (exact same as test.py)
            response = self.client.text_to_speech.generate(
                voice_id=voice or "en-US-natalie",
                text=text,
                multi_native_locale="en-US"
            )
            
            # Get audio URL (same as test.py)
            audio_url = response.audio_file
            logger.info(f"✅ Audio URL received: {audio_url[:80]}...")
            
            if not audio_url:
                logger.error("No audio URL in response")
                return self._generate_fallback_audio()
            
            # Download audio file
            async with httpx.AsyncClient(timeout=self.timeout) as http_client:
                audio_response = await http_client.get(audio_url)
                
                if audio_response.status_code == 200:
                    audio_bytes = audio_response.content
                    logger.info(f"✅ Audio downloaded ({len(audio_bytes)} bytes)")
                    
                    # Convert to base64
                    audio_base64 = base64.b64encode(audio_bytes).decode('utf-8')
                    logger.info(f"✅ Audio converted to base64 ({len(audio_base64)} chars)")
                    
                    return audio_base64
                else:
                    logger.error(f"Failed to download audio: {audio_response.status_code}")
                    return self._generate_fallback_audio()
                    
        except Exception as e:
            logger.error(f"❌ TTS generation error: {str(e)}")
            return self._generate_fallback_audio()
    
    def _generate_fallback_audio(self) -> Optional[str]:
        """
        Generate fallback audio (silent WAV file in base64)
        Used when Murf API is unavailable
        """
        try:
            logger.info("Using fallback audio (silence)")
            
            # Minimal WAV file header (44 bytes) + 1 second of silence
            # WAV format: RIFF header + fmt chunk + data chunk
            wav_header = bytes([
                # RIFF header
                0x52, 0x49, 0x46, 0x46,  # "RIFF"
                0x24, 0x08, 0x00, 0x00,  # File size - 8
                0x57, 0x41, 0x56, 0x45,  # "WAVE"
                # fmt chunk
                0x66, 0x6D, 0x74, 0x20,  # "fmt "
                0x10, 0x00, 0x00, 0x00,  # Chunk size (16)
                0x01, 0x00,              # Audio format (1 = PCM)
                0x01, 0x00,              # Number of channels (1 = mono)
                0x44, 0xAC, 0x00, 0x00,  # Sample rate (44100)
                0x88, 0x58, 0x01, 0x00,  # Byte rate
                0x02, 0x00,              # Block align
                0x10, 0x00,              # Bits per sample (16)
                # data chunk
                0x64, 0x61, 0x74, 0x61,  # "data"
                0x00, 0x08, 0x00, 0x00,  # Data size
            ])
            
            # Add 1 second of silence (44100 samples * 2 bytes = 88200 bytes)
            silence = bytes([0x00] * 2048)
            
            wav_data = wav_header + silence
            
            # Convert to base64
            audio_base64 = base64.b64encode(wav_data).decode('utf-8')
            
            return audio_base64
            
        except Exception as e:
            logger.error(f"Fallback audio generation error: {str(e)}")
            return None
    
    async def get_available_voices(self) -> list:
        """Get list of available Murf voices"""
        return [
            {
                "id": "en-US-natalie",
                "name": "Natalie (US Female)",
                "language": "en-US",
                "gender": "female"
            },
            {
                "id": "en-US-matthew",
                "name": "Matthew (US Male)",
                "language": "en-US",
                "gender": "male"
            },
            {
                "id": "en-GB-charles",
                "name": "Charles (UK Male)",
                "language": "en-GB",
                "gender": "male"
            },
            {
                "id": "en-US-terrell",
                "name": "Terrell (US Male)",
                "language": "en-US",
                "gender": "male"
            }
        ]
    
    def validate_api_key(self) -> bool:
        """Check if API key is configured"""
        return bool(self.client)
