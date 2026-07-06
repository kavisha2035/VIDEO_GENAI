import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import SourceLoader from './components/SourceLoader';
import HeroCard from './components/HeroCard';
import NotesCard from './components/NotesCard';
import TranscriptCard from './components/TranscriptCard';
import ChatCard from './components/ChatCard';
import { RefreshCw, Play, Info, AlertTriangle, Layers } from 'lucide-react';
import './App.css';

const SERVER_URL = 'http://localhost:8000';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  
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
    setStatusMessage('Initiating meeting assistant pipeline...');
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
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      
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

        {activeTab === 'dashboard' && (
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
              <SourceLoader 
                onStartProcess={handleStartProcess} 
                isProcessing={isProcessing}
                serverUrl={SERVER_URL}
              />
            )}

            {isProcessing && (
              <div className="pipeline-loader-card glass-card">
                <div className="progress-circle-wrapper">
                  <div className="progress-circle" style={{ '--progress-val': `${progress}%` }}>
                    <div className="progress-value">{progress}%</div>
                  </div>
                </div>
                
                <h3 className="pipeline-loader-title">Analyzing Meeting Data</h3>
                <p className="pipeline-loader-desc">{statusMessage}</p>

                <div className="pipeline-progress-bar-bg">
                  <div className="pipeline-progress-bar-fill" style={{ width: `${progress}%` }}></div>
                </div>

                <div className="pipeline-steps-indicator">
                  <div className={`step-item ${progress >= 15 ? 'active' : ''}`}>Download / Convert</div>
                  <div className={`step-item ${progress >= 35 ? 'active' : ''}`}>Transcription</div>
                  <div className={`step-item ${progress >= 65 ? 'active' : ''}`}>AI Summarizer</div>
                  <div className={`step-item ${progress >= 85 ? 'active' : ''}`}>Extraction</div>
                  <div className={`step-item ${progress >= 95 ? 'active' : ''}`}>RAG Indexing</div>
                </div>
              </div>
            )}

            {result && !isProcessing && (
              <div className="dashboard-grid">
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
                  <TranscriptCard transcript={result.transcript} />
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab !== 'dashboard' && (
          <div className="placeholder-tab-view glass-card">
            <Layers size={48} className="placeholder-icon" />
            <h3>{activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}</h3>
            <p>This tab is a placeholder. Navigate back to the Dashboard to process videos and view notes.</p>
            <button className="back-dash-btn" onClick={() => setActiveTab('dashboard')}>
              Go to Dashboard
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
