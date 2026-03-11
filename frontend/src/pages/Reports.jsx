import React, { useState, useEffect } from 'react';
import { getSummary, getBuildings, getRecommendations } from '../services/api';
import { Bar, Radar } from 'react-chartjs-2';
import {
    Chart as ChartJS, CategoryScale, LinearScale, BarElement,
    RadialLinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler
} from 'chart.js';
import { FileText, Download, Leaf, Zap, Droplets, TrendingUp, Award } from 'lucide-react';
import toast from 'react-hot-toast';

ChartJS.register(CategoryScale, LinearScale, BarElement, RadialLinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

const COLORS = ['#10b981', '#0ea5e9', '#f59e0b', '#a78bfa', '#f43f5e'];

export default function Reports() {
    const [summary, setSummary] = useState(null);
    const [buildings, setBuildings] = useState([]);
    const [recs, setRecs] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const load = async () => {
            setLoading(true);
            try {
                // Fetch independently so one failure doesn't block all
                const fetchSummary = getSummary().catch(err => ({ data: null }));
                const fetchBuildings = getBuildings().catch(err => ({ data: [] }));
                const fetchRecs = getRecommendations().catch(err => ({ data: [] }));

                const [s, b, r] = await Promise.all([fetchSummary, fetchBuildings, fetchRecs]);

                if (s.data) setSummary(s.data);
                if (b.data) setBuildings(b.data);
                if (r.data) setRecs(r.data);
            } catch (err) {
                console.error('Failed to load report data:', err);
                toast.error('Partial data load failure');
            } finally {
                setLoading(false);
            }
        };
        load();
    }, []);

    const handleExport = () => {
        const rows = [
            ['Building', 'Total Electricity (kWh)', 'Total Water (L)', 'Carbon (kg CO2)', 'Eco Score'],
            ...buildings.map(b => [b.building, b.totalElectricity, b.totalWater, b.carbonFootprint, b.sustainabilityScore])
        ];
        const csv = rows.map(r => r.join(',')).join('\n');
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a'); a.href = url; a.download = 'ecodecision_report.csv';
        a.click(); URL.revokeObjectURL(url);
        toast.success('Report exported as CSV');
    };

    if (loading) return <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh' }}><div className="spinner" /></div>;

    const barData = {
        labels: buildings.map(b => b.building),
        datasets: [
            { label: 'Electricity (kWh÷100)', data: buildings.map(b => b.totalElectricity / 100), backgroundColor: 'rgba(245,158,11,0.7)', borderColor: '#f59e0b', borderWidth: 2, borderRadius: 6 },
            { label: 'Carbon (kg÷10)', data: buildings.map(b => b.carbonFootprint / 10), backgroundColor: 'rgba(16,185,129,0.7)', borderColor: '#10b981', borderWidth: 2, borderRadius: 6 },
        ]
    };

    const radarData = {
        labels: buildings.map(b => b.building.split(' ')[0]),
        datasets: [{
            label: 'Sustainability Score',
            data: buildings.map(b => b.sustainabilityScore),
            borderColor: '#10b981', backgroundColor: 'rgba(16,185,129,0.12)',
            pointBackgroundColor: '#10b981', borderWidth: 2, pointRadius: 5
        }]
    };

    const scoreVal = parseFloat(summary?.sustainabilityScore || 0);

    return (
        <div className="fade-in">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '28px' }}>
                <div>
                    <h1 style={{ fontSize: '26px', fontWeight: 800, marginBottom: '4px' }}>Sustainability Report</h1>
                    <p style={{ color: '#64748b', fontSize: '14px' }}>Comprehensive overview & AI recommendations</p>
                </div>
                <button className="btn-primary" onClick={handleExport}>
                    <Download size={15} /> Export CSV
                </button>
            </div>

            {/* Summary Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '12px', marginBottom: '20px' }}>
                {[
                    { icon: Zap, color: '#fbbf24', label: 'Total Electricity', value: `${Number(summary?.totalElectricity || 0).toLocaleString()} kWh` },
                    { icon: Droplets, color: '#60a5fa', label: 'Total Water', value: `${Number(summary?.totalWater || 0).toLocaleString()} L` },
                    { icon: Leaf, color: '#34d399', label: 'Carbon Footprint', value: `${Number(summary?.carbonFootprint || 0).toLocaleString()} kg CO₂` },
                    { icon: Award, color: '#a78bfa', label: 'Campus Score', value: `${scoreVal}/100` },
                ].map(c => (
                    <div key={c.label} className="kpi-card">
                        <c.icon size={22} color={c.color} style={{ marginBottom: '10px' }} />
                        <div style={{ fontSize: '18px', fontWeight: 800, color: c.color, marginBottom: '4px' }}>{c.value}</div>
                        <div style={{ fontSize: '12px', color: '#64748b' }}>{c.label}</div>
                    </div>
                ))}
            </div>

            {/* Charts */}
            <div style={{ display: 'grid', gridTemplateColumns: '3fr 2fr', gap: '16px', marginBottom: '16px' }}>
                <div className="glass-card" style={{ padding: '24px' }}>
                    <h3 style={{ fontWeight: 700, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <FileText size={16} color="#10b981" /> Consumption vs Carbon Impact
                    </h3>
                    <div style={{ height: '220px' }}><Bar data={barData} options={{
                        responsive: true, maintainAspectRatio: false,
                        plugins: { legend: { labels: { color: '#94a3b8' } } },
                        scales: {
                            x: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#64748b', font: { size: 11 } } },
                            y: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#64748b', font: { size: 11 } } }
                        }
                    }} /></div>
                </div>
                <div className="glass-card" style={{ padding: '24px' }}>
                    <h3 style={{ fontWeight: 700, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <TrendingUp size={16} color="#a78bfa" /> Eco Score Radar
                    </h3>
                    <div style={{ height: '220px' }}><Radar data={radarData} options={{
                        responsive: true, maintainAspectRatio: false,
                        plugins: { legend: { labels: { color: '#94a3b8', font: { size: 11 } } } },
                        scales: { r: { grid: { color: 'rgba(255,255,255,0.08)' }, ticks: { color: '#64748b', font: { size: 10 } }, angleLines: { color: 'rgba(255,255,255,0.06)' }, pointLabels: { color: '#94a3b8', font: { size: 11 } } } }
                    }} /></div>
                </div>
            </div>

            {/* ML-Driven Recommendations */}
            <div className="glass-card" style={{ padding: '24px' }}>
                <h3 style={{ fontWeight: 700, fontSize: '16px', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Award size={16} color="#10b981" /> ML-Powered Sustainability Recommendations
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    {recs.map((r, i) => {
                        const sc = r.sustainabilityScore;
                        const col = sc >= 70 ? '#34d399' : sc >= 50 ? '#fbbf24' : '#f87171';
                        const priorityBg = r.priority === 'high' ? 'rgba(239,68,68,0.05)' : r.priority === 'medium' ? 'rgba(234,179,8,0.05)' : 'rgba(16,185,129,0.05)';
                        return (
                            <div key={r.building} style={{
                                background: priorityBg, border: `1px solid rgba(255,255,255,0.06)`,
                                borderRadius: '12px', padding: '18px'
                            }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                        <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: `rgba(${i === 0 ? '239,68,68' : i === 1 ? '249,115,22' : i === 2 ? '234,179,8' : '16,185,129'},0.15)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, color: COLORS[i], fontSize: '14px' }}>{i + 1}</div>
                                        <div>
                                            <span style={{ fontWeight: 700, fontSize: '15px' }}>{r.building}</span>
                                            <div style={{ fontSize: '12px', color: '#64748b' }}>
                                                Avg: {r.avgElectricityKwh} kWh/day · {r.avgWaterLiters} L/day · {r.carbonFootprintKg} kg CO₂
                                                {r.cluster !== undefined && <span> · Cluster {r.cluster}</span>}
                                            </div>
                                        </div>
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                        {r.mlDriven && (
                                            <span style={{ padding: '4px 8px', borderRadius: '6px', background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.3)', fontSize: '10px', color: '#10b981', fontWeight: 600 }}>
                                                ML-DRIVEN
                                            </span>
                                        )}
                                        <span className={`badge badge-${r.priority === 'high' ? 'critical' : r.priority === 'medium' ? 'medium' : 'low'}`}>
                                            {r.priority.toUpperCase()} PRIORITY
                                        </span>
                                        <div style={{ width: '52px', height: '52px', borderRadius: '50%', background: `conic-gradient(${col} ${sc * 3.6}deg,rgba(255,255,255,0.05) 0)`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                            <div style={{ width: '38px', height: '38px', borderRadius: '50%', background: '#0f1724', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '13px', fontWeight: 800, color: col }}>{sc}</div>
                                        </div>
                                    </div>
                                </div>
                                <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                    {r.suggestions.map((s, j) => (
                                        <li key={j} style={{ display: 'flex', gap: '8px', fontSize: '13px', color: '#94a3b8', alignItems: 'flex-start' }}>
                                            <span style={{ color: '#10b981', flexShrink: 0 }}>→</span> {s}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
