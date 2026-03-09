import React, { useState, useEffect } from 'react';
import { Search, Filter, Bell, Plus, Building2, Beaker, Home, BookOpen, Edit2, Trash2, ShieldAlert, Cpu, X } from 'lucide-react';
import { getAllBuildings, createBuilding, deleteBuilding } from '../services/api';
import toast from 'react-hot-toast';

const BUILDING_TYPES = ['ACADEMIC', 'LAB', 'RESIDENTIAL', 'ADMINISTRATIVE', 'UTILITY'];
const TYPE_ICONS = {
    ACADEMIC: BookOpen,
    LAB: Beaker,
    RESIDENTIAL: Home,
    ADMINISTRATIVE: Building2,
    UTILITY: Building2
};

export default function BuildingManagement() {
    const [search, setSearch] = useState('');
    const [buildings, setBuildings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        buildingId: '',
        type: 'ACADEMIC',
        constructionYear: new Date().getFullYear(),
        totalArea: '',
        location: '',
        manager: '',
        contactEmail: '',
        contactPhone: '',
        description: ''
    });
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        loadBuildings();
    }, []);

    const loadBuildings = async () => {
        try {
            setLoading(true);
            const res = await getAllBuildings();
            setBuildings(res.data);
        } catch (err) {
            toast.error('Failed to load buildings');
        } finally {
            setLoading(false);
        }
    };

    const handleAddBuilding = async () => {
        try {
            if (!formData.name || !formData.buildingId || !formData.totalArea) {
                toast.error('Please fill in all required fields');
                return;
            }

            setSubmitting(true);
            await createBuilding({
                ...formData,
                totalArea: parseInt(formData.totalArea),
                constructionYear: parseInt(formData.constructionYear)
            });
            toast.success('Building created successfully!');
            setShowModal(false);
            setFormData({
                name: '',
                buildingId: '',
                type: 'ACADEMIC',
                constructionYear: new Date().getFullYear(),
                totalArea: '',
                location: '',
                manager: '',
                contactEmail: '',
                contactPhone: '',
                description: ''
            });
            loadBuildings();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to create building');
        } finally {
            setSubmitting(false);
        }
    };

    const handleDeleteBuilding = async (id) => {
        if (window.confirm('Are you sure you want to delete this building?')) {
            try {
                await deleteBuilding(id);
                toast.success('Building deleted successfully');
                loadBuildings();
            } catch (err) {
                toast.error('Failed to delete building');
            }
        }
    };

    const getScoreColor = (score) => {
        if (score >= 80) return { bg: 'rgba(16,185,129,0.1)', color: '#10b981' };
        if (score >= 60) return { bg: 'rgba(245,158,11,0.1)', color: '#f59e0b' };
        return { bg: 'rgba(239,68,68,0.1)', color: '#ef4444' };
    };

    const getTypeStyle = (type) => {
        if (type === 'ACADEMIC') return { bg: '#eff6ff', color: '#3b82f6' };
        if (type === 'LAB') return { bg: '#faf5ff', color: '#a855f7' };
        if (type === 'RESIDENTIAL') return { bg: '#fff7ed', color: '#f97316' };
        if (type === 'ADMINISTRATIVE') return { bg: '#f0fdf4', color: '#16a34a' };
        return { bg: '#f1f5f9', color: '#64748b' };
    };

    const getStatusIconColor = (status) => {
        if (status === 'Active') return '#10b981';
        if (status === 'Inactive') return '#cbd5e1';
        return '#f59e0b';
    };

    const filteredBuildings = buildings.filter(b =>
        b.name.toLowerCase().includes(search.toLowerCase()) ||
        b.buildingId.toLowerCase().includes(search.toLowerCase())
    );

    if (loading) {
        return (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh' }}>
                <div className="spinner" />
            </div>
        );
    }

    return (
        <div className="fade-in">
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <h1 style={{ fontSize: '24px', fontWeight: 800, margin: 0 }}>Building Management</h1>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <button style={{ background: 'transparent', border: 'none', cursor: 'pointer', position: 'relative' }}>
                        <Bell size={20} color="#64748b" />
                        <span style={{ position: 'absolute', top: 0, right: 0, width: '6px', height: '6px', background: '#ef4444', borderRadius: '50%' }} />
                    </button>
                    <button
                        onClick={() => setShowModal(true)}
                        className="btn-primary"
                        style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 16px', borderRadius: '8px', background: '#115e59', cursor: 'pointer', border: 'none', color: 'white', fontWeight: 600 }}
                    >
                        <Plus size={16} /> Add New Building
                    </button>
                </div>
            </div>

            {/* List / Table Section */}
            <div className="glass-card" style={{ padding: '24px', marginBottom: '24px' }}>
                {/* Toolbar */}
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
                    <div style={{ position: 'relative' }}>
                        <Search size={16} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                        <input
                            placeholder="Search by building name or ID..."
                            style={{ padding: '10px 16px 10px 40px', borderRadius: '8px', border: '1px solid #e2e8f0', background: '#f8fafc', width: '300px', outline: 'none', fontSize: '13px' }}
                            value={search} onChange={e => setSearch(e.target.value)}
                        />
                    </div>
                    <div style={{ display: 'flex', gap: '12px' }}>
                        <button style={{ padding: '8px 16px', borderRadius: '8px', border: '1px solid #e2e8f0', background: '#f8fafc', color: '#64748b', fontSize: '13px', fontWeight: 500, cursor: 'pointer' }}>Building Type</button>
                        <button style={{ padding: '8px 16px', borderRadius: '8px', border: '1px solid #e2e8f0', background: '#f8fafc', color: '#64748b', fontSize: '13px', fontWeight: 500, cursor: 'pointer' }}>Sensor Status</button>
                        <button style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #e2e8f0', background: '#e2e8f0', color: '#000000', cursor: 'pointer' }}>
                            <Filter size={16} />
                        </button>
                    </div>
                </div>

                {/* Table */}
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead>
                        <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                            <th style={{ padding: '16px 8px', color: '#94a3b8', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase' }}>Building Name</th>
                            <th style={{ padding: '16px 8px', color: '#94a3b8', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase' }}>Type</th>
                            <th style={{ padding: '16px 8px', color: '#94a3b8', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase' }}>Construction</th>
                            <th style={{ padding: '16px 8px', color: '#94a3b8', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase' }}>Sustainability Score</th>
                            <th style={{ padding: '16px 8px', color: '#94a3b8', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase' }}>Total Area</th>
                            <th style={{ padding: '16px 8px', color: '#94a3b8', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase' }}>Sensor Status</th>
                            <th style={{ padding: '16px 8px', color: '#94a3b8', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase' }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredBuildings.map((b) => {
                            const scoreColors = getScoreColor(b.sustainabilityScore || 50);
                            const typeStyle = getTypeStyle(b.type);
                            const statusColor = getStatusIconColor(b.sensorStatus);
                            const Icon = TYPE_ICONS[b.type] || Building2;

                            return (
                                <tr key={b._id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                    <td style={{ padding: '16px 8px' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                            <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                <Icon size={20} color="#64748b" />
                                            </div>
                                            <div>
                                                <div style={{ fontWeight: 700, fontSize: '14px', color: '#0f172a' }}>{b.name}</div>
                                                <div style={{ fontSize: '12px', color: '#94a3b8' }}>ID: {b.buildingId}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td style={{ padding: '16px 8px' }}>
                                        <span style={{ background: typeStyle.bg, color: typeStyle.color, padding: '4px 8px', borderRadius: '6px', fontSize: '11px', fontWeight: 700 }}>{b.type}</span>
                                    </td>
                                    <td style={{ padding: '16px 8px', color: '#64748b', fontSize: '13px' }}>{b.constructionYear}</td>
                                    <td style={{ padding: '16px 8px' }}>
                                        <span style={{ background: '#f8fafc', color: scoreColors.color, padding: '6px 12px', borderRadius: '20px', fontSize: '13px', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '6px', border: `1px solid ${scoreColors.bg}` }}>
                                            <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: scoreColors.color }} />
                                            {(b.sustainabilityScore || 50)}/100
                                        </span>
                                    </td>
                                    <td style={{ padding: '16px 8px', color: '#64748b', fontSize: '13px' }}>
                                        <div style={{ color: '#0f172a', fontWeight: 500 }}>{(b.totalArea || 0).toLocaleString()}</div>
                                        <div style={{ fontSize: '11px' }}>sq ft</div>
                                    </td>
                                    <td style={{ padding: '16px 8px', color: '#475569', fontSize: '13px' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                            <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: statusColor }} />
                                            {b.sensorStatus}
                                        </div>
                                    </td>
                                    <td style={{ padding: '16px 8px' }}>
                                        <div style={{ display: 'flex', gap: '12px' }}>
                                            <button style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#94a3b8' }}><Edit2 size={16} /></button>
                                            <button onClick={() => handleDeleteBuilding(b._id)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#94a3b8' }}><Trash2 size={16} /></button>
                                        </div>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '20px', fontSize: '13px', color: '#94a3b8' }}>
                    <div>Showing {filteredBuildings.length} of {buildings.length} buildings</div>
                    <div style={{ display: 'flex', gap: '8px' }}>
                        <button style={{ background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer' }}>Previous</button>
                        <button style={{ background: '#115e59', border: 'none', color: 'white', width: '28px', height: '28px', borderRadius: '6px', fontWeight: 700, cursor: 'pointer' }}>1</button>
                        <button style={{ background: '#f8fafc', border: '1px solid #e2e8f0', color: '#475569', width: '28px', height: '28px', borderRadius: '6px', cursor: 'pointer' }}>2</button>
                        <button style={{ background: 'transparent', border: 'none', color: '#0f172a', fontWeight: 600, cursor: 'pointer' }}>Next</button>
                    </div>
                </div>
            </div>

            {/* Bottom Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '24px' }}>
                <div className="glass-card" style={{ padding: '24px', display: 'flex', flexDirection: 'column' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                        <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'rgba(16,185,129,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <ShieldAlert size={20} color="#10b981" />
                        </div>
                        <span style={{ fontSize: '11px', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase' }}>Efficiency Rank</span>
                    </div>
                    <h3 style={{ fontSize: '18px', fontWeight: 800, margin: '0 0 8px 0' }}>Top Performer</h3>
                    <p style={{ color: '#64748b', fontSize: '14px', margin: '0 0 20px 0', lineHeight: 1.5 }}>
                        {buildings.length > 0 ? `${buildings.sort((a, b) => b.sustainabilityScore - a.sustainabilityScore)[0].name} leads in energy efficiency.` : 'Loading data...'}
                    </p>
                    <div style={{ marginTop: 'auto', display: 'flex', alignItems: 'baseline', gap: '6px' }}>
                        <span style={{ fontSize: '32px', fontWeight: 900 }}>{buildings.length > 0 ? buildings.sort((a, b) => b.sustainabilityScore - a.sustainabilityScore)[0].sustainabilityScore : '0'}</span>
                        <span style={{ color: '#94a3b8', fontSize: '13px' }}>Score</span>
                    </div>
                </div>

                <div className="glass-card" style={{ padding: '24px', display: 'flex', flexDirection: 'column' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                        <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'rgba(245,158,11,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Cpu size={20} color="#f59e0b" />
                        </div>
                        <span style={{ fontSize: '11px', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase' }}>System Health</span>
                    </div>
                    <h3 style={{ fontSize: '18px', fontWeight: 800, margin: '0 0 8px 0' }}>Sensor Alerts</h3>
                    <p style={{ color: '#64748b', fontSize: '14px', margin: '0 0 20px 0', lineHeight: 1.5 }}>
                        {buildings.filter(b => b.sensorStatus !== 'Active').length > 0
                            ? `${buildings.filter(b => b.sensorStatus !== 'Active').length} buildings require maintenance review.`
                            : 'All building sensors operating normally.'}
                    </p>
                    <div style={{ marginTop: 'auto' }}>
                        <button style={{ background: 'transparent', border: 'none', color: '#0f172a', fontWeight: 700, fontSize: '13px', padding: 0, textTransform: 'uppercase', letterSpacing: '0.05em', cursor: 'pointer' }}>Run Diagnostic</button>
                    </div>
                </div>

                <div className="glass-card" style={{ padding: '24px', background: '#115e59', color: 'white' }}>
                    <h3 style={{ fontSize: '18px', fontWeight: 800, margin: '0 0 12px 0' }}>Sustainable Campus Goal</h3>
                    <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: '14px', margin: '0 0 24px 0', lineHeight: 1.5 }}>
                        You are at 82% of your 2024 carbon reduction target. 3 buildings require immediate optimization.
                    </p>
                    <div style={{ background: 'rgba(255,255,255,0.2)', height: '8px', borderRadius: '4px', overflow: 'hidden', marginBottom: '8px' }}>
                        <div style={{ width: '82%', height: '100%', background: 'white', borderRadius: '4px' }} />
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', fontWeight: 700, color: 'rgba(255,255,255,0.9)' }}>
                        <span>82% COMPLETE</span>
                        <span>TARGET: 100%</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
