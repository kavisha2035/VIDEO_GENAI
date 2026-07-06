import React from 'react';
import { MessageSquare, Clock, User } from 'lucide-react';

export default function TranscriptCard({ transcript }) {
  // Helper to segment the raw transcript into conversational blocks
  const segmentTranscript = (text) => {
    if (!text) return [];

    // Check if the transcript already has speaker marks like "Speaker 1:" or "John:"
    const speakerRegex = /(Speaker\s+\d+|[A-Z][a-z]+):/g;
    const hasSpeakers = speakerRegex.test(text);

    if (hasSpeakers) {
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
    }

    // Default: Split text into sentences and group them to simulate speakers
    const sentences = text.match(/[^.!?]+[.!?]+/g) || [text];
    const segments = [];
    const speakers = ['Gracia', 'Jonathan', 'Sarah'];
    
    let currentParagraph = [];
    let currentSpeakerIdx = 0;

    sentences.forEach((sentence, idx) => {
      currentParagraph.push(sentence.trim());
      
      // Group every 2-3 sentences into a conversational turn
      if (currentParagraph.length >= 2 || idx === sentences.length - 1) {
        const timeMinutes = Math.floor(idx * 0.25);
        const timeSeconds = Math.floor((idx * 15) % 60);
        const timeStr = `${timeMinutes}:${timeSeconds < 10 ? '0' : ''}${timeSeconds}`;

        segments.push({
          speaker: speakers[currentSpeakerIdx % speakers.length],
          text: currentParagraph.join(' '),
          time: timeStr
        });
        
        currentParagraph = [];
        currentSpeakerIdx += 1;
      }
    });

    return segments;
  };

  const segments = segmentTranscript(transcript);

  // Avatar backgrounds matching Dribbble shot style
  const getAvatarBg = (speaker) => {
    const s = speaker.toLowerCase();
    if (s.includes('gracia')) return 'avatar-pink';
    if (s.includes('jonathan')) return 'avatar-blue';
    return 'avatar-purple';
  };

  return (
    <div className="transcript-card-container glass-card">
      <div className="transcript-header">
        <h3 className="transcript-title">
          <MessageSquare size={18} />
          Transcript
        </h3>
        <span className="transcript-badge">ENG</span>
      </div>

      <div className="transcript-status-banner">
        <div className="banner-pulse"></div>
        <span>Your transcript has been successfully created!</span>
      </div>

      <div className="transcript-scroll-area">
        {segments.map((seg, idx) => (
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
        ))}
        {segments.length === 0 && (
          <p className="empty-text">No transcript text available. Run the pipeline to generate.</p>
        )}
      </div>
    </div>
  );
}
