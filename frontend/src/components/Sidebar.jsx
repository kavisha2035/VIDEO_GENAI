import React from 'react';
import { 
  LayoutDashboard, 
  History, 
  Folder, 
  MessageSquare, 
  Settings, 
  Bookmark, 
  LogOut,
  Video
} from 'lucide-react';

export default function Sidebar({ activeTab, setActiveTab }) {
  const menuItems = [
    { id: 'video-qa', icon: Video, label: 'Video Q&A' },
    { id: 'meeting-analyst', icon: LayoutDashboard, label: 'Meeting Analyst' },
    { id: 'history', icon: History, label: 'History' },
    { id: 'projects', icon: Folder, label: 'Projects' },
    { id: 'chat', icon: MessageSquare, label: 'AI Chat' },
    { id: 'saved', icon: Bookmark, label: 'Saved' },
    { id: 'settings', icon: Settings, label: 'Settings' },
  ];

  return (
    <aside className="sidebar-container glass-card">
      <div className="sidebar-logo">
        <div className="logo-icon-wrapper">
          <Video className="logo-icon" />
        </div>
      </div>
      
      <nav className="sidebar-nav">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`sidebar-nav-item ${isActive ? 'active' : ''}`}
              title={item.label}
            >
              <Icon className="nav-icon" />
              <span className="nav-tooltip">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <button className="sidebar-nav-item logout-btn" title="Log Out">
          <LogOut className="nav-icon" />
          <span className="nav-tooltip">Log Out</span>
        </button>
      </div>
    </aside>
  );
}
