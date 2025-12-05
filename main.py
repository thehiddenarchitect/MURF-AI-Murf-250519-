"""
Vibe Hacking Agent - Main FastAPI Application - REWRITTEN
Follows exact workflow: User → OpenAI → Murf → Response

Workflow:
1. User sends text to /analyze
2. Backend sends text to OpenAI (returns JSON)
3. Backend extracts voice_response and sends to Murf (returns base64 audio)
4. Backend returns: { instruction: {...}, voice: {...} }
"""
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

from fastapi import FastAPI, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, StreamingResponse
from pydantic import BaseModel
from typing import Optional, Dict, Any
import logging

from redteam.ai_brain import AIBrain
from redteam.scanner import SecurityScanner
from redteam.attacks import AttackSimulator
from redteam.tts import MurfTTS
from redteam.voice_agent import VoiceAgent

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Initialize FastAPI app
app = FastAPI(
    title="Vibe Hacking Agent API - REWRITTEN",
    description="Autonomous AI red-team cybersecurity assistant with voice capabilities",
    version="3.0.0"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize components
ai_brain = AIBrain()
scanner = SecurityScanner()
attack_sim = AttackSimulator()
tts = MurfTTS()
voice_agent = VoiceAgent()

# ============================================================================
# REQUEST/RESPONSE MODELS
# ============================================================================

class AnalyzeRequest(BaseModel):
    """Request model for /analyze endpoint"""
    text: str
    context: Optional[Dict[str, Any]] = None

class ScanRequest(BaseModel):
    """Request model for /scan endpoint"""
    target: str
    scan_type: str  # "port", "vuln", "sqli", "xss", "jwt", "brute"
    options: Optional[Dict[str, Any]] = None

class TTSRequest(BaseModel):
    """Request model for /tts endpoint"""
    text: str
    voice: Optional[str] = "en-US-natalie"

class VoiceAgentRequest(BaseModel):
    """Request model for voice agent"""
    message: str
    include_history: Optional[bool] = True
    generate_audio: Optional[bool] = True
    voice: Optional[str] = "en-US-natalie"

# ============================================================================
# MAIN ENDPOINTS
# ============================================================================

@app.get("/")
async def root():
    """Root endpoint"""
    return {
        "service": "Vibe Hacking Agent",
        "status": "operational",
        "version": "3.0.0",
        "workflow": "User → OpenAI → Murf → Response"
    }

@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "components": {
            "ai_brain": "operational" if ai_brain.client else "fallback",
            "scanner": "operational",
            "attack_simulator": "operational",
            "tts": "operational" if tts.client else "fallback",
            "voice_agent": "operational" if voice_agent.openai_client else "fallback"
        }
    }

@app.post("/analyze")
async def analyze_command(request: AnalyzeRequest):
    """
    🎯 MAIN ENDPOINT - Action-based AI Brain System
    
    Workflow:
    1. User sends text command
    2. AI Brain decides action (run_port_scan, run_vuln_scan, analyze_jwt, explain, summarize, respond)
    3. Backend executes the action
    4. Generate voice from response_text
    5. Return: { brain_decision: {...}, analysis_output: {...}, voice_output: {...} }
    
    Input:
        { "text": "scan example.com for vulnerabilities" }
    
    Output:
        {
            "brain_decision": {
                "action": "run_vuln_scan",
                "target": "example.com",
                "response_text": "Starting vulnerability scan..."
            },
            "analysis_output": {
                "scan_results": [...],
                "risk_score": 50
            },
            "voice_output": {
                "audio_base64": "...",
                "voice_id": "en-US-natalie"
            }
        }
    """
    try:
        logger.info(f"📥 /analyze request: {request.text[:50]}...")
        
        # STEP 1: AI Brain decides action
        logger.info("🧠 Step 1: AI Brain processing...")
        brain_decision = await ai_brain.process(request.text)
        action = brain_decision.get("action", "respond")
        target = brain_decision.get("target", "")
        response_text = brain_decision.get("response_text", "Processing your request.")
        
        logger.info(f"✅ AI Brain decision: action={action}, target={target[:30]}")
        
        # STEP 2: Execute action
        logger.info(f"⚙️ Step 2: Executing action: {action}")
        analysis_output = {}
        
        if action == "run_port_scan":
            logger.info(f"🔍 Running port scan on {target}")
            scan_result = await scanner.port_scan(target, {})
            analysis_output = {
                "scan_type": "port",
                "target": target,
                "results": scan_result,
                "risk_score": scanner.calculate_risk_score(scan_result)
            }
        
        elif action == "run_vuln_scan":
            logger.info(f"🔍 Running vulnerability scan on {target}")
            scan_result = await scanner.vulnerability_scan(target, {})
            analysis_output = {
                "scan_type": "vulnerability",
                "target": target,
                "results": scan_result,
                "risk_score": scanner.calculate_risk_score(scan_result)
            }
        
        elif action == "analyze_jwt":
            logger.info(f"🔍 Analyzing JWT token")
            jwt_result = await scanner.analyze_jwt(target, {})
            analysis_output = {
                "scan_type": "jwt",
                "results": jwt_result,
                "risk_score": scanner.calculate_risk_score(jwt_result)
            }
        
        elif action == "explain":
            logger.info(f"📚 Explaining: {target}")
            analysis_output = {
                "type": "explanation",
                "topic": target,
                "explanation": response_text
            }
        
        elif action == "summarize":
            logger.info(f"📊 Summarizing logs")
            analysis_output = {
                "type": "summary",
                "summary": response_text
            }
        
        else:  # respond
            logger.info(f"💬 Responding to user")
            analysis_output = {
                "type": "response",
                "message": response_text
            }
        
        # STEP 3: Generate voice from response_text
        logger.info(f"🎤 Step 3: Generating voice: {response_text[:50]}...")
        audio_base64 = await tts.generate_speech(response_text, voice="en-US-natalie")
        
        if audio_base64:
            logger.info(f"✅ Audio generated ({len(audio_base64)} chars base64)")
        else:
            logger.warning("⚠️ Audio generation failed, using fallback")
        
        # STEP 4: Build final response
        response = {
            "brain_decision": brain_decision,
            "analysis_output": analysis_output,
            "voice_output": {
                "audio_base64": audio_base64 or "",
                "voice_id": "en-US-natalie",
                "text": response_text
            },
            "timestamp": ai_brain.get_timestamp()
        }
        
        logger.info("✅ /analyze completed successfully")
        return JSONResponse(content=response)
        
    except Exception as e:
        logger.error(f"❌ /analyze error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")

@app.post("/scan")
async def execute_scan(request: ScanRequest, background_tasks: BackgroundTasks):
    """
    Execute security scans
    Triggered by backend_action from OpenAI response
    
    Supports: port, vuln, sqli, xss, jwt, brute
    """
    try:
        logger.info(f"🔍 /scan request: {request.scan_type} on {request.target}")
        
        scan_result = None
        
        if request.scan_type == "port":
            scan_result = await scanner.port_scan(request.target, request.options)
        elif request.scan_type == "vuln":
            scan_result = await scanner.vulnerability_scan(request.target, request.options)
        elif request.scan_type == "sqli":
            scan_result = await attack_sim.test_sql_injection(request.target, request.options)
        elif request.scan_type == "xss":
            scan_result = await attack_sim.test_xss(request.target, request.options)
        elif request.scan_type == "jwt":
            scan_result = await scanner.analyze_jwt(request.target, request.options)
        elif request.scan_type == "brute":
            scan_result = await attack_sim.simulate_brute_force(request.target, request.options)
        else:
            raise HTTPException(status_code=400, detail=f"Unknown scan type: {request.scan_type}")
        
        # Calculate risk score
        risk_score = scanner.calculate_risk_score(scan_result)
        
        logger.info(f"✅ Scan completed (risk score: {risk_score})")
        
        return {
            "scan_type": request.scan_type,
            "target": request.target,
            "result": scan_result,
            "risk_score": risk_score,
            "timestamp": ai_brain.get_timestamp()
        }
        
    except Exception as e:
        logger.error(f"❌ /scan error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Scan failed: {str(e)}")

@app.post("/tts")
async def text_to_speech(request: TTSRequest):
    """
    Manual TTS endpoint
    Converts text to speech and returns base64 audio
    """
    try:
        logger.info(f"🎤 /tts request: {request.text[:50]}...")
        
        audio_base64 = await tts.generate_speech(request.text, request.voice)
        
        if not audio_base64:
            raise HTTPException(status_code=500, detail="TTS generation failed")
        
        return {
            "success": True,
            "audio_base64": audio_base64,
            "voice_id": request.voice,
            "text_length": len(request.text)
        }
        
    except Exception as e:
        logger.error(f"❌ /tts error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"TTS failed: {str(e)}")

@app.post("/attack-sim")
async def simulate_attack(request: ScanRequest):
    """
    Simulate attack scenarios for testing
    """
    try:
        logger.info(f"⚔️ /attack-sim request: {request.scan_type} on {request.target}")
        
        result = await attack_sim.simulate_attack(
            request.target,
            request.scan_type,
            request.options
        )
        
        return {
            "attack_type": request.scan_type,
            "target": request.target,
            "simulation_result": result,
            "timestamp": ai_brain.get_timestamp()
        }
        
    except Exception as e:
        logger.error(f"❌ /attack-sim error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Simulation failed: {str(e)}")

# ============================================================================
# VOICE AGENT ENDPOINTS
# ============================================================================

@app.post("/voice-agent")
async def voice_agent_chat(request: VoiceAgentRequest):
    """
    Voice agent endpoint - OpenAI ChatGPT + Murf TTS
    
    Flow:
    1. User message → OpenAI ChatGPT
    2. AI response → Murf TTS
    3. Return text + audio
    """
    try:
        logger.info(f"🤖 /voice-agent request: {request.message[:50]}...")
        
        # Get AI response from OpenAI
        ai_response = await voice_agent.chat(
            request.message,
            include_history=request.include_history
        )
        
        if not ai_response["success"]:
            raise HTTPException(status_code=500, detail="AI response failed")
        
        response_data = {
            "success": True,
            "user_message": request.message,
            "ai_response": ai_response["response"],
            "timestamp": ai_response["timestamp"],
            "model": ai_response["model"],
            "tokens_used": ai_response["tokens_used"],
            "audio_available": False
        }
        
        # Generate audio if requested
        if request.generate_audio:
            try:
                audio_base64 = await tts.generate_speech(
                    ai_response["response"],
                    request.voice
                )
                if audio_base64:
                    response_data["audio_available"] = True
                    response_data["audio_base64"] = audio_base64
                    response_data["audio_size"] = len(audio_base64)
            except Exception as e:
                logger.error(f"TTS generation failed: {str(e)}")
                response_data["audio_error"] = str(e)
        
        return response_data
        
    except Exception as e:
        logger.error(f"❌ /voice-agent error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Voice agent failed: {str(e)}")

@app.get("/voice-agent/history")
async def get_voice_history():
    """Get conversation history"""
    try:
        history = voice_agent.get_history()
        return {
            "success": True,
            "history": history,
            "count": len(history)
        }
    except Exception as e:
        logger.error(f"History retrieval error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@app.delete("/voice-agent/history")
async def clear_voice_history():
    """Clear conversation history"""
    try:
        voice_agent.clear_history()
        return {
            "success": True,
            "message": "Conversation history cleared"
        }
    except Exception as e:
        logger.error(f"History clear error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/voice-agent/voices")
async def get_available_voices():
    """Get list of available Murf voices"""
    try:
        voices = await tts.get_available_voices()
        return {
            "success": True,
            "voices": voices
        }
    except Exception as e:
        logger.error(f"Voice list error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

# ============================================================================
# STARTUP
# ============================================================================

if __name__ == "__main__":
    import uvicorn
    
    host = os.getenv("HOST", "0.0.0.0")
    port = int(os.getenv("PORT", 8000))
    
    logger.info("=" * 60)
    logger.info("🚀 Starting Vibe Hacking Agent Backend")
    logger.info("=" * 60)
    logger.info(f"📍 Host: {host}:{port}")
    logger.info(f"🧠 AI Model: {os.getenv('OPENAI_MODEL', 'gpt-4o-mini')}")
    logger.info(f"🎤 TTS: Murf Falcon")
    logger.info("=" * 60)
    
    uvicorn.run(
        "main:app",
        host=host,
        port=port,
        reload=True,
        log_level="info"
    )
