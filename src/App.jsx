import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, TableProperties, MapPin } from 'lucide-react';
import DiaryTab from './components/DiaryTab';
import AIFilterTab from './components/AIFilterTab';
import LeadCollectorTab from './components/LeadCollectorTab';

const TABS = [
  { id: 'diary',     label: 'Smart Diary',   icon: Sparkles,        desc: 'AI-powered journal' },
  { id: 'filter',    label: 'AI Data Filter', icon: TableProperties, desc: 'Excel & Sheets filter' },
  { id: 'leads',     label: 'Lead Collector', icon: MapPin,          desc: 'Map-based prospecting' },
];

export default function App() {
  const [activeTab, setActiveTab] = useState('diary');

  return (
    <div className="app-shell">
      {/* Top Header */}
      <header className="app-header">
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="brand"
        >
          <div className="brand-icon">
            <Sparkles size={22} color="white" />
          </div>
          <div>
            <h1 className="brand-name">Smart Dairy</h1>
            <p className="brand-sub">AI-Powered Business Suite</p>
          </div>
        </motion.div>
      </header>

      {/* Tab Navigation */}
      <nav className="tab-nav">
        {TABS.map(tab => (
          <button
            key={tab.id}
            id={`tab-${tab.id}`}
            className={`tab-btn ${activeTab === tab.id ? 'tab-active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            <tab.icon size={17} />
            <span className="tab-label">{tab.label}</span>
            <span className="tab-desc">{tab.desc}</span>
            {activeTab === tab.id && (
              <motion.div className="tab-indicator" layoutId="tab-indicator" transition={{ type: 'spring', stiffness: 500, damping: 35 }} />
            )}
          </button>
        ))}
      </nav>

      {/* Main Content */}
      <main className="app-content">
        <AnimatePresence mode="wait">
          {activeTab === 'diary'  && <DiaryTab        key="diary"   />}
          {activeTab === 'filter' && <AIFilterTab     key="filter"  />}
          {activeTab === 'leads'  && <LeadCollectorTab key="leads"   />}
        </AnimatePresence>
      </main>

      <footer className="app-footer">
        <p>Smart Dairy Suite · Powered by Gemini AI & OpenStreetMap</p>
      </footer>
    </div>
  );
}
