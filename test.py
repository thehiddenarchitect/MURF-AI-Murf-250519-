
from murf import Murf

client = Murf(api_key="ap2_9a14e124-f586-4da0-a4a2-3ad00bb4d053")

response = client.text_to_speech.generate(
  voice_id = "en-US-natalie",
  text = "Welcome to our Lean Manufacturing Techniques course! In this session, we will cover the core principles of lean, helping you boost efficiency.",
  multi_native_locale = "en-US"
)

print(response.audio_file)
print("Audio generated successfully!")
