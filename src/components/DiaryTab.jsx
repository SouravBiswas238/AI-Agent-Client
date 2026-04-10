import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles, Send, Calendar, Loader2, Smile, Frown,
  Zap, Coffee, Heart, ExternalLink, ChevronRight
} from 'lucide-react';

const API_BASE_URL = 'http://localhost:3000/api';

const MOOD_ICONS = {
  Happy: <Smile size={20} color="#facc15" />,
  Sad: <Frown size={20} color="#60a5fa" />,
  Angry: <Zap size={20} color="#f87171" />,
  Neutral: <Coffee size={20} color="#9ca3af" />,
  Excited: <Sparkles size={20} color="#c084fc" />,
  Anxious: <Heart size={20} color="#fbbf24" />
};

export default function DiaryTab() {
  const [text, setText] = useState('');
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  useEffect(() => { fetchEntries(); }, []);

  const fetchEntries = async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/entries`);
      setEntries(res.data.data);
    } catch (e) {
      console.error(e);
    } finally {
      setFetching(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    setLoading(true);
    try {
      const res = await axios.post(`${API_BASE_URL}/entries`, { text });
      setEntries([res.data.data, ...entries]);
      setText('');
    } catch (e) {
      console.error(e);
      alert('Failed to save entry. Check console.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
      {/* Entry form */}
      <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} style={{ marginBottom: '3rem' }}>
        <form onSubmit={handleSubmit} className="glass-card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
            <Sparkles size={16} color="var(--primary)" />
            <span style={{ fontSize: '0.85rem', color: '#94a3b8', fontWeight: 600 }}>AI-powered mood analysis</span>
          </div>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="How was your day? Pour your heart out..."
            disabled={loading}
          />
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button type="submit" disabled={loading || !text.trim()}>
              {loading ? (<><Loader2 className="spin" size={18} /> Analyzing...</>) : (<><Send size={18} /> Save Entry</>)}
            </button>
          </div>
        </form>
      </motion.div>

      {/* Entries list */}
      <section>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '2rem' }}>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 700, margin: 0 }}>Recent Thoughts</h2>
          <div style={{ flex: 1, height: '1px', background: 'var(--border-card)' }} />
        </div>

        {fetching ? (
          <div style={{ textAlign: 'center', padding: '4rem 0' }}>
            <Loader2 className="spin" size={32} style={{ margin: '0 auto', color: 'var(--primary)' }} />
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <AnimatePresence>
              {entries.map((entry, index) => (
                <motion.div
                  key={entry._id || index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ delay: index * 0.04 }}
                  className="glass-card"
                  style={{ padding: '1.5rem', position: 'relative', overflow: 'hidden' }}
                >
                  <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: '4px', background: `var(--mood-${entry.mood}, var(--primary))` }} />

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.25rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <div style={{ padding: '0.5rem', background: `${entry.mood ? `var(--mood-${entry.mood})20` : 'rgba(0,0,0,0.05)'}`, borderRadius: '10px' }}>
                        {MOOD_ICONS[entry.mood] || <Coffee size={20} />}
                      </div>
                      <span style={{ fontWeight: 700, fontSize: '0.9rem', color: `var(--mood-${entry.mood}, var(--primary))` }}>{entry.mood}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#64748b', fontSize: '0.85rem' }}>
                      <Calendar size={14} />
                      {new Date(entry.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                    </div>
                  </div>

                  <p style={{ margin: '0 0 1.25rem 0', lineHeight: 1.7, fontSize: '1rem', color: '#1f2937' }}>{entry.text}</p>

                  <div style={{ background: 'rgba(255,255,255,0.6)', borderRadius: '12px', padding: '1.25rem', border: '1px solid var(--border-card)', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <div style={{ display: 'flex', gap: '0.75rem' }}>
                      <ChevronRight size={18} style={{ marginTop: '2px', color: 'var(--primary)', flexShrink: 0 }} />
                      <p style={{ margin: 0, fontSize: '0.9rem', color: '#94a3b8', lineHeight: 1.6 }}>
                        <strong style={{ color: '#1e293b', display: 'block', marginBottom: '4px' }}>AI Insight</strong>
                        {entry.summary}
                      </p>
                    </div>
                    {entry.youtubeVideo && entry.youtubeVideo.startsWith('http') && (
                      <a
                        href={entry.youtubeVideo}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="yt-link"
                        style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem', background: '#ef444415', borderRadius: '10px', color: '#f87171', textDecoration: 'none', fontSize: '0.9rem', fontWeight: 600, transition: 'all 0.2s' }}
                      >
                        <span>Watch Recommended Reflection</span>
                        <ExternalLink size={14} style={{ marginLeft: 'auto' }} />
                      </a>
                    )}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {!entries.length && (
              <div style={{ textAlign: 'center', padding: '4rem 0', color: '#64748b' }}>
                <Sparkles size={40} style={{ margin: '0 auto 1rem', opacity: 0.3 }} />
                <p>No entries yet. Start writing to see the magic!</p>
              </div>
            )}
          </div>
        )}
      </section>
    </motion.div>
  );
}
