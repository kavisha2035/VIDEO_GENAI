import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import SourceLoader from '././components/SourceLoader';
import TranscriptAnalystLoader from './components/TranscriptAnalystLoader';
import HeroCard from './components/HeroCard';
import NotesCard from './components/NotesCard';
import TranscriptCard from './components/TranscriptCard';
import ChatCard from './components/ChatCard';
import { RefreshCw, Play, Info, AlertTriangle, Layers } from 'lucide-react';
import './App.css';

const SERVER_URL = 'http://localhost:8000';

export default function App() {
  const [activeTab, setActiveTab] = useState('video-qa');
  
  // Pipeline status
  const [isProcessing, setIsProcessing] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  // Chat/RAG state
  const [chatHistory, setChatHistory] = useState([]);
  const [isWaitingForReply, setIsWaitingForReply] = useState(false);

  // Poll server status when processing is active
  useEffect(() => {
    let intervalId = null;

    if (isProcessing) {
      intervalId = setInterval(async () => {
        try {
          const response = await fetch(`${SERVER_URL}/api/status`);
          if (response.ok) {
            const data = await response.json();
            
            setStatusMessage(data.message);
            setProgress(data.progress);
            
            if (data.status === 'completed') {
              setIsProcessing(false);
              setResult(data.result);
              setError(null);
              clearInterval(intervalId);
            } else if (data.status === 'failed') {
              setIsProcessing(false);
              setError(data.error || 'Pipeline processing failed.');
              clearInterval(intervalId);
            }
          }
        } catch (err) {
          console.error('Error fetching status:', err);
        }
      }, 1500);
    }

    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [isProcessing]);

  // Try to load any previously completed session on initial load
  useEffect(() => {
    const fetchCurrentStatus = async () => {
      try {
        const response = await fetch(`${SERVER_URL}/api/status`);
        if (response.ok) {
          const data = await response.json();
          if (data.status === 'completed') {
            setResult(data.result);
          } else if (data.status === 'processing') {
            setIsProcessing(true);
            setStatusMessage(data.message);
            setProgress(data.progress);
          }
        }
      } catch (err) {
        console.warn('Backend server not reachable. Ensure server.py is running on port 8000.');
      }
    };
    fetchCurrentStatus();
  }, []);

  const handleStartProcess = async (source, language) => {
    setIsProcessing(true);
    setStatusMessage('Initiating video processing pipeline...');
    setProgress(5);
    setResult(null);
    setError(null);
    setChatHistory([]);

    try {
      const response = await fetch(`${SERVER_URL}/api/process`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ source, language })
      });
      
      const data = await response.json();
      if (!data.success) {
        setIsProcessing(false);
        setError(data.detail || 'Failed to start pipeline.');
      }
    } catch (err) {
      setIsProcessing(false);
      setError('Could not connect to the backend API server.');
    }
  };

  const handleStartAnalysis = async (transcriptText) => {
    setIsProcessing(true);
    setStatusMessage('Initiating meeting transcript analysis...');
    setProgress(5);
    setResult(null);
    setError(null);
    setChatHistory([]);

    try {
      const response = await fetch(`${SERVER_URL}/api/analyze-transcript`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transcript: transcriptText })
      });
      
      const data = await response.json();
      if (!data.success) {
        setIsProcessing(false);
        setError(data.detail || 'Failed to start transcript analysis.');
      }
    } catch (err) {
      setIsProcessing(false);
      setError('Could not connect to the backend API server.');
    }
  };

  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
    setResult(null);
    setIsProcessing(false);
    setStatusMessage('');
    setProgress(0);
    setError(null);
    setChatHistory([]);
  };

  const handleSendMessage = async (text) => {
    // Add user message
    const userMsg = { sender: 'user', text };
    setChatHistory(prev => [...prev, userMsg]);
    setIsWaitingForReply(true);

    try {
      const response = await fetch(`${SERVER_URL}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: text })
      });

      if (response.ok) {
        const data = await response.json();
        setChatHistory(prev => [...prev, { sender: 'bot', text: data.answer }]);
      } else {
        const errorData = await response.json();
        setChatHistory(prev => [...prev, { 
          sender: 'bot', 
          text: `Error: ${errorData.detail || 'Failed to retrieve answer.'}` 
        }]);
      }
    } catch (err) {
      setChatHistory(prev => [...prev, { 
        sender: 'bot', 
        text: 'Connection error. Unable to query RAG model.' 
      }]);
    } finally {
      setIsWaitingForReply(false);
    }
  };

  const handleReset = async () => {
    try {
      await fetch(`${SERVER_URL}/api/reset`, { method: 'POST' });
    } catch (err) {
      console.error(err);
    }
    setResult(null);
    setIsProcessing(false);
    setStatusMessage('');
    setProgress(0);
    setError(null);
    setChatHistory([]);
  };

  return (
    <div className="app-container">
      <Sidebar activeTab={activeTab} setActiveTab={handleTabChange} />
      
      <main className="main-content-panel">
        <header className="app-header">
          <div className="header-info">
            <h1 className="app-title-logo">Video GenAI</h1>
            <p className="app-subtitle">AI-powered transcription & meeting intelligence system</p>
          </div>
          
          <div className="header-status-badge">
            <span className="pulse-dot"></span>
            <span>API Server: 8000</span>
          </div>
        </header>

        {(activeTab === 'video-qa' || activeTab === 'meeting-analyst') && (
          <div className="tab-view-container">
            {error && (
              <div className="pipeline-error-alert glass-card">
                <AlertTriangle className="alert-icon" size={24} />
                <div className="alert-content">
                  <h4>Processing Error</h4>
                  <p>{error}</p>
                  <button onClick={handleReset} className="retry-btn">
                    Reset & Try Again
                  </button>
                </div>
              </div>
            )}

            {!isProcessing && !result && !error && (
              activeTab === 'video-qa' ? (
                <SourceLoader 
                  onStartProcess={handleStartProcess} 
                  isProcessing={isProcessing}
                  serverUrl={SERVER_URL}
                />
              ) : (
                <TranscriptAnalystLoader 
                  onStartAnalysis={handleStartAnalysis}
                  isProcessing={isProcessing}
                />
              )
            )}

            {isProcessing && (
              <div className="pipeline-loader-card glass-card">
                <div className="progress-circle-wrapper">
                  <div className="progress-circle" style={{ '--progress-val': `${progress}%` }}>
                    <div className="progress-value">{progress}%</div>
                  </div>
                </div>
                
                <h3 className="pipeline-loader-title">
                  {activeTab === 'video-qa' ? 'Processing Video File' : 'Analyzing Meeting Transcript'}
                </h3>
                <p className="pipeline-loader-desc">{statusMessage}</p>

                <div className="pipeline-progress-bar-bg">
                  <div className="pipeline-progress-bar-fill" style={{ width: `${progress}%` }}></div>
                </div>

                <div className="pipeline-steps-indicator">
                  {activeTab === 'video-qa' ? (
                    <>
                      <div className={`step-item ${progress >= 25 ? 'active' : ''}`}>Download / Convert</div>
                      <div className={`step-item ${progress >= 50 ? 'active' : ''}`}>Transcription</div>
                      <div className={`step-item ${progress >= 75 ? 'active' : ''}`}>Title Gen</div>
                      <div className={`step-item ${progress >= 90 ? 'active' : ''}`}>RAG Indexing</div>
                    </>
                  ) : (
                    <>
                      <div className={`step-item ${progress >= 20 ? 'active' : ''}`}>Title Gen</div>
                      <div className={`step-item ${progress >= 40 ? 'active' : ''}`}>Summarization</div>
                      <div className={`step-item ${progress >= 70 ? 'active' : ''}`}>Extraction</div>
                      <div className={`step-item ${progress >= 90 ? 'active' : ''}`}>RAG Indexing</div>
                    </>
                  )}
                </div>
              </div>
            )}

            {result && !isProcessing && (
              <div className="dashboard-grid">
                {activeTab === 'video-qa' ? (
                  <>
                    <div className="dashboard-main-col">
                      <HeroCard result={result} onReset={handleReset} />
                      <TranscriptCard transcript={result.transcript} />
                    </div>
                    
                    <div className="dashboard-side-col">
                      <ChatCard 
                        onSendMessage={handleSendMessage} 
                        chatHistory={chatHistory} 
                        isWaitingForReply={isWaitingForReply} 
                      />
                    </div>
                  </>
                ) : (
                  <>
                    <div className="dashboard-main-col">
                      <HeroCard result={result} onReset={handleReset} />
                      <NotesCard result={result} />
                    </div>
                    
                    <div className="dashboard-side-col">
                      <ChatCard 
                        onSendMessage={handleSendMessage} 
                        chatHistory={chatHistory} 
                        isWaitingForReply={isWaitingForReply} 
                      />
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        )}

        {activeTab !== 'video-qa' && activeTab !== 'meeting-analyst' && (
          <div className="placeholder-tab-view glass-card">
            <Layers size={48} className="placeholder-icon" />
            <h3>{activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}</h3>
            <p>This tab is a placeholder. Navigate back to Video Q&A or Meeting Analyst to process details.</p>
            <button className="back-dash-btn" onClick={() => setActiveTab('video-qa')}>
              Go to Video Q&A
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
