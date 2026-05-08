import React, { useState, useEffect } from 'react';
import { Toaster } from 'react-hot-toast';
import { Sun, Moon, Rocket, Newspaper, BarChart2 } from 'lucide-react';
import ISSTracker from './components/ISSTracker';
import NewsDashboard from './components/NewsDashboard';
import Charts from './components/Charts';
import Chatbot from './components/Chatbot';
import './App.css';

function App() {
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark');
  const [activeTab, setActiveTab] = useState('dashboard');
  const [issData, setIssData] = useState({ latitude: null, longitude: null, speed: 0, locationName: '' });
  const [astrosData, setAstrosData] = useState({ count: 0, people: [] });
  const [newsData, setNewsData] = useState([]);
  const [speedHistory, setSpeedHistory] = useState([]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme(prev => prev === 'dark' ? 'light' : 'dark');

  const tabs = [
    { id: 'dashboard', label: 'ISS Tracker', icon: <Rocket size={16} /> },
    { id: 'news',      label: 'News',        icon: <Newspaper size={16} /> },
    { id: 'charts',    label: 'Analytics',   icon: <BarChart2 size={16} /> },
  ];

  return (
    <div className="app-root">
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: 'var(--bg-secondary)',
            color: 'var(--text-primary)',
            border: '1px solid var(--border-color)',
          },
        }}
      />

      {/* ── Navigation ── */}
      <nav className="glass-nav app-nav">
        <div className="nav-logo">
          <Rocket className="logo-icon" size={28} />
          <span className="logo-text">MindHive</span>
        </div>

        <div className="nav-tabs">
          {tabs.map(t => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`nav-tab ${activeTab === t.id ? 'nav-tab--active' : ''}`}
            >
              {t.icon} {t.label}
            </button>
          ))}
        </div>

        <button onClick={toggleTheme} className="btn-icon theme-toggle" title="Toggle theme">
          {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
        </button>
      </nav>

      {/* ── Page Content ── */}
      <main className="app-main">
        {/* Mobile tabs */}
        <div className="mobile-tabs">
          {tabs.map(t => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`mobile-tab ${activeTab === t.id ? 'mobile-tab--active' : ''}`}
            >
              {t.icon} <span>{t.label}</span>
            </button>
          ))}
        </div>

        {activeTab === 'dashboard' && (
          <div className="animate-fade-in">
            <ISSTracker
              onDataUpdate={data => setIssData(prev => ({ ...prev, ...data }))}
              onAstrosUpdate={setAstrosData}
              onSpeedUpdate={(time, speed) =>
                setSpeedHistory(prev => [...prev.slice(-29), { time, speed }])
              }
            />
          </div>
        )}

        {activeTab === 'news' && (
          <div className="animate-fade-in">
            <NewsDashboard onNewsUpdate={setNewsData} />
          </div>
        )}

        {activeTab === 'charts' && (
          <div className="animate-fade-in">
            <Charts speedHistory={speedHistory} newsData={newsData} />
          </div>
        )}
      </main>

      {/* ── AI Chatbot (floating) ── */}
      <Chatbot
        context={{
          iss: issData,
          astros: astrosData,
          newsCount: newsData.length,
          newsCategories: [...new Set(newsData.map(n => n.category || 'general'))].join(', '),
          headlines: newsData.slice(0, 5).map(n => n.title),
        }}
      />
    </div>
  );
}

export default App;
