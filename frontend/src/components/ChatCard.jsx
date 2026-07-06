import React, { useState, useRef, useEffect } from 'react';
import { Send, MessageSquare, Bot, User, CornerDownLeft } from 'lucide-react';

export default function ChatCard({ onSendMessage, chatHistory, isWaitingForReply }) {
  const [question, setQuestion] = useState('');
  const messagesEndRef = useRef(null);

  const suggestedPrompts = [
    "What were the main tasks assigned?",
    "Was there any deadline discussed?",
    "Summarize the key points of the meeting.",
  ];

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!question.trim() || isWaitingForReply) return;
    
    onSendMessage(question);
    setQuestion('');
  };

  const handleSuggestClick = (prompt) => {
    if (isWaitingForReply) return;
    onSendMessage(prompt);
  };

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory, isWaitingForReply]);

  return (
    <div className="chat-card-container glass-card">
      <div className="chat-header">
        <h3 className="chat-title">
          <Bot size={18} />
          AI Meeting Assistant
        </h3>
        <span className="chat-status-indicator">Online</span>
      </div>

      <div className="chat-messages-area">
        {chatHistory.length === 0 && (
          <div className="chat-empty-state">
            <Bot size={48} className="bot-welcome-icon" />
            <h4>Ask anything about the meeting</h4>
            <p>I have indexed the transcript and can answer questions about decisions, action items, or general details.</p>
            
            <div className="suggested-prompts-list">
              {suggestedPrompts.map((prompt, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSuggestClick(prompt)}
                  className="suggested-prompt-btn"
                  disabled={isWaitingForReply}
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        )}

        {chatHistory.map((msg, idx) => (
          <div key={idx} className={`chat-message-row ${msg.sender}`}>
            <div className="chat-message-avatar">
              {msg.sender === 'user' ? <User size={14} /> : <Bot size={14} />}
            </div>
            
            <div className="chat-message-bubble">
              <p className="chat-message-text">{msg.text}</p>
            </div>
          </div>
        ))}

        {isWaitingForReply && (
          <div className="chat-message-row bot">
            <div className="chat-message-avatar">
              <Bot size={14} />
            </div>
            <div className="chat-message-bubble typing">
              <div className="typing-indicator-dot"></div>
              <div className="typing-indicator-dot"></div>
              <div className="typing-indicator-dot"></div>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSubmit} className="chat-input-form">
        <input
          type="text"
          placeholder="Ask a question about the meeting..."
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          disabled={isWaitingForReply}
        />
        <button 
          type="submit" 
          className="chat-send-btn"
          disabled={!question.trim() || isWaitingForReply}
        >
          <Send size={16} />
        </button>
      </form>
    </div>
  );
}
