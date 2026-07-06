import React from 'react';
import { Calendar, Users, RefreshCw, Share2, PlayCircle, FileText } from 'lucide-react';

export default function HeroCard({ result, onReset }) {
  const getYoutubeId = (url) => {
    if (!url) return null;
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
  };

  const ytId = getYoutubeId(result.source);
  const thumbnailUrl = ytId 
    ? `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`
    : `https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=800&q=80`;

  // Get current date or fake date
  const currentDate = new Date().toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });

  const currentTime = new Date().toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit'
  });

  return (
    <div className="hero-card-container glass-card">
      <div className="hero-banner-image" style={{ backgroundImage: `url(${thumbnailUrl})` }}>
        <div className="hero-overlay"></div>
      </div>
      
      <div className="hero-content">
        <div className="hero-badge">Active Session</div>
        <h1 className="hero-title">{result.title}</h1>
        
        <div className="hero-metadata">
          <div className="meta-item">
            <Calendar size={16} />
            <span>{currentDate} at {currentTime}</span>
          </div>
          <div className="meta-item">
            <Users size={16} />
            <span>AI Meeting Assistant</span>
          </div>
          {ytId && (
            <div className="meta-item yt-tag">
              <PlayCircle size={16} />
              <span>YouTube Video</span>
            </div>
          )}
          {!ytId && (
            <div className="meta-item file-tag">
              <FileText size={16} />
              <span>Local File</span>
            </div>
          )}
        </div>

        <div className="hero-actions">
          <button className="hero-action-btn share-btn" onClick={() => alert('Link copied to clipboard!')}>
            <Share2 size={16} />
            Share
          </button>
          
          <button className="hero-action-btn reset-btn" onClick={onReset}>
            <RefreshCw size={16} />
            Process Another
          </button>
        </div>
      </div>
    </div>
  );
}
