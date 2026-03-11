import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronRight, Info, Save, X } from 'lucide-react';
import { createBuilding } from '../services/api';
import toast from 'react-hot-toast';

const BUILDING_TYPES = ['ACADEMIC', 'LAB', 'RESIDENTIAL', 'ADMINISTRATIVE', 'UTILITY'];

export default function AddBuilding() {
    const navigate = useNavigate();
    const [submitting, setSubmitting] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        buildingId: '',
        type: 'ACADEMIC',
        constructionYear: new Date().getFullYear(),
        totalArea: '',
        floors: '',
        occupancy: '',
        targetElectricityReduction: 15,
        targetWaterReduction: 10,
        location: '',
        manager: '',
        contactEmail: '',
        contactPhone: '',
        description: ''
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSliderChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: parseInt(value) }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.name || !formData.buildingId || !formData.totalArea) {
            toast.error('Please fill in all required fields');
            return;
        }

        try {
            setSubmitting(true);
            const buildingData = {
                ...formData,
                totalArea: parseInt(formData.totalArea),
                constructionYear: parseInt(formData.constructionYear),
                floors: parseInt(formData.floors) || 1,
                occupancy: parseInt(formData.occupancy) || 0
            };
            await createBuilding(buildingData);
            toast.success('Building created successfully!');
            navigate('/buildings');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to create building');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="fade-in" style={{ padding: '24px', maxWidth: '1200px', margin: '0 auto' }}>
            {/* Breadcrumbs */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#94a3b8', fontSize: '13px', marginBottom: '16px' }}>
                <span>Buildings</span>
                <ChevronRight size={14} />
                <span style={{ color: '#0f172a', fontWeight: 500 }}>Add New Building</span>
            </div>

            <h1 style={{ fontSize: '28px', fontWeight: 800, color: '#0f172a', margin: '0 0 8px 0' }}>Add New Building</h1>
            <p style={{ color: '#64748b', fontSize: '14px', marginBottom: '32px' }}>
                Configure your building profile and set initial sustainability targets to start tracking performance metrics.
            </p>

            <form onSubmit={handleSubmit}>
                <div className="glass-card" style={{ padding: '32px', marginBottom: '24px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '24px' }}>
                        <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: '#0f172a', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: 700 }}>1</div>
                        <h2 style={{ fontSize: '18px', fontWeight: 700, margin: 0 }}>Basic Information</h2>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
                        <div className="form-group">
                            <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#475569', marginBottom: '8px' }}>Building Name</label>
                            <input
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                placeholder="e.g. Science Hall West Wing"
                                required
                                style={{ width: '100%', padding: '12px 16px', borderRadius: '8px', border: '1px solid #e2e8f0', background: '#f8fafc', outline: 'none' }}
                            />
                        </div>
                        <div className="form-group">
                            <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#475569', marginBottom: '8px' }}>Building Type</label>
                            <select
                                name="type"
                                value={formData.type}
                                onChange={handleChange}
                                style={{ width: '100%', padding: '12px 16px', borderRadius: '8px', border: '1px solid #e2e8f0', background: '#f8fafc', outline: 'none' }}
                            >
                                {BUILDING_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                            </select>
                        </div>
                        <div className="form-group">
                            <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#475569', marginBottom: '8px' }}>Building ID (Unique)</label>
                            <input
                                name="buildingId"
                                value={formData.buildingId}
                                onChange={handleChange}
                                placeholder="e.g. SH-WW-01"
                                required
                                style={{ width: '100%', padding: '12px 16px', borderRadius: '8px', border: '1px solid #e2e8f0', background: '#f8fafc', outline: 'none' }}
                            />
                        </div>
                        <div className="form-group">
                            <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#475569', marginBottom: '8px' }}>Construction Year</label>
                            <input
                                name="constructionYear"
                                type="number"
                                value={formData.constructionYear}
                                onChange={handleChange}
                                placeholder="YYYY"
                                required
                                style={{ width: '100%', padding: '12px 16px', borderRadius: '8px', border: '1px solid #e2e8f0', background: '#f8fafc', outline: 'none' }}
                            />
                        </div>
                        <div className="form-group">
                            <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#475569', marginBottom: '8px' }}>Total Area (sq ft)</label>
                            <input
                                name="totalArea"
                                type="number"
                                value={formData.totalArea}
                                onChange={handleChange}
                                placeholder="e.g. 25000"
                                required
                                style={{ width: '100%', padding: '12px 16px', borderRadius: '8px', border: '1px solid #e2e8f0', background: '#f8fafc', outline: 'none' }}
                            />
                        </div>
                        <div className="form-group">
                            <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#475569', marginBottom: '8px' }}>Number of Floors</label>
                            <input
                                name="floors"
                                type="number"
                                value={formData.floors}
                                onChange={handleChange}
                                placeholder="e.g. 5"
                                style={{ width: '100%', padding: '12px 16px', borderRadius: '8px', border: '1px solid #e2e8f0', background: '#f8fafc', outline: 'none' }}
                            />
                        </div>
                        <div className="form-group">
                            <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#475569', marginBottom: '8px' }}>Occupancy Capacity</label>
                            <input
                                name="occupancy"
                                type="number"
                                value={formData.occupancy}
                                onChange={handleChange}
                                placeholder="e.g. 1200"
                                style={{ width: '100%', padding: '12px 16px', borderRadius: '8px', border: '1px solid #e2e8f0', background: '#f8fafc', outline: 'none' }}
                            />
                        </div>
                    </div>
                </div>

                <div className="glass-card" style={{ padding: '32px', marginBottom: '32px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '24px' }}>
                        <div style={{ color: '#115e59' }}>
                            <Save size={24} />
                        </div>
                        <h2 style={{ fontSize: '18px', fontWeight: 700, margin: 0 }}>Initial Sustainability Goals</h2>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '48px' }}>
                        <div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                                <label style={{ fontSize: '13px', fontWeight: 600, color: '#475569' }}>Target Electricity Reduction</label>
                                <span style={{ color: '#115e59', fontWeight: 700 }}>{formData.targetElectricityReduction}%</span>
                            </div>
                            <input
                                type="range"
                                name="targetElectricityReduction"
                                min="0"
                                max="100"
                                value={formData.targetElectricityReduction}
                                onChange={handleSliderChange}
                                style={{ width: '100%', accentColor: '#115e59' }}
                            />
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px', color: '#94a3b8', marginTop: '8px', textTransform: 'uppercase', fontWeight: 700 }}>
                                <span>Conservative</span>
                                <span>Aggressive</span>
                            </div>
                        </div>
                        <div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                                <label style={{ fontSize: '13px', fontWeight: 600, color: '#475569' }}>Target Water Reduction</label>
                                <span style={{ color: '#115e59', fontWeight: 700 }}>{formData.targetWaterReduction}%</span>
                            </div>
                            <input
                                type="range"
                                name="targetWaterReduction"
                                min="0"
                                max="100"
                                value={formData.targetWaterReduction}
                                onChange={handleSliderChange}
                                style={{ width: '100%', accentColor: '#115e59' }}
                            />
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px', color: '#94a3b8', marginTop: '8px', textTransform: 'uppercase', fontWeight: 700 }}>
                                <span>Conservative</span>
                                <span>Aggressive</span>
                            </div>
                        </div>
                    </div>

                    <div style={{ marginTop: '32px', padding: '16px', background: 'rgba(17, 94, 89, 0.05)', borderRadius: '12px', display: 'flex', gap: '12px', alignItems: 'center' }}>
                        <Info size={20} color="#115e59" />
                        <p style={{ margin: 0, fontSize: '13px', color: '#134e4a', fontWeight: 500 }}>
                            Setting higher reduction targets will prioritize energy-efficient recommendations in your dashboard analytics.
                        </p>
                    </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '16px', marginBottom: '40px' }}>
                    <button
                        type="button"
                        onClick={() => navigate('/buildings')}
                        style={{ padding: '12px 24px', borderRadius: '8px', border: '1px solid #e2e8f0', background: 'white', color: '#64748b', fontWeight: 600, cursor: 'pointer' }}
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        disabled={submitting}
                        className="btn-primary"
                        style={{ padding: '12px 32px', borderRadius: '8px', background: '#115e59', color: 'white', fontWeight: 700, border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}
                    >
                        {submitting ? 'Saving...' : 'Save Building'}
                    </button>
                </div>
            </form>

            <div style={{ textAlign: 'center', color: '#94a3b8', fontSize: '12px' }}>
                EcoDecision AI uses advanced algorithms to calculate baselines from your building data.<br />
                All information is secured and limited based on your permissions.
            </div>
        </div>
    );
}
