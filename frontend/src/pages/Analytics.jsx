import React, { useEffect, useState } from 'react';
import { getBuildings, getTrends } from '../services/api';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import {
    Chart as ChartJS, CategoryScale, LinearScale, BarElement,
    ArcElement, PointElement, LineElement, Title, Tooltip, Legend, Filler
} from 'chart.js';
import { BarChart2, Leaf, Zap, Droplets, Download } from 'lucide-react';
import { exportToCSV } from '../services/exportUtils';

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, PointElement, LineElement, Title, Tooltip, Legend, Filler);

const chartOpts = {
    responsive: true, maintainAspectRatio: false,
    plugins: { legend: { labels: { color: '#94a3b8', font: { size: 11 } } } },
    scales: {
        x: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#64748b', font: { size: 11 } } },
        y: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#64748b', font: { size: 11 } } }
    }
};

const COLORS = ['#10b981', '#0ea5e9', '#f59e0b', '#a78bfa', '#f43f5e'];

export default function Analytics() {
    const [buildings, setBuildings] = useState([]);
    const [trends, setTrends] = useState([]);
    const [period, setPeriod] = useState('weekly');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const load = async () => {
            try {
                const [b, t] = await Promise.all([getBuildings(), getTrends({ period })]);
                setBuildings(b.data); setTrends(t.data);
            } catch { } setLoading(false);
        };
        load();
    }, [period]);

    if (loading) return <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh' }}><div className="spinner" /></div>;

    const barDataElec = {
        labels: buildings.map(b => b.building),
        datasets: [{
            label: 'Total Electricity (kWh)',
            data: buildings.map(b => b.totalElectricity),
            backgroundColor: COLORS.map(c => c + '99'),
            borderColor: COLORS,
            borderWidth: 2, borderRadius: 6
        }]
    };

    const barDataWater = {
        labels: buildings.map(b => b.building),
        datasets: [{
            label: 'Total Water (L)',
            data: buildings.map(b => b.totalWater),
            backgroundColor: ['#60a5fa99', '#34d39999', '#fbbf2499', '#818cf899', '#fb923c99'],
            borderColor: ['#60a5fa', '#34d399', '#fbbf24', '#818cf8', '#fb923c'],
            borderWidth: 2, borderRadius: 6
        }]
    };

    const doughnutData = {
        labels: buildings.map(b => b.building),
        datasets: [{
            data: buildings.map(b => b.totalElectricity),
            backgroundColor: COLORS.map(c => c + 'bb'),
            borderColor: COLORS, borderWidth: 2
        }]
    };

    const lineData = {
        labels: trends.slice(-20).map(t => t.date),
        datasets: [
            {
                label: 'Electricity (kWh)', data: trends.slice(-20).map(t => t.electricity),
                borderColor: '#10b981', backgroundColor: 'rgba(16,185,129,0.07)',
                fill: true, tension: 0.4, pointRadius: 3, pointBackgroundColor: '#10b981'
            },
            {
                label: 'Water /10 (L)', data: trends.slice(-20).map(t => t.water / 10),
                borderColor: '#0ea5e9', backgroundColor: 'rgba(14,165,233,0.07)',
                fill: true, tension: 0.4, pointRadius: 3, pointBackgroundColor: '#0ea5e9'
            }
        ]
    };

    return (
        <div className="fade-in">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '28px' }}>
                <div>
                    <h1 style={{ fontSize: '26px', fontWeight: 800, marginBottom: '4px' }}>Analytics</h1>
                    <p style={{ color: '#64748b', fontSize: '14px' }}>Interactive charts & building comparison</p>
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                    <button className="btn-secondary" onClick={() => exportToCSV(trends, 'consumption-trends.csv')}>
                        <Download size={14} /> Export CSV
                    </button>
                    <div style={{ display: 'flex', gap: '6px' }}>
                        {['daily', 'weekly', 'monthly'].map(p => (
                            <button key={p} onClick={() => setPeriod(p)} style={{
                                padding: '7px 14px', borderRadius: '8px', fontSize: '12px', fontWeight: 600, cursor: 'pointer',
                                background: period === p ? 'rgba(16,185,129,0.15)' : 'rgba(255,255,255,0.04)',
                                color: period === p ? '#10b981' : '#64748b', border: `1px solid ${period === p ? 'rgba(16,185,129,0.3)' : 'rgba(255,255,255,0.08)'}`,
                            }}>{p.charAt(0).toUpperCase() + p.slice(1)}</button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Row 1: Trend + Doughnut */}
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '16px', marginBottom: '16px' }}>
                <div className="glass-card" style={{ padding: '24px' }}>
                    <h3 style={{ fontWeight: 700, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <BarChart2 size={16} color="#10b981" /> Consumption Trends
                    </h3>
                    <div style={{ height: '220px' }}><Line data={lineData} options={chartOpts} /></div>
                </div>
                <div className="glass-card" style={{ padding: '24px' }}>
                    <h3 style={{ fontWeight: 700, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Zap size={16} color="#f59e0b" /> Electricity Share
                    </h3>
                    <div style={{ height: '220px' }}>
                        <Doughnut data={doughnutData} options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { color: '#94a3b8', font: { size: 10 }, padding: 10 } } } }} />
                    </div>
                </div>
            </div>

            {/* Row 2: Electricity + Water Bars */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                <div className="glass-card" style={{ padding: '24px' }}>
                    <h3 style={{ fontWeight: 700, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Zap size={16} color="#fbbf24" /> Electricity by Building
                    </h3>
                    <div style={{ height: '200px' }}><Bar data={barDataElec} options={chartOpts} /></div>
                </div>
                <div className="glass-card" style={{ padding: '24px' }}>
                    <h3 style={{ fontWeight: 700, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Droplets size={16} color="#60a5fa" /> Water Usage by Building
                    </h3>
                    <div style={{ height: '200px' }}><Bar data={barDataWater} options={chartOpts} /></div>
                </div>
            </div>

            {/* Building comparison table */}
            <div className="glass-card" style={{ padding: '24px' }}>
                <h3 style={{ fontWeight: 700, fontSize: '16px', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Leaf size={16} color="#10b981" /> Detailed Building Metrics
                </h3>
                <table className="eco-table">
                    <thead>
                        <tr><th>Building</th><th>Total Elec. (kWh)</th><th>Avg/day (kWh)</th><th>Total Water (L)</th><th>Carbon (kg CO₂)</th><th>Eco Score</th></tr>
                    </thead>
                    <tbody>
                        {buildings.map((b, i) => {
                            const sc = b.sustainabilityScore;
                            const col = sc >= 70 ? '#34d399' : sc >= 50 ? '#fbbf24' : '#f87171';
                            return (
                                <tr key={b.building}>
                                    <td style={{ fontWeight: 600 }}>
                                        <span style={{ display: 'inline-block', width: '10px', height: '10px', borderRadius: '50%', background: COLORS[i], marginRight: '8px' }} />
                                        {b.building}
                                    </td>
                                    <td>{b.totalElectricity.toLocaleString()}</td>
                                    <td>{b.avgElectricity}</td>
                                    <td>{b.totalWater.toLocaleString()}</td>
                                    <td>{b.carbonFootprint.toLocaleString()}</td>
                                    <td>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            <div style={{ flex: 1, height: '6px', background: 'rgba(255,255,255,0.06)', borderRadius: '3px' }}>
                                                <div style={{ width: `${sc}%`, height: '100%', background: col, borderRadius: '3px' }} />
                                            </div>
                                            <span style={{ color: col, fontWeight: 700, fontSize: '13px', minWidth: '36px' }}>{sc}</span>
                                        </div>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
