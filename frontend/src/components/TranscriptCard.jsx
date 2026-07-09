import React, { useState } from 'react';
import { MessageSquare, Clock, Copy, Check, Search, FileText } from 'lucide-react';

export default function TranscriptCard({ transcript }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [copied, setCopied] = useState(false);

  // Helper to check if transcript has speaker labels
  const speakerRegex = /(Speaker\s+\d+|[A-Z][a-z]+):/g;
  const hasSpeakers = transcript ? speakerRegex.test(transcript) : false;

  // Helper to segment the raw transcript into conversational blocks
  const segmentTranscript = (text) => {
    if (!text) return [];

    // Split by speaker names
    const parts = text.split(/(Speaker\s+\d+|[A-Z][a-z]+):/);
    const segments = [];
    let currentSpeaker = 'Presenter';
    
    for (let i = 0; i < parts.length; i++) {
      const part = parts[i].trim();
      if (!part) continue;
      
      if (i % 2 === 1) {
        currentSpeaker = part;
      } else {
        segments.push({
          speaker: currentSpeaker,
          text: part,
          time: `${Math.floor(segments.length * 0.5)}:${(segments.length % 2 === 0) ? '00' : '30'}`
        });
      }
    }
    return segments;
  };

  // Helper to split raw text into clean paragraphs
  const getParagraphs = (text) => {
    if (!text) return [];
    
    // First, try to split by standard paragraph breaks (newlines)
    const rawParagraphs = text.split(/\n+/).map(p => p.trim()).filter(Boolean);
    if (rawParagraphs.length > 1) {
      return rawParagraphs;
    }
    
    // If single block, split into sentences and group every 4 sentences
    const sentences = text.match(/[^.!?]+[.!?]+/g) || [text];
    const paragraphs = [];
    let currentGroup = [];
    
    sentences.forEach((sentence, idx) => {
      currentGroup.push(sentence.trim());
      if (currentGroup.length >= 4 || idx === sentences.length - 1) {
        paragraphs.push(currentGroup.join(' '));
        currentGroup = [];
      }
    });
    
    return paragraphs;
  };

  const handleCopy = () => {
    if (!transcript) return;
    navigator.clipboard.writeText(transcript);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Generate presentation structures
  let displayElements = [];
  if (hasSpeakers) {
    displayElements = segmentTranscript(transcript);
  } else {
    const rawParas = getParagraphs(transcript);
    let cumulativeWordCount = 0;
    displayElements = rawParas.map((para, idx) => {
      const wordCount = para.split(/\s+/).filter(Boolean).length;
      // Speech rate: 150 words/min
      const timeInSeconds = Math.round((cumulativeWordCount / 150) * 60);
      cumulativeWordCount += wordCount;
      
      const minutes = Math.floor(timeInSeconds / 60);
      const seconds = timeInSeconds % 60;
      const timeStr = `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
      
      return {
        id: idx,
        text: para,
        time: timeStr
      };
    });
  }

  // Filter elements based on search query
  const filteredElements = displayElements.filter(item => {
    const textToSearch = hasSpeakers ? `${item.speaker} ${item.text}` : item.text;
    return textToSearch.toLowerCase().includes(searchQuery.toLowerCase());
  });

  // Avatar backgrounds for speaker mode
  const getAvatarBg = (speaker) => {
    const s = speaker.toLowerCase();
    if (s.includes('1') || s.includes('presenter')) return 'avatar-pink';
    if (s.includes('2') || s.includes('host')) return 'avatar-blue';
    return 'avatar-purple';
  };

  return (
    <div className="transcript-card-container glass-card">
      <div className="transcript-header">
        <h3 className="transcript-title">
          {hasSpeakers ? (
            <>
              <MessageSquare size={18} />
              Transcript
            </>
          ) : (
            <>
              <FileText size={18} />
              Data Discussed
            </>
          )}
        </h3>
        
        <div className="transcript-actions">
          <button 
            className="action-icon-btn copy-btn" 
            onClick={handleCopy} 
            title="Copy entire text"
            disabled={!transcript}
          >
            {copied ? <Check size={15} className="success-icon" /> : <Copy size={15} />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
          <span className="transcript-badge">ENG</span>
        </div>
      </div>

      <div className="transcript-status-banner">
        <div className="banner-pulse"></div>
        <span>{hasSpeakers ? 'Conversational transcript loaded successfully!' : 'Discussion data synthesized successfully!'}</span>
      </div>

      {/* Premium Search Bar */}
      {transcript && (
        <div className="transcript-search-wrapper">
          <Search size={16} className="search-icon" />
          <input
            type="text"
            className="transcript-search-input"
            placeholder={hasSpeakers ? "Search transcript..." : "Search data discussed..."}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <span className="search-results-badge">
              {filteredElements.length} {filteredElements.length === 1 ? 'result' : 'results'}
            </span>
          )}
        </div>
      )}

      <div className="transcript-scroll-area">
        {hasSpeakers ? (
          // Render Speaker-specific chat bubbles
          filteredElements.map((seg, idx) => (
            <div key={idx} className="transcript-message-block">
              <div className={`transcript-avatar ${getAvatarBg(seg.speaker)}`}>
                {seg.speaker.charAt(0)}
              </div>
              
              <div className="transcript-msg-content">
                <div className="transcript-msg-header">
                  <span className="transcript-speaker-name">{seg.speaker}</span>
                  <span className="transcript-msg-time">{seg.time}</span>
                </div>
                <p className="transcript-msg-text">{seg.text}</p>
              </div>
            </div>
          ))
        ) : (
          // Render Paragraph blocks representing data discussed
          filteredElements.map((item, idx) => (
            <div key={item.id} className="discussion-paragraph-block">
              <div className="paragraph-metadata">
                <span className="paragraph-badge">Section {idx + 1}</span>
                <span className="paragraph-time">
                  <Clock size={12} style={{ marginRight: '4px' }} />
                  Est. Start: {item.time}
                </span>
              </div>
              <p className="paragraph-text">
                {searchQuery ? (
                  // Simple text highlighting for matching search term
                  (() => {
                    const index = item.text.toLowerCase().indexOf(searchQuery.toLowerCase());
                    if (index >= 0) {
                      const before = item.text.substring(0, index);
                      const match = item.text.substring(index, index + searchQuery.length);
                      const after = item.text.substring(index + searchQuery.length);
                      return (
                        <>
                          {before}
                          <mark className="search-highlight">{match}</mark>
                          {after}
                        </>
                      );
                    }
                    return item.text;
                  })()
                ) : (
                  item.text
                )}
              </p>
            </div>
          ))
        )}

        {filteredElements.length === 0 && (
          <p className="empty-text">
            {transcript 
              ? "No matching text found." 
              : "No content available. Run the pipeline to generate."}
          </p>
        )}
      </div>
    </div>
  );
}
