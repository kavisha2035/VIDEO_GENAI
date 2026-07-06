import React, { useState } from 'react';
import { FileText, CheckSquare, Award, HelpCircle, User, Calendar, CheckCircle2 } from 'lucide-react';

export default function NotesCard({ result }) {
  const [activeTab, setActiveTab] = useState('summary');
  const [actionItemStates, setActionItemStates] = useState({});

  const toggleActionItem = (index) => {
    setActionItemStates(prev => ({
      ...prev,
      [index]: !prev[index]
    }));
  };

  // Helper to parse lists
  const parseList = (text) => {
    if (!text) return [];
    return text
      .split('\n')
      .map(line => line.trim())
      .filter(line => {
        // Filter out empty lines, title lines, and 'No ... found'
        if (!line) return false;
        if (line.toLowerCase().includes('no key decisions') || 
            line.toLowerCase().includes('no open questions') || 
            line.toLowerCase().includes('no action items')) return false;
        return true;
      })
      .map(line => {
        // Strip numbers (e.g. "1. ", "2. ") or bullets (e.g. "- ", "* ")
        return line.replace(/^(\d+\.\s*|-\s*|\*\s*)/, '');
      });
  };

  // Helper to parse action item details
  const parseActionItems = (text) => {
    const rawItems = parseList(text);
    return rawItems.map(item => {
      // Look for owner patterns: "Owner: John", "Owner - John", "(Owner: John)", etc.
      let owner = 'Not specified';
      let deadline = 'Not specified';
      let task = item;

      // Extract Owner
      const ownerRegex = /(?:owner|responsible|assigned to):\s*([a-zA-Z\s]+?)(?=(?:,\s*deadline|,\s*due|\s*deadline|\s*due|\.|$))/i;
      const ownerMatch = item.match(ownerRegex);
      if (ownerMatch) {
        owner = ownerMatch[1].trim();
        task = task.replace(ownerMatch[0], '');
      }

      // Extract Deadline
      const deadlineRegex = /(?:deadline|due date|due):\s*([a-zA-Z0-9\s\/]+?)(?=\.|$)/i;
      const deadlineMatch = item.match(deadlineRegex);
      if (deadlineMatch) {
        deadline = deadlineMatch[1].trim();
        task = task.replace(deadlineMatch[0], '');
      }

      // Clean up punctuation and formatting leftovers
      task = task.replace(/\(\s*\)/g, '')
                 .replace(/-\s*$/g, '')
                 .replace(/,\s*$/g, '')
                 .replace(/:\s*$/g, '')
                 .replace(/\s+/g, ' ')
                 .trim();

      // Fallback if regex parsing was too aggressive or missed details
      if (task.length < 5) {
        task = item;
        owner = 'Not specified';
        deadline = 'Not specified';
      }

      return { task, owner, deadline, raw: item };
    });
  };

  const summaries = result.summary ? result.summary.split('\n').filter(Boolean) : [];
  const actionItems = parseActionItems(result.action_items);
  const decisions = parseList(result.key_decisions);
  const questions = parseList(result.open_questions);

  return (
    <div className="notes-card-container glass-card">
      <div className="notes-tabs">
        <button 
          className={`notes-tab ${activeTab === 'summary' ? 'active' : ''}`}
          onClick={() => setActiveTab('summary')}
        >
          <FileText size={16} />
          Summary
        </button>
        <button 
          className={`notes-tab ${activeTab === 'actions' ? 'active' : ''}`}
          onClick={() => setActiveTab('actions')}
        >
          <CheckSquare size={16} />
          Action Items
          {actionItems.length > 0 && <span className="tab-badge pink">{actionItems.length}</span>}
        </button>
        <button 
          className={`notes-tab ${activeTab === 'decisions' ? 'active' : ''}`}
          onClick={() => setActiveTab('decisions')}
        >
          <Award size={16} />
          Key Decisions
          {decisions.length > 0 && <span className="tab-badge blue">{decisions.length}</span>}
        </button>
        <button 
          className={`notes-tab ${activeTab === 'questions' ? 'active' : ''}`}
          onClick={() => setActiveTab('questions')}
        >
          <HelpCircle size={16} />
          Open Questions
          {questions.length > 0 && <span className="tab-badge green">{questions.length}</span>}
        </button>
      </div>

      <div className="notes-content-area">
        {activeTab === 'summary' && (
          <div className="tab-panel summary-panel">
            <h3 className="panel-title">Meeting Executive Summary</h3>
            <div className="summary-bullets">
              {summaries.map((bullet, idx) => {
                const cleanBullet = bullet.replace(/^(\d+\.\s*|-\s*|\*\s*)/, '');
                return (
                  <div key={idx} className="summary-bullet-item">
                    <span className="bullet-dot"></span>
                    <p className="bullet-text">{cleanBullet}</p>
                  </div>
                );
              })}
              {summaries.length === 0 && <p className="empty-text">No summary details generated.</p>}
            </div>
          </div>
        )}

        {activeTab === 'actions' && (
          <div className="tab-panel actions-panel">
            <div className="panel-header-row">
              <h3 className="panel-title">Action Items & Tasks</h3>
              <span className="completion-stats">
                {Object.values(actionItemStates).filter(Boolean).length} / {actionItems.length} Completed
              </span>
            </div>
            
            <div className="action-items-list">
              {actionItems.map((item, idx) => {
                const isChecked = !!actionItemStates[idx];
                return (
                  <div 
                    key={idx} 
                    className={`action-item ${isChecked ? 'completed' : ''}`}
                    onClick={() => toggleActionItem(idx)}
                  >
                    <div className={`action-checkbox ${isChecked ? 'checked' : ''}`}>
                      {isChecked && <CheckCircle2 size={18} className="checkbox-icon" />}
                    </div>
                    
                    <div className="action-details">
                      <p className="action-task">{item.task}</p>
                      
                      <div className="action-meta-row">
                        <span className="action-meta-badge owner">
                          <User size={12} />
                          Owner: {item.owner}
                        </span>
                        <span className="action-meta-badge deadline">
                          <Calendar size={12} />
                          Due: {item.deadline}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
              {actionItems.length === 0 && <p className="empty-text">No action items extracted from the transcript.</p>}
            </div>
          </div>
        )}

        {activeTab === 'decisions' && (
          <div className="tab-panel decisions-panel">
            <h3 className="panel-title">Key Decisions Made</h3>
            <div className="decisions-list">
              {decisions.map((decision, idx) => (
                <div key={idx} className="decision-item">
                  <div className="decision-num">{idx + 1}</div>
                  <p className="decision-text">{decision}</p>
                </div>
              ))}
              {decisions.length === 0 && <p className="empty-text">No key decisions identified in the meeting.</p>}
            </div>
          </div>
        )}

        {activeTab === 'questions' && (
          <div className="tab-panel questions-panel">
            <h3 className="panel-title">Open Questions & Follow-ups</h3>
            <div className="questions-list">
              {questions.map((question, idx) => (
                <div key={idx} className="question-item">
                  <div className="question-icon-bullet">?</div>
                  <p className="question-text">{question}</p>
                </div>
              ))}
              {questions.length === 0 && <p className="empty-text">No open questions or unresolved topics found.</p>}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
