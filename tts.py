from flask import Flask, request, send_file, abort
from gtts import gTTS
import io
import os

app = Flask(__name__)

@app.route('/api/tts', methods=['POST'])
def tts():
    data = request.get_json(silent=True) or {}
    text = data.get('text', '').strip()
    lang = (data.get('lang') or 'en').split('-')[0]
    
    if not text:
        abort(400, 'Text is required')
    
    try:
        tts = gTTS(text=text, lang=lang)
        buf = io.BytesIO()
        tts.write_to_fp(buf)
        buf.seek(0)
        
        return send_file(
            buf,
            mimetype='audio/mpeg',
            as_attachment=False,
            download_name='tts.mp3'
        )
    except Exception as e:
        print(f"TTS Error: {str(e)}")
        abort(500, 'TTS generation failed')

@app.route('/api/tts', methods=['GET'])
def health_check():
    return {'status': 'ok', 'message': 'TTS API is running'}

# For Vercel
def handler(request):
    return app(request.environ, lambda *args: None)
