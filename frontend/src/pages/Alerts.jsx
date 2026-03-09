import React, { useState, useEffect } from 'react';
import { getAlerts, detectAnomalies, resolveAlert } from '../services/api';
import toast from 'react-hot-toast';
import { AlertTriangle, CheckCircle, Zap, Droplets, RefreshCw, Shield } from 'lucide-react';

export default function Alerts() {
    const [alerts, setAlerts] = useState([]);
    const [filter, setFilter] = useState('all');
    const [detecting, setDetecting] = useState(false);
    const [loading, setLoading] = useState(true);

    const loadAlerts = async () => {
        try {
            const res = await getAlerts({ limit: 100 });
            setAlerts(res.data);
        } catch { toast.error('Failed to load alerts'); }
        setLoading(false);
    };

    useEffect(() => { loadAlerts(); }, []);

    const handleDetect = async () => {
        setDetecting(true);
        try {
            const res = await detectAnomalies();
            toast.success(`Detected ${res.data.detected} new anomalies`);
            loadAlerts();
        } catch { toast.error('Detection failed'); }
        setDetecting(false);
    };

    const handleResolve = async (id) => {
        try {
            await resolveAlert(id);
            setAlerts(prev => prev.map(a => a._id === id ? { ...a, resolved: true } : a));
            toast.success('Alert resolved');
        } catch { toast.error('Failed to resolve'); }
    };

    const filtered = filter === 'all' ? alerts
        : filter === 'active' ? alerts.filter(a => !a.resolved)
            : alerts.filter(a => a.resolved);

    const counts = {
        critical: alerts.filter(a => a.severity === 'critical' && !a.resolved).length,
        high: alerts.filter(a => a.severity === 'high' && !a.resolved).length,
        active: alerts.filter(a => !a.resolved).length,
    };

    return (
        <div className="fade-in">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '28px' }}>
                <div>
                    <h1 style={{ fontSize: '26px', fontWeight: 800, marginBottom: '4px' }}>Anomaly Alerts</h1>
                    <p style={{ color: '#64748b', fontSize: '14px' }}>Detect and manage abnormal resource consumption patterns</p>
                </div>
                <button className="btn-primary" onClick={handleDetect} disabled={detecting}>
                    {detecting ? <div className="spinner" style={{ width: '16px', height: '16px', borderWidth: '2px' }} /> : <><RefreshCw size={15} /> Run Detection</>}
                </button>
            </div>

            {/* Stats Row */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '12px', marginBottom: '20px' }}>
                {[
                    { label: 'Total Alerts', value: alerts.length, color: '#94a3b8' },
                    { label: 'Active Alerts', value: counts.active, color: '#fbbf24' },
                    { label: 'Critical', value: counts.critical, color: '#f87171' },
                    { label: 'High Severity', value: counts.high, color: '#fb923c' },
                ].map(s => (
                    <div key={s.label} className="glass-card" style={{ padding: '18px', textAlign: 'center' }}>
                        <div style={{ fontSize: '28px', fontWeight: 900, color: s.color }}>{s.value}</div>
                        <div style={{ fontSize: '12px', color: '#64748b', marginTop: '4px' }}>{s.label}</div>
                    </div>
                ))}
            </div>

            {/* Filter tabs */}
            <div style={{ display: 'flex', gap: '6px', marginBottom: '16px' }}>
                {['all', 'active', 'resolved'].map(f => (
                    <button key={f} onClick={() => setFilter(f)} style={{
                        padding: '7px 16px', borderRadius: '8px', fontSize: '13px', fontWeight: 600, cursor: 'pointer',
                        background: filter === f ? 'rgba(16,185,129,0.15)' : 'rgba(255,255,255,0.04)',
                        color: filter === f ? '#10b981' : '#64748b',
                        border: `1px solid ${filter === f ? 'rgba(16,185,129,0.3)' : 'rgba(255,255,255,0.08)'}`,
                    }}>
                        {f.charAt(0).toUpperCase() + f.slice(1)} {f === 'active' ? `(${counts.active})` : ''}
                    </button>
                ))}
            </div>

            {/* Alert Cards */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {loading ? (
                    <div style={{ display: 'flex', justifyContent: 'center', padding: '60px' }}><div className="spinner" /></div>
                ) : filtered.length === 0 ? (
                    <div className="glass-card" style={{ padding: '48px', textAlign: 'center' }}>
                        <Shield size={40} color="#10b981" style={{ margin: '0 auto 16px' }} />
                        <div style={{ fontSize: '16px', fontWeight: 600, color: '#10b981', marginBottom: '8px' }}>All Clear!</div>
                        <div style={{ color: '#64748b', fontSize: '14px' }}>No {filter === 'active' ? 'active alerts' : 'alerts'} found. Run detection to check for anomalies.</div>
                    </div>
                ) : (
                    filtered.map(alert => (
                        <div key={alert._id} className="glass-card" style={{
                            padding: '20px',
                            borderLeft: `4px solid ${alert.severity === 'critical' ? '#ef4444' : alert.severity === 'high' ? '#f97316' : alert.severity === 'medium' ? '#eab308' : '#22c55e'}`,
                            opacity: alert.resolved ? 0.65 : 1
                        }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
                                    <div style={{ marginTop: '2px' }}>
                                        {alert.type === 'electricity' ? <Zap size={20} color="#fbbf24" /> : <Droplets size={20} color="#60a5fa" />}
                                    </div>
                                    <div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
                                            <span style={{ fontWeight: 700, fontSize: '15px' }}>{alert.building}</span>
                                            <span className={`badge badge-${alert.resolved ? 'resolved' : alert.severity}`}>
                                                {alert.resolved ? 'Resolved' : alert.severity.toUpperCase()}
                                            </span>
                                            <span style={{ fontSize: '12px', color: '#64748b', textTransform: 'capitalize' }}>
                                                {alert.type}
                                            </span>
                                        </div>
                                        <p style={{ color: '#94a3b8', fontSize: '14px', marginBottom: '8px' }}>{alert.message}</p>
                                        <div style={{ fontSize: '12px', color: '#475569' }}>
                                            🕐 {new Date(alert.timestamp).toLocaleString()}
                                            {alert.percentageIncrease && (
                                                <span style={{ marginLeft: '12px', color: alert.percentageIncrease > 50 ? '#f87171' : '#fbbf24' }}>
                                                    ↑ {alert.percentageIncrease}% above average
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                                {!alert.resolved && (
                                    <button onClick={() => handleResolve(alert._id)} style={{
                                        display: 'flex', alignItems: 'center', gap: '6px',
                                        background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.25)',
                                        color: '#10b981', padding: '7px 14px', borderRadius: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: 600
                                    }}>
                                        <CheckCircle size={14} /> Resolve
                                    </button>
                                )}
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
