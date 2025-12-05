"""
Test the complete workflow:
User → Backend → OpenAI → Murf → Response
"""
import requests
import json
import base64

# Backend URL
BASE_URL = "http://localhost:8000"

def test_analyze_endpoint():
    """Test the /analyze endpoint"""
    print("=" * 60)
    print("🎯 TESTING /analyze ENDPOINT")
    print("=" * 60)
    
    # Test command
    command = "scan example.com for vulnerabilities"
    
    print(f"\n📤 Sending command: {command}")
    
    # Send request
    response = requests.post(
        f"{BASE_URL}/analyze",
        json={"text": command}
    )
    
    if response.status_code == 200:
        data = response.json()
        
        print("\n✅ Response received!")
        print("\n📋 INSTRUCTION:")
        print(json.dumps(data["instruction"], indent=2))
        
        print("\n🎤 VOICE:")
        print(f"  - Voice ID: {data['voice']['voice_id']}")
        print(f"  - Audio Base64 Length: {len(data['voice']['audio_base64'])} chars")
        print(f"  - Duration: {data['voice']['duration']}s")
        
        # Save audio to file
        if data['voice']['audio_base64']:
            audio_bytes = base64.b64decode(data['voice']['audio_base64'])
            with open("test_audio.wav", "wb") as f:
                f.write(audio_bytes)
            print(f"\n💾 Audio saved to: test_audio.wav ({len(audio_bytes)} bytes)")
        
        print("\n" + "=" * 60)
        print("✅ TEST PASSED!")
        print("=" * 60)
        
    else:
        print(f"\n❌ Error: {response.status_code}")
        print(response.text)

def test_health_endpoint():
    """Test the /health endpoint"""
    print("\n🏥 Testing /health endpoint...")
    response = requests.get(f"{BASE_URL}/health")
    
    if response.status_code == 200:
        data = response.json()
        print(f"✅ Health check passed")
        print(f"   Components: {data['components']}")
    else:
        print(f"❌ Health check failed: {response.status_code}")

if __name__ == "__main__":
    # Test health first
    test_health_endpoint()
    
    # Test main workflow
    test_analyze_endpoint()
