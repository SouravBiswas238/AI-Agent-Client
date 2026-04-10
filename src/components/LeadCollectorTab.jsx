import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import { MapPin, Search, Loader2, Download, Phone, Globe, Mail, Clock, Building2, AlertCircle, Map } from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix default leaflet marker icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

const API = 'http://localhost:3000/api';

const RADIUS_OPTIONS = [
  { label: '1 km', value: 1000 },
  { label: '5 km', value: 5000 },
  { label: '10 km', value: 10000 },
  { label: '25 km', value: 25000 },
  { label: '50 km', value: 50000 },
];

const downloadCSV = async (leads, filename) => {
  try {
    const res = await axios.post(`${API}/leads/export`, { leads, filename }, { responseType: 'blob' });
    const url = URL.createObjectURL(new Blob([res.data]));
    const a = document.createElement('a');
    a.href = url; a.download = `${filename}.csv`; a.click();
    URL.revokeObjectURL(url);
  } catch (e) {
    alert('Export failed: ' + e.message);
  }
};

export default function LeadCollectorTab() {
  const [form, setForm] = useState({ businessType: '', location: '', radius: 5000 });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [mapReady, setMapReady] = useState(false);
  const [selectedLead, setSelectedLead] = useState(null);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!form.businessType.trim() || !form.location.trim()) return;
    setLoading(true); setError(''); setResult(null); setMapReady(false);
    try {
      const res = await axios.post(`${API}/leads/search`, form);
      setResult(res.data);
      setTimeout(() => setMapReady(true), 100);
    } catch (e) {
      setError(e.response?.data?.error || e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>

      {/* Search Form */}
      <form onSubmit={handleSearch} className="glass-card lead-form">
        <div className="lead-form-grid">
          <div className="form-field">
            <label className="field-label"><Building2 size={14} style={{ marginRight: '0.4rem' }} />Business Type</label>
            <input
              type="text"
              className="text-input"
              value={form.businessType}
              onChange={(e) => setForm(f => ({ ...f, businessType: e.target.value }))}
              placeholder='e.g. restaurant, dentist, gym, pharmacy...'
              disabled={loading}
            />
          </div>
          <div className="form-field">
            <label className="field-label"><MapPin size={14} style={{ marginRight: '0.4rem' }} />Location / City</label>
            <input
              type="text"
              className="text-input"
              value={form.location}
              onChange={(e) => setForm(f => ({ ...f, location: e.target.value }))}
              placeholder='e.g. New York, London, Dhaka...'
              disabled={loading}
            />
          </div>
          <div className="form-field">
            <label className="field-label">Search Radius</label>
            <select
              className="text-input"
              value={form.radius}
              onChange={(e) => setForm(f => ({ ...f, radius: parseInt(e.target.value) }))}
              disabled={loading}
            >
              {RADIUS_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}>
          <button type="submit" disabled={loading || !form.businessType.trim() || !form.location.trim()} style={{ minWidth: '180px' }}>
            {loading ? (<><Loader2 className="spin" size={18} /> Searching Map...</>) : (<><Search size={18} /> Find Leads</>)}
          </button>
        </div>

        <p className="field-hint" style={{ marginTop: '0.75rem' }}>
          🗺️ Powered by <strong>OpenStreetMap</strong> + Overpass API — 100% free, no API key needed.
        </p>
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

          {/* Stats bar */}
          <div className="glass-card result-summary">
            <div className="result-stats">
              <div className="stat-pill">
                <span className="stat-num" style={{ color: 'var(--success)' }}>{result.total}</span>
                <span className="stat-label">Leads Found</span>
              </div>
              <div className="stat-divider" />
              <div className="stat-pill">
                <span className="stat-num">{form.businessType}</span>
                <span className="stat-label">Business Type</span>
              </div>
              <div className="stat-divider" />
              <div className="stat-pill">
                <span className="stat-num">{RADIUS_OPTIONS.find(o => o.value === form.radius)?.label}</span>
                <span className="stat-label">Radius</span>
              </div>
            </div>
            <p style={{ margin: '0.75rem 0 0', color: '#94a3b8', fontSize: '0.85rem' }}>
              📍 {result.locationName}
            </p>
          </div>

          {/* Map */}
          {mapReady && result.center && (
            <div className="glass-card" style={{ padding: '1rem', overflow: 'hidden' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
                <Map size={16} color="var(--primary)" />
                <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>Map View</span>
                <span style={{ color: '#64748b', fontSize: '0.8rem' }}>({result.leads.length} pins)</span>
              </div>
              <div style={{ borderRadius: '12px', overflow: 'hidden', height: '380px' }}>
                <MapContainer
                  center={[result.center.lat, result.center.lon]}
                  zoom={13}
                  style={{ height: '100%', width: '100%' }}
                >
                  <TileLayer
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    attribution='© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                  />
                  <Circle
                    center={[result.center.lat, result.center.lon]}
                    radius={form.radius}
                    pathOptions={{ color: 'rgba(99,102,241,0.6)', fillColor: 'rgba(99,102,241,0.08)', fillOpacity: 1 }}
                  />
                  {result.leads.map((lead, i) => (
                    <Marker key={i} position={[lead.lat, lead.lon]}>
                      <Popup>
                        <div style={{ minWidth: '180px' }}>
                          <strong style={{ display: 'block', marginBottom: '4px' }}>{lead.name}</strong>
                          <span style={{ color: '#666', fontSize: '0.8rem' }}>{lead.category}</span>
                          {lead.address && <div style={{ fontSize: '0.8rem', marginTop: '4px' }}>📍 {lead.address}</div>}
                          {lead.phone && <div style={{ fontSize: '0.8rem' }}>📞 {lead.phone}</div>}
                          {lead.website && <a href={lead.website} target="_blank" rel="noreferrer" style={{ fontSize: '0.8rem' }}>🌐 Visit Website</a>}
                        </div>
                      </Popup>
                    </Marker>
                  ))}
                </MapContainer>
              </div>
            </div>
          )}

          {/* Export + Table */}
          {result.leads.length > 0 ? (
            <div className="glass-card" style={{ padding: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1rem' }}>
                <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 700 }}>
                  Lead List <span style={{ color: '#64748b', fontWeight: 400, fontSize: '0.85rem' }}>({result.leads.length} businesses)</span>
                </h3>
                <button
                  type="button"
                  className="btn-outline"
                  onClick={() => downloadCSV(result.leads, `leads_${form.location}_${form.businessType}`)}
                >
                  <Download size={15} /> Export to Google Sheets
                </button>
              </div>

              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Business Name</th>
                      <th>Category</th>
                      <th>Address</th>
                      <th><Phone size={13} /></th>
                      <th><Mail size={13} /></th>
                      <th><Globe size={13} /></th>
                      <th><Clock size={13} /></th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.leads.map((lead, i) => (
                      <tr
                        key={i}
                        className={selectedLead === i ? 'row-selected' : ''}
                        onClick={() => setSelectedLead(selectedLead === i ? null : i)}
                        style={{ cursor: 'pointer' }}
                      >
                        <td style={{ color: '#64748b', fontSize: '0.8rem' }}>{i + 1}</td>
                        <td style={{ fontWeight: 600 }}>{lead.name}</td>
                        <td><span className="cat-badge">{lead.category}</span></td>
                        <td title={lead.address}>{lead.address || '—'}</td>
                        <td>{lead.phone ? <a href={`tel:${lead.phone}`} className="cell-link">{lead.phone}</a> : '—'}</td>
                        <td>{lead.email ? <a href={`mailto:${lead.email}`} className="cell-link">{lead.email}</a> : '—'}</td>
                        <td>{lead.website ? <a href={lead.website} target="_blank" rel="noreferrer" className="cell-link">🌐 Link</a> : '—'}</td>
                        <td style={{ fontSize: '0.75rem', color: '#64748b' }}>{lead.openingHours || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p style={{ marginTop: '0.75rem', color: '#475569', fontSize: '0.8rem' }}>
                💡 Click "Export to Google Sheets" to download CSV — then open Google Sheets → File → Import to use it.
              </p>
            </div>
          ) : (
            <div className="glass-card" style={{ padding: '2.5rem', textAlign: 'center' }}>
              <MapPin size={40} style={{ margin: '0 auto 1rem', opacity: 0.3 }} />
              <p style={{ color: '#64748b' }}>No businesses found. Try a broader radius or different business type.</p>
            </div>
          )}
        </motion.div>
      )}
    </motion.div>
  );
}
