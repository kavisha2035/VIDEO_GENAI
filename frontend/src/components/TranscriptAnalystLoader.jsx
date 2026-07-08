import React, { useState } from 'react';
import { FileText, AlertCircle } from 'lucide-react';

export default function TranscriptAnalystLoader({ onStartAnalysis, isProcessing }) {
  const [transcriptText, setTranscriptText] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!transcriptText.trim()) {
      setError('Please paste or enter the meeting transcript text.');
      return;
    }

    if (transcriptText.trim().length < 50) {
      setError('The transcript is too short. Please provide a more complete meeting transcript.');
      return;
    }

    onStartAnalysis(transcriptText);
  };

  return (
    <div className="source-loader-card glass-card">
      <h2 className="loader-title">Meeting Transcript Analyst</h2>
      <p className="loader-subtitle">Paste a meeting transcript to generate a summary, key decisions, action items, and build a chatbot.</p>

      {error && (
        <div className="error-message">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="loader-form">
        <div className="form-group">
          <label htmlFor="transcript-paste-area">Pasted Meeting Transcript</label>
          <div className="input-wrapper" style={{ padding: '0px', overflow: 'hidden' }}>
            <textarea
              id="transcript-paste-area"
              placeholder="Speaker 1: Hello everyone, let's start the meeting...&#10;Speaker 2: Yes, I finished compiling the analytics...&#10;Speaker 1: Great, please send it to the client by Friday..."
              value={transcriptText}
              onChange={(e) => setTranscriptText(e.target.value)}
              disabled={isProcessing}
              style={{
                width: '100%',
                height: '220px',
                padding: '12px 16px',
                background: 'transparent',
                border: 'none',
                color: '#fff',
                fontSize: '14px',
                lineHeight: '1.6',
                resize: 'vertical',
                outline: 'none',
                fontFamily: 'monospace'
              }}
            />
          </div>
          <span className="input-hint">Copy and paste any dialogue transcript or raw conversation text from your meeting.</span>
        </div>

        <button
          type="submit"
          className="submit-process-btn"
          disabled={isProcessing}
        >
          {isProcessing ? (
            <>
              <div className="spinner" style={{ borderColor: 'rgba(255,255,255,0.2)', borderTopColor: '#fff', width: 16, height: 16, marginRight: 8, display: 'inline-block', verticalAlign: 'middle' }}></div >
              Analyzing Transcript...
            </>
          ) : (
            <>
              <FileText size={18} style={{ marginRight: 8, display: 'inline-block', verticalAlign: 'middle' }} />
              Analyze Transcript
            </>
          )}
        </button>
      </form>
    </div>
  );
}
