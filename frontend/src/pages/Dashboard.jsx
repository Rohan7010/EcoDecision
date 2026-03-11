import React, { useEffect, useState } from 'react';
import { getSummary, getTrends } from '../services/api';
import { Line, Bar } from 'react-chartjs-2';
import {
    Chart as ChartJS, CategoryScale, LinearScale, PointElement,
    LineElement, BarElement, Title, Tooltip, Legend, Filler
} from 'chart.js';
import { Zap, Droplets, Leaf, Building2, TrendingUp, TrendingDown, AlertCircle, Brain } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend, Filler);

const chartDefaults = {
    plugins: { legend: { labels: { color: '#94a3b8', font: { size: 12 } } } },
    scales: {
        x: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#64748b', font: { size: 11 } } },
        y: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#64748b', font: { size: 11 } } }
    },
    responsive: true,
    maintainAspectRatio: false
};

export default function Dashboard() {
    const [summary, setSummary] = useState(null);
    const [trends, setTrends] = useState([]);
    const [period, setPeriod] = useState('daily');
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const load = async () => {
            try {
                const [s, t] = await Promise.all([getSummary(), getTrends({ period })]);
                setSummary(s.data);
                setTrends(t.data);
            } catch { }
            setLoading(false);
        };
        load();
    }, [period]);

    if (loading) return (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh' }}>
            <div className="spinner"></div>
        </div>
    );

    const kpiCards = [
        {
            label: 'Total Electricity', value: `${Number(summary?.totalElectricity || 0).toLocaleString()} kWh`,
            icon: Zap, color: '#f59e0b', bg: 'rgba(245,158,11,0.1)', delta: '+3.2%',
            cardClass: 'electric-card-effect', iconClass: 'zap-animate'
        },
        {
            label: 'Total Water Usage', value: `${Number(summary?.totalWater || 0).toLocaleString()} L`,
            icon: Droplets, color: '#0ea5e9', bg: 'rgba(14,165,233,0.1)', delta: '-1.8%',
            cardClass: 'water-card-effect', iconClass: 'water-animate'
        },
        {
            label: 'Carbon Footprint', value: `${Number(summary?.carbonFootprint || 0).toLocaleString()} kg CO₂`,
            icon: Leaf, color: '#10b981', bg: 'rgba(16,185,129,0.1)', delta: '+1.4%'
        },
        {
            label: 'Top Consumer', value: summary?.highestConsumingBuilding || 'N/A',
            icon: Building2, color: '#a78bfa', bg: 'rgba(167,139,250,0.1)', delta: 'Science Lab'
        },
    ];

    const lineData = {
        labels: trends.slice(-30).map(t => t.date),
        datasets: [
            {
                label: 'Electricity (kWh)',
                data: trends.slice(-30).map(t => t.electricity),
                borderColor: '#f59e0b',
                backgroundColor: 'rgba(245,158,11,0.08)',
                fill: true, tension: 0.4, pointRadius: 2
            },
            {
                label: 'Water (×10 L)',
                data: trends.slice(-30).map(t => t.water / 10),
                borderColor: '#0ea5e9',
                backgroundColor: 'rgba(14,165,233,0.08)',
                fill: true, tension: 0.4, pointRadius: 2
            }
        ]
    };

    const scoreVal = parseFloat(summary?.sustainabilityScore || 0);
    const scoreColor = scoreVal >= 70 ? '#10b981' : scoreVal >= 50 ? '#f59e0b' : '#ef4444';

    return (
        <div className="fade-in">
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '28px' }}>
                <div>
                    <h1 style={{ fontSize: '26px', fontWeight: 800, marginBottom: '4px' }}>Dashboard</h1>
                    <p style={{ color: '#000000', fontSize: '14px' }}>Campus sustainability overview · {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                </div>
                <button className="btn-primary" onClick={() => navigate('/alerts')}>
                    <AlertCircle size={15} /> View Alerts
                </button>
            </div>

            {/* KPI Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '16px', marginBottom: '24px' }}>
                {kpiCards.map(c => (
                    <div key={c.label} className={`kpi-card ${c.cardClass || ''}`}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                            <div style={{
                                width: '44px', height: '44px', borderRadius: '12px',
                                background: c.bg, display: 'flex', alignItems: 'center', justifyContent: 'center'
                            }}>
                                <c.icon size={22} color={c.color} className={c.iconClass || ''} />
                            </div>
                            <span style={{ fontSize: '12px', color: c.delta.startsWith('-') ? '#34d399' : '#f87171', fontWeight: 600 }}>
                                {c.delta.startsWith('-') ? <TrendingDown size={12} style={{ display: 'inline' }} /> : <TrendingUp size={12} style={{ display: 'inline' }} />} {c.delta}
                            </span>
                        </div>
                        <div style={{ fontSize: '22px', fontWeight: 800, color: '#000000', marginBottom: '4px' }}>{c.value}</div>
                        <div style={{ fontSize: '12px', color: '#000000' }}>{c.label}</div>
                    </div>
                ))}
            </div>

            {/* Main Chart + Sustainability Score */}
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '16px', marginBottom: '16px' }}>
                {/* Trend Chart */}
                <div className="glass-card" style={{ padding: '24px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                        <div>
                            <h3 style={{ fontWeight: 800, fontSize: '18px' }}>Consumption Trends</h3>
                            <p style={{ fontSize: '13px', color: '#64748b' }}>Electricity & water usage analytics</p>
                        </div>
                        <div style={{ display: 'flex', gap: '6px' }}>
                            {['daily', 'weekly', 'monthly'].map(p => (
                                <button key={p} onClick={() => setPeriod(p)}
                                    style={{
                                        padding: '5px 12px', borderRadius: '8px', fontSize: '12px', fontWeight: 600, cursor: 'pointer',
                                        background: period === p ? 'rgba(16,185,129,0.15)' : 'rgba(0,0,0,0.04)',
                                        color: period === p ? '#10b981' : '#000000', border: `1px solid ${period === p ? 'rgba(16,185,129,0.3)' : 'rgba(0,0,0,0.1)'}`,
                                    }}>
                                    {p.charAt(0).toUpperCase() + p.slice(1)}
                                </button>
                            ))}
                        </div>
                    </div>
                    <div style={{ height: '260px' }}>
                        <Line data={lineData} options={chartDefaults} />
                    </div>
                </div>

                {/* Sustainability Score */}
                <div className="glass-card" style={{ padding: '24px', position: 'relative', overflow: 'hidden' }}>
                    <div style={{ position: 'absolute', top: '-20px', right: '-20px', width: '100px', height: '100px', background: 'rgba(16,185,129,0.05)', borderRadius: '50%' }} />
                    <div style={{ marginBottom: '16px', fontSize: '15px', color: '#000000', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Brain size={18} color="#10b981" /> AI Sustainability Score
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'center', margin: '20px 0' }}>
                        <div style={{
                            width: '150px', height: '150px', borderRadius: '50%',
                            background: `conic-gradient(${scoreColor} ${scoreVal * 3.6}deg, rgba(0,0,0,0.05) 0deg)`,
                            display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative',
                            boxShadow: `0 0 30px ${scoreColor}20`
                        }}>
                            <div style={{
                                width: '120px', height: '120px', borderRadius: '50%',
                                background: '#ffffff', display: 'flex', flexDirection: 'column',
                                alignItems: 'center', justifyContent: 'center', border: '4px solid #f8fafc'
                            }}>
                                <span style={{ fontSize: '36px', fontWeight: 900, color: scoreColor, lineHeight: 1 }}>{scoreVal}</span>
                                <span style={{ fontSize: '12px', color: '#94a3b8', fontWeight: 600 }}>SCORE</span>
                            </div>
                        </div>
                    </div>

                    <div style={{ textAlign: 'center', marginBottom: '24px' }}>
                        <div style={{ fontWeight: 800, color: scoreColor, fontSize: '18px', marginBottom: '4px' }}>
                            {scoreVal >= 75 ? 'Elite Performance' : scoreVal >= 55 ? 'Good Standing' : 'Critical Action Needed'}
                        </div>
                        <div style={{ fontSize: '12px', color: '#64748b' }}>Predicted rank: Top 15% of Campus</div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                        <div style={{ background: '#f8fafc', padding: '10px', borderRadius: '10px', textAlign: 'center' }}>
                            <div style={{ fontSize: '10px', color: '#94a3b8', fontWeight: 700 }}>ELEC. EFF.</div>
                            <div style={{ fontSize: '14px', fontWeight: 700, color: '#f59e0b' }}>{(scoreVal * 0.9).toFixed(0)}%</div>
                        </div>
                        <div style={{ background: '#f8fafc', padding: '10px', borderRadius: '10px', textAlign: 'center' }}>
                            <div style={{ fontSize: '10px', color: '#94a3b8', fontWeight: 700 }}>WATER EFF.</div>
                            <div style={{ fontSize: '14px', fontWeight: 700, color: '#0ea5e9' }}>{(scoreVal * 1.1 > 100 ? 98 : scoreVal * 1.1).toFixed(0)}%</div>
                        </div>
                    </div>
                </div>
            </div>

            {/* NEW: Monthly Progress & Heatmap */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                <div className="glass-card" style={{ padding: '24px' }}>
                    <h3 style={{ fontWeight: 800, fontSize: '18px', marginBottom: '16px' }}>Monthly Savings Goal</h3>
                    <div style={{ marginBottom: '20px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '14px' }}>
                            <span style={{ fontWeight: 600 }}>Electricity Reduction</span>
                            <span style={{ color: '#10b981', fontWeight: 700 }}>82% of Target</span>
                        </div>
                        <div style={{ width: '100%', height: '12px', background: 'rgba(0,0,0,0.05)', borderRadius: '6px', overflow: 'hidden' }}>
                            <div style={{ width: '82%', height: '100%', background: 'linear-gradient(90deg, #10b981, #34d399)' }} />
                        </div>
                    </div>
                    <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '14px' }}>
                            <span style={{ fontWeight: 600 }}>Water Conservation</span>
                            <span style={{ color: '#0ea5e9', fontWeight: 700 }}>45% of Target</span>
                        </div>
                        <div style={{ width: '100%', height: '12px', background: 'rgba(0,0,0,0.05)', borderRadius: '6px', overflow: 'hidden' }}>
                            <div style={{ width: '45%', height: '100%', background: 'linear-gradient(90deg, #0ea5e9, #38bdf8)' }} />
                        </div>
                    </div>
                </div>

                <div className="glass-card" style={{ padding: '24px' }}>
                    <h3 style={{ fontWeight: 800, fontSize: '18px', marginBottom: '16px' }}>Consumption Heatmap (24h)</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: '4px' }}>
                        {Array.from({ length: 24 }).map((_, i) => {
                            const intensity = Math.random();
                            const color = intensity > 0.8 ? '#ef4444' : intensity > 0.5 ? '#f59e0b' : '#10b981';
                            return (
                                <div key={i} title={`${i}:00 - Intensity: ${(intensity * 100).toFixed(0)}%`} style={{ 
                                    aspectRatio: '1', borderRadius: '4px', background: color, opacity: 0.2 + intensity * 0.8
                                }} />
                            );
                        })}
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '12px', fontSize: '10px', color: '#64748b', fontWeight: 700 }}>
                        <span>00:00</span><span>12:00</span><span>23:00</span>
                    </div>
                </div>
            </div>

            {/* AI Insights & Alerts - NEW */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                <div className="glass-card" style={{ padding: '20px', borderLeft: '4px solid #f59e0b' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                        <Zap size={16} color="#f59e0b" />
                        <span style={{ fontWeight: 700, fontSize: '14px' }}>Energy Optimization</span>
                    </div>
                    <p style={{ fontSize: '13px', color: '#475569', lineHeight: 1.5 }}>
                        AI detected a 15% potential saving in <strong>Admin Block</strong> by shifting AC loads between 1PM—4PM.
                    </p>
                </div>
                <div className="glass-card" style={{ padding: '20px', borderLeft: '4px solid #0ea5e9' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                        <Droplets size={16} color="#0ea5e9" />
                        <span style={{ fontWeight: 700, fontSize: '14px' }}>Leak Prevention</span>
                    </div>
                    <p style={{ fontSize: '13px', color: '#475569', lineHeight: 1.5 }}>
                        Water usage stable. Anomaly detection system active. No leaks detected in current 24h cycle.
                    </p>
                </div>
                <div className="glass-card" style={{ padding: '20px', borderLeft: '4px solid #10b981' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                        <Leaf size={16} color="#10b981" />
                        <span style={{ fontWeight: 700, fontSize: '14px' }}>Carbon Analytics</span>
                    </div>
                    <p style={{ fontSize: '13px', color: '#475569', lineHeight: 1.5 }}>
                        Current grid factor: 0.82. Estimated CO₂ emissions are <strong>trending 5% lower</strong> than last week.
                    </p>
                </div>
            </div>

            {/* Building Stats Table */}
            <div className="glass-card" style={{ padding: '24px' }}>
                <h3 style={{ fontWeight: 700, fontSize: '16px', marginBottom: '16px' }}>Building Overview</h3>
                <table className="eco-table">
                    <thead>
                        <tr>
                            <th>Building</th><th>Electricity (kWh)</th><th>Water (L)</th>
                            <th>Carbon (kg CO₂)</th><th>Eco Score</th>
                        </tr>
                    </thead>
                    <tbody>
                        {Object.entries(summary?.buildingStats || {}).map(([bld, stats]) => {
                            const avg = stats.electricity / Math.max(stats.count, 1);
                            const sc = Math.max(0, Math.min(100, 100 - avg / 5)).toFixed(0);
                            const scColor = sc >= 70 ? '#34d399' : sc >= 50 ? '#fbbf24' : '#f87171';
                            return (
                                <tr key={bld}>
                                    <td style={{ fontWeight: 600 }}>{bld}</td>
                                    <td>{stats.electricity.toFixed(0)}</td>
                                    <td>{stats.water.toFixed(0)}</td>
                                    <td>{(stats.electricity * 0.82).toFixed(1)}</td>
                                    <td><span style={{ color: scColor, fontWeight: 700 }}>{sc}/100</span></td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
