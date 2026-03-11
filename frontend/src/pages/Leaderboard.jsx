import React, { useEffect, useState } from 'react';
import { getSummary } from '../services/api';
import { Trophy, Medal, Target, TrendingUp, Award, Star } from 'lucide-react';

export default function Leaderboard() {
    const [stats, setStats] = useState({});
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const load = async () => {
            try {
                const res = await getSummary();
                setStats(res.data?.buildingStats || {});
            } catch (err) {
                console.error("Failed to load leaderboard data", err);
            }
            setLoading(false);
        };
        load();
    }, []);

    const buildingRanks = Object.entries(stats).map(([name, data]) => {
        const avgElectricity = data.electricity / Math.max(data.count, 1);
        const score = Math.max(0, Math.min(100, 100 - avgElectricity / 10)).toFixed(0);
        return { name, score: parseInt(score), ...data };
    }).sort((a, b) => b.score - a.score);

    if (loading) return (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh' }}>
            <div className="spinner"></div>
        </div>
    );

    return (
        <div className="fade-in">
            <div style={{ marginBottom: '32px' }}>
                <h1 style={{ fontSize: '28px', fontWeight: 800, marginBottom: '8px' }}>Sustainability Leaderboard</h1>
                <p style={{ color: '#64748b' }}>Ranking of campus buildings based on resource efficiency and eco-scores.</p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px', marginBottom: '32px' }}>
                {buildingRanks.slice(0, 3).map((b, i) => (
                    <div key={b.name} className="glass-card" style={{ 
                        padding: '24px', textAlign: 'center', position: 'relative',
                        borderBottom: `4px solid ${i === 0 ? '#fbbf24' : i === 1 ? '#94a3b8' : '#cd7f32'}`
                    }}>
                        <div style={{ position: 'absolute', top: '12px', right: '12px' }}>
                            {i === 0 ? <Trophy color="#fbbf24" size={24} /> : i === 1 ? <Medal color="#94a3b8" size={24} /> : <Target color="#cd7f32" size={24} />}
                        </div>
                        <div style={{ fontSize: '14px', fontWeight: 700, color: '#94a3b8', marginBottom: '8px' }}>RANK #{i + 1}</div>
                        <div style={{ fontSize: '20px', fontWeight: 800, marginBottom: '4px' }}>{b.name}</div>
                        <div style={{ fontSize: '32px', fontWeight: 900, color: '#10b981' }}>{b.score}</div>
                        <div style={{ fontSize: '12px', color: '#64748b', fontWeight: 600 }}>ECO SCORE</div>
                    </div>
                ))}
            </div>

            <div className="glass-card" style={{ padding: '0' }}>
                <table className="eco-table">
                    <thead>
                        <tr>
                            <th style={{ paddingLeft: '24px' }}>Rank</th>
                            <th>Building</th>
                            <th>Eco Score</th>
                            <th>Electricity (kWh)</th>
                            <th>Water (L)</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {buildingRanks.map((b, i) => (
                            <tr key={b.name}>
                                <td style={{ paddingLeft: '24px', fontWeight: 700, color: i < 3 ? '#10b981' : '#64748b' }}>
                                    #{i + 1}
                                </td>
                                <td style={{ fontWeight: 600 }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        {b.name}
                                        {i === 0 && <Star size={14} fill="#fbbf24" color="#fbbf24" />}
                                    </div>
                                </td>
                                <td>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <div style={{ width: '100px', height: '8px', background: '#f1f5f9', borderRadius: '4px', overflow: 'hidden' }}>
                                            <div style={{ width: `${b.score}%`, height: '100%', background: b.score > 70 ? '#10b981' : b.score > 40 ? '#f59e0b' : '#ef4444' }} />
                                        </div>
                                        <span style={{ fontWeight: 700 }}>{b.score}</span>
                                    </div>
                                </td>
                                <td>{b.electricity.toLocaleString()}</td>
                                <td>{b.water.toLocaleString()}</td>
                                <td>
                                    <span style={{ 
                                        padding: '4px 10px', borderRadius: '100px', fontSize: '11px', fontWeight: 700,
                                        background: b.score > 70 ? 'rgba(16,185,129,0.1)' : 'rgba(245,158,11,0.1)',
                                        color: b.score > 70 ? '#10b981' : '#f59e0b'
                                    }}>
                                        {b.score > 70 ? 'OPTIMIZED' : 'NEEDS ATTENTION'}
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
