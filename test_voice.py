"""
Test script to demonstrate voice-optimized responses
"""
import asyncio
import json
from redteam.ai_brain import AIBrain

async def test_voice_responses():
    """Test various commands and show voice responses"""
    
    brain = AIBrain()
    
    test_commands = [
        "scan example.com for vulnerabilities",
        "test SQL injection on login.example.com",
        "check JWT token security",
        "run port scan on 192.168.1.1",
        "simulate brute force attack on admin panel",
        "test for XSS vulnerabilities"
    ]
    
    print("=" * 60)
    print("VOICE-OPTIMIZED RESPONSE TEST")
    print("=" * 60)
    print()
    
    for command in test_commands:
        print(f"📝 Command: {command}")
        print("-" * 60)
        
        result = await brain.process_command(command)
        
        print(f"🎯 Intent: {result['intent']}")
        print(f"⚠️  Risk Level: {result['risk_level']}")
        print(f"📊 Security Score: {result['security_score']}")
        print(f"🔧 Scan Type: {result['attack_simulation']['type']}")
        print()
        print(f"🔊 VOICE RESPONSE:")
        print(f"   \"{result['voice_response']}\"")
        print()
        print(f"🎬 Backend Action:")
        print(f"   Endpoint: {result['backend_action']['endpoint']}")
        print(f"   Target: {result['backend_action']['payload'].get('target', 'N/A')}")
        print()
        print("=" * 60)
        print()

if __name__ == "__main__":
    asyncio.run(test_voice_responses())
