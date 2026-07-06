import React, { useState, useRef } from 'react';
import { Youtube, Upload, Link, AlertCircle, FileAudio, FileVideo } from 'lucide-react';

export default function SourceLoader({ onStartProcess, isProcessing, serverUrl }) {
  const [sourceType, setSourceType] = useState('youtube'); // youtube or upload or local
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [localPath, setLocalPath] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [language, setLanguage] = useState('english');
  
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  
  const fileInputRef = useRef(null);

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      setSelectedFile(file);
      setError('');
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
      setError('');
    }
  };

  const triggerFileSelect = () => {
    fileInputRef.current.click();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (sourceType === 'youtube') {
      if (!youtubeUrl.trim()) {
        setError('Please enter a YouTube URL');
        return;
      }
      if (!youtubeUrl.includes('youtube.com') && !youtubeUrl.includes('youtu.be')) {
        setError('Please enter a valid YouTube URL');
        return;
      }
      onStartProcess(youtubeUrl, language);
    } 
    else if (sourceType === 'local') {
      if (!localPath.trim()) {
        setError('Please enter a local file path');
        return;
      }
      onStartProcess(localPath, language);
    } 
    else {
      // file upload
      if (!selectedFile) {
        setError('Please select or drop an audio/video file');
        return;
      }

      setUploading(true);
      setUploadProgress(10);
      
      const formData = new FormData();
      formData.append('file', selectedFile);

      try {
        const xhr = new XMLHttpRequest();
        xhr.open('POST', `${serverUrl}/api/upload`, true);
        
        xhr.upload.onprogress = (event) => {
          if (event.lengthComputable) {
            const percentComplete = Math.round((event.loaded / event.total) * 100);
            setUploadProgress(percentComplete);
          }
        };

        xhr.onload = () => {
          setUploading(false);
          if (xhr.status === 200) {
            const data = JSON.parse(xhr.responseText);
            if (data.success && data.file_path) {
              onStartProcess(data.file_path, language);
            } else {
              setError('Failed to process uploaded file.');
            }
          } else {
            setError(`Upload failed with status code: ${xhr.status}`);
          }
        };

        xhr.onerror = () => {
          setUploading(false);
          setError('Network error during file upload.');
        };

        xhr.send(formData);
      } catch (err) {
        setUploading(false);
        setError(`Upload failed: ${err.message || err}`);
      }
    }
  };

  const isVideoFile = selectedFile && selectedFile.type.startsWith('video/');

  return (
    <div className="source-loader-card glass-card">
      <h2 className="loader-title">Process New Meeting or Video</h2>
      <p className="loader-subtitle">Transcribe, summarize, and chat with your audio or video file</p>
      
      {error && (
        <div className="error-message">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      <div className="source-tabs">
        <button
          type="button"
          className={`source-tab ${sourceType === 'youtube' ? 'active' : ''}`}
          onClick={() => { setSourceType('youtube'); setError(''); }}
        >
          <Youtube size={16} />
          YouTube URL
        </button>
        <button
          type="button"
          className={`source-tab ${sourceType === 'upload' ? 'active' : ''}`}
          onClick={() => { setSourceType('upload'); setError(''); }}
        >
          <Upload size={16} />
          Upload File
        </button>
        <button
          type="button"
          className={`source-tab ${sourceType === 'local' ? 'active' : ''}`}
          onClick={() => { setSourceType('local'); setError(''); }}
        >
          <Link size={16} />
          Local Path
        </button>
      </div>

      <form onSubmit={handleSubmit} className="loader-form">
        {sourceType === 'youtube' && (
          <div className="form-group">
            <label htmlFor="youtube-url">YouTube URL</label>
            <div className="input-wrapper">
              <Youtube className="input-icon" size={20} />
              <input
                id="youtube-url"
                type="text"
                placeholder="https://www.youtube.com/watch?v=..."
                value={youtubeUrl}
                onChange={(e) => setYoutubeUrl(e.target.value)}
                disabled={isProcessing || uploading}
              />
            </div>
            <span className="input-hint">Enter any public YouTube video link.</span>
          </div>
        )}

        {sourceType === 'local' && (
          <div className="form-group">
            <label htmlFor="local-path">Local Path on Server</label>
            <div className="input-wrapper">
              <Link className="input-icon" size={20} />
              <input
                id="local-path"
                type="text"
                placeholder="e.g. C:\Users\Username\Documents\meeting.mp4"
                value={localPath}
                onChange={(e) => setLocalPath(e.target.value)}
                disabled={isProcessing || uploading}
              />
            </div>
            <span className="input-hint">Provide absolute file path of audio/video on this system.</span>
          </div>
        )}

        {sourceType === 'upload' && (
          <div className="form-group">
            <label>Upload Audio or Video File</label>
            <div 
              className={`dropzone ${selectedFile ? 'has-file' : ''}`}
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              onClick={triggerFileSelect}
            >
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept="audio/*,video/*"
                style={{ display: 'none' }}
                disabled={isProcessing || uploading}
              />
              
              {selectedFile ? (
                <div className="file-info-display">
                  {isVideoFile ? <FileVideo className="file-type-icon" /> : <FileAudio className="file-type-icon" />}
                  <div className="file-details">
                    <p className="file-name">{selectedFile.name}</p>
                    <p className="file-size">{(selectedFile.size / (1024 * 1024)).toFixed(2)} MB</p>
                  </div>
                  <button 
                    type="button" 
                    className="change-file-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedFile(null);
                    }}
                    disabled={uploading}
                  >
                    Change
                  </button>
                </div>
              ) : (
                <div className="dropzone-prompt">
                  <Upload size={36} className="upload-cloud-icon" />
                  <p className="primary-prompt">Drag & drop your file here, or <span>browse</span></p>
                  <p className="secondary-prompt">Supports MP3, WAV, M4A, MP4, MKV up to 500MB</p>
                </div>
              )}
            </div>
          </div>
        )}

        <div className="language-selector-section">
          <label className="selector-title">Transcription Language</label>
          <div className="lang-options">
            <label className={`lang-option ${language === 'english' ? 'selected' : ''}`}>
              <input
                type="radio"
                name="language"
                value="english"
                checked={language === 'english'}
                onChange={() => setLanguage('english')}
                disabled={isProcessing || uploading}
              />
              <span className="lang-name">English</span>
              <span className="lang-desc">Transcribed with local Whisper model</span>
            </label>
            <label className={`lang-option ${language === 'hinglish' ? 'selected' : ''}`}>
              <input
                type="radio"
                name="language"
                value="hinglish"
                checked={language === 'hinglish'}
                onChange={() => setLanguage('hinglish')}
                disabled={isProcessing || uploading}
              />
              <span className="lang-name">Hinglish</span>
              <span className="lang-desc">Transcribed & translated via Sarvam AI API</span>
            </label>
          </div>
        </div>

        {uploading && (
          <div className="upload-progress-container">
            <div className="upload-progress-info">
              <span>Uploading file to backend...</span>
              <span>{uploadProgress}%</span>
            </div>
            <div className="upload-progress-bar-bg">
              <div className="upload-progress-bar-fill" style={{ width: `${uploadProgress}%` }}></div>
            </div>
          </div>
        )}

        <button
          type="submit"
          className="submit-process-btn"
          disabled={isProcessing || uploading}
        >
          {isProcessing ? (
            <>
              <div className="spinner" style={{ borderColor: 'rgba(255,255,255,0.2)', borderTopColor: '#fff', width: 16, height: 16, marginRight: 8 }}></div>
              Processing Pipeline...
            </>
          ) : (
            'Process Video'
          )}
        </button>
      </form>
    </div>
  );
}
