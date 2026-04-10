import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import {
  TableProperties, Upload, Link2, Sparkles, Loader2,
  Download, FileSpreadsheet, AlertCircle, CheckCircle2,
  Lightbulb, ChevronDown, ChevronUp, Search
} from 'lucide-react';

const API = 'http://localhost:3000/api';

const downloadCSV = async (data, filename) => {
  try {
    const res = await axios.post(`${API}/ai-filter/export`, { data, filename }, { responseType: 'blob' });
    const url = URL.createObjectURL(new Blob([res.data]));
    const a = document.createElement('a');
    a.href = url; a.download = `${filename}.csv`; a.click();
    URL.revokeObjectURL(url);
  } catch (e) {
    alert('Export failed: ' + e.message);
  }
};

export default function AIFilterTab() {
  const [source, setSource] = useState('file'); // 'file' | 'sheets'
  const [file, setFile] = useState(null);
  const [sheetsUrl, setSheetsUrl] = useState('');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [expandedRows, setExpandedRows] = useState(false);
  const fileRef = useRef();

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const dropped = e.dataTransfer.files[0];
    if (dropped) setFile(dropped);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    setLoading(true);
    setError('');
    setResult(null);

    try {
      let res;
      if (source === 'file') {
        if (!file) { setError('Please upload a file first.'); setLoading(false); return; }
        const fd = new FormData();
        fd.append('file', file);
        fd.append('query', query);
        res = await axios.post(`${API}/ai-filter/upload`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      } else {
        if (!sheetsUrl.trim()) { setError('Please enter a Google Sheets URL.'); setLoading(false); return; }
        res = await axios.post(`${API}/ai-filter/sheets`, { url: sheetsUrl, query });
      }
      setResult(res.data);
    } catch (e) {
      setError(e.response?.data?.error || e.message);
    } finally {
      setLoading(false);
    }
  };

  const displayRows = result?.filteredData?.slice(0, expandedRows ? 500 : 10) || [];
  const cols = result?.columns || (result?.filteredData?.length ? Object.keys(result.filteredData[0]) : []);

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>

      {/* Source Switcher */}
      <div className="source-switcher">
        <button
          type="button"
          className={`switcher-btn ${source === 'file' ? 'active' : ''}`}
          onClick={() => setSource('file')}
        >
          <FileSpreadsheet size={16} />
          Upload File
        </button>
        <button
          type="button"
          className={`switcher-btn ${source === 'sheets' ? 'active' : ''}`}
          onClick={() => setSource('sheets')}
        >
          <Link2 size={16} />
          Google Sheets URL
        </button>
      </div>

      {/* Input Card */}
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', marginBottom: '2rem' }}>

        <AnimatePresence mode="wait">
          {source === 'file' ? (
            <motion.div key="file" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}>
              <div
                className={`dropzone ${isDragging ? 'dragging' : ''} ${file ? 'has-file' : ''}`}
                onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                onClick={() => fileRef.current.click()}
              >
                <input
                  ref={fileRef}
                  type="file"
                  accept=".xlsx,.xls,.csv"
                  style={{ display: 'none' }}
                  onChange={(e) => setFile(e.target.files[0])}
                />
                {file ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <CheckCircle2 size={24} color="var(--success)" />
                    <div style={{ minWidth: 0, overflow: 'hidden' }}>
                      <div style={{ fontWeight: 600, color: '#1f2937', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{file.name}</div>
                      <div style={{ fontSize: '0.8rem', color: '#64748b' }}>{(file.size / 1024).toFixed(1)} KB · Click to change</div>
                    </div>
                  </div>
                ) : (
                  <div style={{ textAlign: 'center' }}>
                    <Upload size={32} style={{ marginBottom: '0.75rem', opacity: 0.5 }} />
                    <div style={{ fontWeight: 600, marginBottom: '0.25rem' }}>Drop your file here or click to browse</div>
                    <div style={{ fontSize: '0.8rem', color: '#64748b' }}>Supports .xlsx, .xls, .csv · Max 10MB</div>
                  </div>
                )}
              </div>
            </motion.div>
          ) : (
            <motion.div key="sheets" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}>
              <label className="field-label">Google Sheets URL</label>
              <input
                type="url"
                className="text-input"
                value={sheetsUrl}
                onChange={(e) => setSheetsUrl(e.target.value)}
                placeholder="https://docs.google.com/spreadsheets/d/..."
              />
              <p className="field-hint">
                ℹ️ Make sure the sheet is set to <strong>Anyone with the link → Viewer</strong> in Share settings.
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Query input */}
        <div>
          <label className="field-label">
            <Search size={14} style={{ marginRight: '0.4rem' }} />
            What would you like to filter or analyze?
          </label>
          <textarea
            style={{ minHeight: '90px' }}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder='e.g. "Show me all leads from New York with a website" or "Filter companies with revenue over 1 million and sort by city"'
            disabled={loading}
          />
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button type="submit" disabled={loading || !query.trim()} style={{ minWidth: '160px' }}>
            {loading ? (<><Loader2 className="spin" size={18} /> Analyzing with AI...</>) : (<><Sparkles size={18} /> Filter with AI</>)}
          </button>
        </div>
      </form>

      {/* Error */}
      {error && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="error-banner">
          <AlertCircle size={18} /> {error}
        </motion.div>
      )}

      {/* Results */}
      {result && (
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

          {/* Summary Card */}
          <div className="glass-card result-summary">
            <div className="result-stats">
              <div className="stat-pill">
                <span className="stat-num">{result.totalRows}</span>
                <span className="stat-label">Total Rows</span>
              </div>
              <div className="stat-divider" />
              <div className="stat-pill">
                <span className="stat-num" style={{ color: 'var(--success)' }}>{result.totalFound}</span>
                <span className="stat-label">Matched</span>
              </div>
              <div className="stat-divider" />
              <div className="stat-pill">
                <span className="stat-num" style={{ color: 'var(--accent)' }}>{result.source}</span>
                <span className="stat-label">Source</span>
              </div>
            </div>
            <p style={{ margin: '1rem 0 0', color: 'var(--text-secondary)', lineHeight: 1.6, fontSize: '0.95rem' }}>{result.summary}</p>
          </div>

          {/* Insights */}
          {result.insights?.length > 0 && (
            <div className="insights-grid">
              {result.insights.map((ins, i) => (
                <div key={i} className="insight-card glass-card">
                  <Lightbulb size={16} color="var(--accent)" style={{ flexShrink: 0, marginTop: '2px' }} />
                  <span>{ins}</span>
                </div>
              ))}
            </div>
          )}

          {/* Table */}
          {displayRows.length > 0 && (
            <div className="glass-card" style={{ padding: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1rem' }}>
                <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 700 }}>
                  Filtered Results <span style={{ color: '#64748b', fontWeight: 400, fontSize: '0.85rem' }}>({result.filteredData?.length || 0} rows)</span>
                </h3>
                <button
                  type="button"
                  className="btn-outline"
                  onClick={() => downloadCSV(result.filteredData, 'ai_filtered_data')}
                >
                  <Download size={15} /> Export CSV
                </button>
              </div>
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      {cols.map(col => <th key={col}>{col}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {displayRows.map((row, i) => (
                      <tr key={i}>
                        {cols.map(col => (
                          <td key={col} title={String(row[col] ?? '')}>{String(row[col] ?? '—')}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {result.filteredData?.length > 10 && (
                <button type="button" className="btn-ghost" onClick={() => setExpandedRows(!expandedRows)} style={{ marginTop: '1rem', width: '100%' }}>
                  {expandedRows ? <><ChevronUp size={16} /> Show Less</> : <><ChevronDown size={16} /> Show All {result.filteredData.length} Rows</>}
                </button>
              )}
            </div>
          )}
        </motion.div>
      )}
    </motion.div>
  );
}
