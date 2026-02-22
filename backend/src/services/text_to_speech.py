import logging
import boto3
import os
from datetime import datetime
from contextlib import closing
from services.mongo_service import mongo_service

logger = logging.getLogger(__name__)

polly = boto3.client(
    "polly",
    region_name="ap-south-1"
)

VOICE_MAP = {
    "hi-IN": "Kajal",
    "en-IN": "Aditi"
}


def generate_tts(text_input: str, language_code: str, learning_space_id: str):
    if not text_input or not text_input.strip():
        raise ValueError("Empty TTS text")

    voice_id = VOICE_MAP.get(language_code, "Aditi")

    response = polly.synthesize_speech(
        Engine="neural",
        Text=text_input.strip(),
        LanguageCode=language_code,
        OutputFormat="mp3",
        VoiceId=voice_id
    )

    with closing(response["AudioStream"]) as stream:
        audio_data = stream.read()

    filename = f"audio_{datetime.now().strftime('%Y%m%d_%H%M%S')}.mp3"
    file_path = f"public/audio/{filename}"

    os.makedirs("public/audio", exist_ok=True)
    with open(file_path, "wb") as f:
        f.write(audio_data)

    public_url = f"/audio/{filename}"

    # ✅ MongoDB update
    mongodb_service.update_learning_space(
        learning_space_id,
        {"audio_overview": public_url}
    )

    return {"success": True, "audio_url": public_url}
