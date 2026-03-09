import React, { useState, useEffect, useRef } from 'react';
import { getResources, addResource, deleteResource, addResourcesBulk } from '../services/api';
import toast from 'react-hot-toast';
import { Plus, Trash2, Calendar, Building2, Zap, Droplets, Search, Upload } from 'lucide-react';

const BUILDINGS = ['Admin Block', 'Library', 'Science Lab', 'Dormitory A', 'Dormitory B'];

export default function DataEntry() {
    const [resources, setResources] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [search, setSearch] = useState('');
    const fileRef = useRef(null);
    const [form, setForm] = useState({
        date: new Date().toISOString().split('T')[0],
        building: 'Admin Block',
        electricityKwh: '',
        waterLiters: ''
    });

    const handleFileUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        setSubmitting(true);
        const reader = new FileReader();
        reader.onload = async (event) => {
            try {
                const text = event.target.result;
                const lines = text.split('\n').filter(l => l.trim() !== '');
                if (lines.length < 2) throw new Error("File is empty or missing data rows");

                const data = lines.slice(1).map(line => {
                    // Expect format: Date,Building,ElectricityKwh,WaterLiters
                    const [date, building, electricityKwh, waterLiters] = line.split(',');
                    return {
                        date: date?.trim(),
                        building: building?.trim(),
                        electricityKwh: Number(electricityKwh),
                        waterLiters: Number(waterLiters)
                    };
                }).filter(d => d.building && !isNaN(d.electricityKwh) && !isNaN(d.waterLiters));

                if (data.length === 0) throw new Error("No valid data rows found (check columns)");

                await addResourcesBulk(data);
                toast.success(`Successfully uploaded ${data.length} entries`);
                loadResources();
            } catch (err) {
                toast.error(err.message || err.response?.data?.message || 'Error processing CSV');
            } finally {
                setSubmitting(false);
                if (fileRef.current) fileRef.current.value = '';
            }
        };
        reader.readAsText(file);
    };

    const loadResources = async () => {
        try {
            const res = await getResources({ limit: 50 });
            setResources(res.data.data);
        } catch { toast.error('Failed to load data'); }
        setLoading(false);
    };

    useEffect(() => { loadResources(); }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            await addResource(form);
            toast.success('Resource entry added!');
            setForm({ ...form, electricityKwh: '', waterLiters: '' });
            loadResources();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to add entry');
        }
        setSubmitting(false);
    };

    const handleDelete = async (id) => {
        if (!confirm('Delete this entry?')) return;
        try {
            await deleteResource(id);
            toast.success('Entry deleted');
            setResources(prev => prev.filter(r => r._id !== id));
        } catch { toast.error('Delete failed'); }
    };

    const filtered = resources.filter(r =>
        r.building.toLowerCase().includes(search.toLowerCase()) ||
        r.date.includes(search)
    );

    return (
        <div className="fade-in">
            <div style={{ marginBottom: '28px' }}>
                <h1 style={{ fontSize: '26px', fontWeight: 800, marginBottom: '4px' }}>Data Entry</h1>
                <p style={{ color: '#64748b', fontSize: '14px' }}>Log daily resource consumption for each building</p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '380px 1fr', gap: '20px', alignItems: 'start' }}>
                {/* Add Form */}
                <div className="glass-card" style={{ padding: '28px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'rgba(16,185,129,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <Plus size={18} color="#10b981" />
                            </div>
                            <div>
                                <h3 style={{ fontWeight: 700, fontSize: '15px' }}>Add Entry</h3>
                                <p style={{ fontSize: '12px', color: '#64748b' }}>Record today's readings</p>
                            </div>
                        </div>
                        <div>
                            <input type="file" accept=".csv" ref={fileRef} style={{ display: 'none' }} onChange={handleFileUpload} />
                            <button type="button" onClick={() => fileRef.current?.click()} className="btn-secondary" style={{ padding: '6px 12px', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '6px' }} disabled={submitting}>
                                <Upload size={14} /> Upload CSV
                            </button>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        <div>
                            <label className="form-label"><Calendar size={12} style={{ display: 'inline', marginRight: '4px' }} />Date</label>
                            <input className="form-input" type="date" value={form.date}
                                onChange={e => setForm({ ...form, date: e.target.value })} required />
                        </div>
                        <div>
                            <label className="form-label"><Building2 size={12} style={{ display: 'inline', marginRight: '4px' }} />Building</label>
                            <select className="form-input" value={form.building}
                                onChange={e => setForm({ ...form, building: e.target.value })}>
                                {BUILDINGS.map(b => <option key={b} value={b}>{b}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="form-label"><Zap size={12} style={{ display: 'inline', marginRight: '4px' }} />Electricity Usage (kWh)</label>
                            <input className="form-input" type="number" step="0.01" min="0"
                                value={form.electricityKwh} placeholder="e.g. 285.5"
                                onChange={e => setForm({ ...form, electricityKwh: e.target.value })} required />
                        </div>
                        <div>
                            <label className="form-label"><Droplets size={12} style={{ display: 'inline', marginRight: '4px' }} />Water Usage (Liters)</label>
                            <input className="form-input" type="number" step="0.01" min="0"
                                value={form.waterLiters} placeholder="e.g. 1850"
                                onChange={e => setForm({ ...form, waterLiters: e.target.value })} required />
                        </div>
                        <button type="submit" className="btn-primary" style={{ justifyContent: 'center', marginTop: '4px' }} disabled={submitting}>
                            {submitting ? <div className="spinner" style={{ width: '16px', height: '16px', borderWidth: '2px' }} /> : <><Plus size={15} /> Add Entry</>}
                        </button>
                    </form>

                    {/* Quick Stats */}
                    <div style={{ marginTop: '24px', padding: '14px', background: 'rgba(16,185,129,0.04)', borderRadius: '10px', border: '1px solid rgba(16,185,129,0.1)' }}>
                        <div style={{ fontSize: '12px', color: '#64748b', fontWeight: 600, marginBottom: '10px' }}>Data Summary</div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: '#94a3b8' }}>
                            <span>Total entries</span><span style={{ color: '#10b981', fontWeight: 700 }}>{resources.length}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: '#94a3b8', marginTop: '6px' }}>
                            <span>Buildings</span><span style={{ color: '#10b981', fontWeight: 700 }}>{BUILDINGS.length}</span>
                        </div>
                    </div>
                </div>

                {/* Data Table */}
                <div className="glass-card" style={{ padding: '24px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                        <h3 style={{ fontWeight: 700, fontSize: '16px' }}>Recent Entries ({filtered.length})</h3>
                        <div style={{ position: 'relative' }}>
                            <Search size={15} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
                            <input className="form-input" placeholder="Search building or date..."
                                value={search} onChange={e => setSearch(e.target.value)}
                                style={{ paddingLeft: '32px', width: '220px' }} />
                        </div>
                    </div>

                    {loading ? (
                        <div style={{ display: 'flex', justifyContent: 'center', padding: '40px' }}><div className="spinner" /></div>
                    ) : (
                        <div style={{ overflowX: 'auto' }}>
                            <table className="eco-table">
                                <thead>
                                    <tr>
                                        <th>Date</th><th>Building</th><th>Electricity (kWh)</th>
                                        <th>Water (L)</th><th>Carbon (kg CO₂)</th><th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filtered.map(r => (
                                        <tr key={r._id}>
                                            <td style={{ color: '#94a3b8' }}>{new Date(r.date).toLocaleDateString()}</td>
                                            <td style={{ fontWeight: 600 }}>{r.building}</td>
                                            <td><span style={{ color: '#fbbf24' }}>⚡ {r.electricityKwh}</span></td>
                                            <td><span style={{ color: '#60a5fa' }}>💧 {r.waterLiters}</span></td>
                                            <td style={{ color: '#a3e635' }}>{(r.electricityKwh * 0.82).toFixed(1)}</td>
                                            <td>
                                                <button onClick={() => handleDelete(r._id)} style={{
                                                    background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)',
                                                    color: '#f87171', padding: '5px 10px', borderRadius: '7px', cursor: 'pointer'
                                                }}>
                                                    <Trash2 size={13} />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                            {filtered.length === 0 && (
                                <div style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
                                    No entries found. Add your first data entry!
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
