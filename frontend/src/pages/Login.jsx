import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { login } from '../services/api';
import toast from 'react-hot-toast';
import { Leaf, Eye, EyeOff, Zap, Droplets, BarChart2 } from 'lucide-react';

export default function Login() {
    const [form, setForm] = useState({ username: 'admin', password: 'admin123' });
    const [showPw, setShowPw] = useState(false);
    const [loading, setLoading] = useState(false);
    const { signIn } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await login(form);
            signIn(res.data.user, res.data.token);
            toast.success(`Welcome back, ${res.data.user.username}!`);
            navigate('/dashboard');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Login failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{
            minHeight: '100vh', display: 'flex',
            background: '#f8fafc',
            backgroundImage: 'url(/login-bg.png)',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundAttachment: 'fixed',
            position: 'relative'
        }}>
            {/* Clearer overlay for better background visibility */}
            <div style={{
                position: 'absolute',
                top: 0, left: 0, right: 0, bottom: 0,
                background: 'rgba(0, 0, 0, 0.4)', // Solid but clear dark tint
                zIndex: 1
            }} />

            {/* Left Brand Panel */}
            <div style={{
                width: '50%', display: 'flex', flexDirection: 'column',
                justifyContent: 'center', padding: '60px',
                borderRight: '1px solid rgba(255,255,255,0.1)',
                position: 'relative',
                zIndex: 2,
                color: 'white'
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '48px' }}>
                    <img src="/logo.png" alt="EcoDecision Logo" style={{ width: '56px', height: '56px', borderRadius: '14px', background: 'rgba(255,255,255,0.15)', padding: '6px' }} />
                    <div>
                        <div style={{ fontWeight: 800, fontSize: '24px', color: '#ffffff', letterSpacing: '-0.02em' }}>EcoDecision AI</div>
                        <div style={{ fontSize: '13px', color: '#10b981', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Intelligent Sustainability</div>
                    </div>
                </div>

                <h1 style={{ fontSize: '52px', fontWeight: 800, lineHeight: 1.1, marginBottom: '24px', color: '#ffffff' }}>
                    Smart decisions for a <span style={{ color: '#10b981' }}>sustainable</span> future
                </h1>
                <p style={{ color: '#f8fafc', fontSize: '19px', lineHeight: 1.6, marginBottom: '48px', maxWidth: '520px', fontWeight: 400 }}>
                    Monitor, analyze and optimize your campus resource consumption with AI-powered insights and predictive analytics.
                </p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                    {[
                        { icon: Zap, color: '#f59e0b', label: 'Energy Analytics', desc: 'Real-time electricity monitoring' },
                        { icon: Droplets, color: '#0ea5e9', label: 'Water Management', desc: 'Smart water consumption tracking' },
                        { icon: BarChart2, color: '#10b981', label: 'ML Predictions', desc: 'AI-powered forecast models' },
                    ].map(({ icon: Icon, color, label, desc }) => (
                        <div key={label} style={{ display: 'flex', alignItems: 'center', gap: '18px' }}>
                            <div style={{
                                width: '48px', height: '48px', borderRadius: '12px', flexShrink: 0,
                                background: 'rgba(255,255,255,0.1)',
                                border: '1px solid rgba(255,255,255,0.2)',
                                display: 'flex', alignItems: 'center', justifyContent: 'center'
                            }}>
                                <Icon size={24} color={color} />
                            </div>
                            <div>
                                <div style={{ fontWeight: 700, fontSize: '16px', color: '#ffffff' }}>{label}</div>
                                <div style={{ fontSize: '13px', color: '#cbd5e1' }}>{desc}</div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Right Login Form */}
            <div style={{ width: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '60px', position: 'relative', zIndex: 2 }}>
                <div style={{
                    width: '100%',
                    maxWidth: '420px',
                    padding: '44px',
                    background: 'rgba(15, 23, 42, 0.95)', // Solid dark background for form contrast
                    border: '1px solid rgba(255,255,255,0.2)',
                    borderRadius: '24px',
                    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.7)'
                }}>
                    <div style={{ marginBottom: '36px' }}>
                        <h2 style={{ fontSize: '32px', fontWeight: 800, marginBottom: '8px', color: '#ffffff' }}>Sign In</h2>
                        <p style={{ color: '#cbd5e1', fontSize: '16px' }}>Welcome back to the platform</p>
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div style={{ marginBottom: '24px' }}>
                            <label className="form-label" style={{ color: '#ffffff', fontWeight: 600, fontSize: '14px', marginBottom: '8px' }}>Username or Email</label>
                            <input
                                className="form-input"
                                type="text"
                                value={form.username}
                                onChange={e => setForm({ ...form, username: e.target.value })}
                                placeholder="Enter your username"
                                required
                                style={{
                                    background: 'rgba(255,255,255,0.1)',
                                    color: '#ffffff',
                                    borderColor: 'rgba(255,255,255,0.3)',
                                    padding: '14px',
                                    fontSize: '15px'
                                }}
                            />
                        </div>

                        <div style={{ marginBottom: '36px' }}>
                            <label className="form-label" style={{ color: '#ffffff', fontWeight: 600, fontSize: '14px', marginBottom: '8px' }}>Password</label>
                            <div style={{ position: 'relative' }}>
                                <input
                                    className="form-input"
                                    type={showPw ? 'text' : 'password'}
                                    value={form.password}
                                    onChange={e => setForm({ ...form, password: e.target.value })}
                                    placeholder="Enter your password"
                                    required
                                    style={{
                                        paddingRight: '48px',
                                        background: 'rgba(255,255,255,0.1)',
                                        color: '#ffffff',
                                        borderColor: 'rgba(255,255,255,0.3)',
                                        padding: '14px',
                                        fontSize: '15px'
                                    }}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPw(!showPw)}
                                    style={{ position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#ffffff' }}
                                >
                                    {showPw ? <EyeOff size={20} /> : <Eye size={20} />}
                                </button>
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="btn-primary"
                            style={{
                                width: '100%',
                                justifyContent: 'center',
                                padding: '16px',
                                fontSize: '16px',
                                fontWeight: 700,
                                borderRadius: '12px'
                            }}
                            disabled={loading}
                        >
                            {loading ? <div className="spinner" style={{ width: '22px', height: '22px', borderWidth: '3px', borderTopColor: '#fff' }} /> : 'Sign In Now'}
                        </button>
                    </form>

                    <div style={{ marginTop: '36px', padding: '18px', background: 'rgba(16,185,129,0.15)', borderRadius: '14px', border: '1px solid rgba(16,185,129,0.3)' }}>
                        <div style={{ fontSize: '13px', color: '#ffffff', marginBottom: '8px', fontWeight: 800 }}>DEMO ACCESS</div>
                        <div style={{ fontSize: '14px', color: '#ffffff' }}>Username: <span style={{ color: '#34d399', fontWeight: 700 }}>admin</span></div>
                        <div style={{ fontSize: '14px', color: '#ffffff' }}>Password: <span style={{ color: '#34d399', fontWeight: 700 }}>admin123</span></div>
                    </div>
                </div>
            </div>
        </div>
    );
}
