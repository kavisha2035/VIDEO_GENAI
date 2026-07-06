import yt_dlp
from pydub import AudioSegment
import os

DOWNLOAD_DIR = 'downloades'
os.makedirs(DOWNLOAD_DIR,exist_ok = True)

def download_youtube_audio(url :str) ->str:
    output_path = os.path.join(DOWNLOAD_DIR, "%(title)s.%(ext)s")
    base_opts = {
        "format": "bestaudio/best",
        "outtmpl": output_path,
        "postprocessors": [
            {
                "key": "FFmpegExtractAudio",
                "preferredcodec": "wav",
                "preferredquality": "192",
            }
        ],
        "quiet": True,
    }
    
    # Check for cookies.txt in the root directory or working directory to bypass bot protection
    project_root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    root_cookies_path = os.path.join(project_root, "cookies.txt")
    
    cookie_file = None
    if os.path.exists(root_cookies_path):
        cookie_file = root_cookies_path
    elif os.path.exists("cookies.txt"):
        cookie_file = "cookies.txt"
        
    if cookie_file:
        print(f"Using cookies file: {cookie_file}")
        ydl_opts = base_opts.copy()
        ydl_opts["cookiefile"] = cookie_file
        with yt_dlp.YoutubeDL(ydl_opts) as ydl:
            info = ydl.extract_info(url, download=True)
            filename = ydl.prepare_filename(info).replace(".webm", ".wav").replace(".m4a", ".wav")
        return filename

    # If no cookies.txt, try extracting cookies browser-by-browser, catching errors gracefully
    print("cookies.txt not found. Attempting browser cookie extraction...")
    browsers = ["chrome", "edge", "opera", "firefox"]
    last_error = None
    
    for browser in browsers:
        try:
            print(f"Trying to extract cookies from '{browser}'...")
            ydl_opts = base_opts.copy()
            ydl_opts["cookiesfrombrowser"] = (browser,)
            with yt_dlp.YoutubeDL(ydl_opts) as ydl:
                info = ydl.extract_info(url, download=True)
                filename = ydl.prepare_filename(info).replace(".webm", ".wav").replace(".m4a", ".wav")
            print(f"Successfully downloaded using '{browser}' cookies!")
            return filename
        except Exception as e:
            last_error = e
            print(f"Could not extract cookies from '{browser}': {e}")
            
    # As a final resort, try downloading without cookies
    print("All browser cookie extractions failed. Trying download without cookies...")
    try:
        with yt_dlp.YoutubeDL(base_opts) as ydl:
            info = ydl.extract_info(url, download=True)
            filename = ydl.prepare_filename(info).replace(".webm", ".wav").replace(".m4a", ".wav")
        return filename
    except Exception as e:
        print(f"Download without cookies failed: {e}")
        # Raise the last error from the browser extraction if available
        raise last_error or e



def convert_to_wav(input_path: str) -> str:
    """Convert any audio/video file to WAV format using pydub."""
    output_path = os.path.splitext(input_path)[0] + "_converted.wav"
    audio = AudioSegment.from_file(input_path)
    audio = audio.set_channels(1).set_frame_rate(16000) #16khz
    audio.export(output_path, format="wav")
    return output_path



def chunk_audio(wav_path : str , chunk_minutes : int = 10) -> list:
    audio = AudioSegment.from_wav(wav_path)
    chunk_ms = chunk_minutes * 60 * 1000 

    chunks = []

    for i, start in enumerate(range(0,len(audio),chunk_ms)):
        chunk = audio[start : start + chunk_ms]
        chunk_path = f"{wav_path}_chunk_{i}.wav"
        chunk.export(chunk_path , format = "wav")

        chunks.append(chunk_path)
    
    return chunks

def process_input(source: str) -> list:
    if source.startswith("http://") or source.startswith("https://"):
        print("Detected YouTube URL. Downloading audio...")
        wav_path = download_youtube_audio(source)
    else:
        print("Detected local file. Converting to WAV...")
        wav_path = convert_to_wav(source)

    print("Chunking audio...")
    chunks = chunk_audio(wav_path)
    print(f"Audio ready — {len(chunks)} chunk(s) created.")
    return chunks

