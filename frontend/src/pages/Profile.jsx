import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { User, Mail, Shield, Moon, Sun, Monitor, Bell, Lock, Globe } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Profile() {
    const { user } = useAuth();
    const [darkMode, setDarkMode] = useState(() => {
        return localStorage.getItem('theme') === 'dark' || document.documentElement.classList.contains('dark-theme');
    });

    useEffect(() => {
        if (darkMode) {
            document.documentElement.classList.add('dark-theme');
            localStorage.setItem('theme', 'dark');
        } else {
            document.documentElement.classList.remove('dark-theme');
            localStorage.setItem('theme', 'light');
        }
    }, [darkMode]);

    const handleToggle = () => {
        setDarkMode(!darkMode);
        toast.success(`${!darkMode ? 'Dark' : 'Light'} mode enabled`);
    };

    return (
        <div className="fade-in">
            <div style={{ marginBottom: '32px' }}>
                <h1 style={{ fontSize: '28px', fontWeight: 800, marginBottom: '8px' }}>User Settings</h1>
                <p style={{ color: '#64748b' }}>Manage your account preferences and application theme.</p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '24px' }}>
                {/* Profile Card */}
                <div className="glass-card" style={{ padding: '24px', textAlign: 'center' }}>
                    <div style={{
                        width: '80px', height: '80px', borderRadius: '50%',
                        background: 'linear-gradient(135deg, #10b981, #059669)',
                        margin: '0 auto 16px', display: 'flex', alignItems: 'center', justifyContent: 'center',
                        color: 'white', fontSize: '32px', fontWeight: 800
                    }}>
                        {user?.username?.[0]?.toUpperCase() || 'A'}
                    </div>
                    <h2 style={{ fontSize: '20px', fontWeight: 800, marginBottom: '4px' }}>{user?.username || 'Admin User'}</h2>
                    <p style={{ fontSize: '14px', color: '#10b981', fontWeight: 700, textTransform: 'capitalize', marginBottom: '20px' }}>{user?.role || 'Administrator'}</p>
                    
                    <div style={{ textAlign: 'left', background: 'rgba(0,0,0,0.02)', padding: '16px', borderRadius: '12px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
                            <Mail size={16} color="#64748b" />
                            <span style={{ fontSize: '13px' }}>{user?.email || 'admin@ecodecision.ai'}</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <Shield size={16} color="#64748b" />
                            <span style={{ fontSize: '13px' }}>Access: Full System</span>
                        </div>
                    </div>
                </div>

                {/* Settings Card */}
                <div className="glass-card" style={{ padding: '24px' }}>
                    <h3 style={{ fontSize: '18px', fontWeight: 800, marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Monitor size={20} color="#10b981" /> Appearance & Preferences
                    </h3>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 0', borderBottom: '1px solid var(--color-border)' }}>
                        <div>
                            <div style={{ fontWeight: 700, fontSize: '15px' }}>Dark Mode</div>
                            <div style={{ fontSize: '13px', color: '#64748b' }}>Switch between light and dark theme</div>
                        </div>
                        <button 
                            onClick={handleToggle}
                            style={{ 
                                width: '50px', height: '26px', borderRadius: '13px', 
                                background: darkMode ? '#10b981' : '#cbd5e1',
                                border: 'none', position: 'relative', cursor: 'pointer',
                                transition: 'all 0.3s ease'
                            }}
                        >
                            <div style={{ 
                                width: '20px', height: '20px', borderRadius: '50%', background: 'white',
                                position: 'absolute', top: '3px', left: darkMode ? '27px' : '3px',
                                transition: 'all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                            }}>
                                {darkMode ? <Moon size={12} color="#10b981" /> : <Sun size={12} color="#f59e0b" />}
                            </div>
                        </button>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 0', borderBottom: '1px solid var(--color-border)' }}>
                        <div>
                            <div style={{ fontWeight: 700, fontSize: '15px' }}>Email Notifications</div>
                            <div style={{ fontSize: '13px', color: '#64748b' }}>Receive weekly sustainability reports</div>
                        </div>
                        <Bell size={20} color="#94a3b8" style={{ cursor: 'pointer' }} />
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 0', borderBottom: '1px solid var(--color-border)' }}>
                        <div>
                            <div style={{ fontWeight: 700, fontSize: '15px' }}>Password & Security</div>
                            <div style={{ fontSize: '13px', color: '#64748b' }}>Update credentials and MFA</div>
                        </div>
                        <Lock size={20} color="#94a3b8" style={{ cursor: 'pointer' }} />
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 0' }}>
                        <div>
                            <div style={{ fontWeight: 700, fontSize: '15px' }}>Language</div>
                            <div style={{ fontSize: '13px', color: '#64748b' }}>Current: English (United States)</div>
                        </div>
                        <Globe size={20} color="#94a3b8" style={{ cursor: 'pointer' }} />
                    </div>

                    <div style={{ marginTop: '24px', textAlign: 'right' }}>
                        <button className="btn-primary" style={{ padding: '8px 24px' }}>Save Changes</button>
                    </div>
                </div>
            </div>
        </div>
    );
}
