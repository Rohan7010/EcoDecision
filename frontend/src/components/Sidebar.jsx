import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
    LayoutDashboard, Database, BarChart2, TrendingUp,
    AlertTriangle, FileText, MessageSquare, Leaf, LogOut, Zap, Building2
} from 'lucide-react';

const navItems = [
    { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/analytics', icon: BarChart2, label: 'Analytics' },
    { to: '/buildings', icon: Building2, label: 'Buildings' },
    { to: '/leaderboard', icon: TrendingUp, label: 'Leaderboard' },
    { to: '/alerts', icon: AlertTriangle, label: 'Alerts' },
    { to: '/reports', icon: FileText, label: 'Reports' },
    { to: '/data-entry', icon: Database, label: 'Data Entry' },
    { to: '/chat', icon: MessageSquare, label: 'AI Assistant' },
    { to: '/profile', icon: Leaf, label: 'Settings' },
];

export default function Sidebar() {
    const { user, signOut } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        signOut();
        navigate('/login');
    };

    return (
        <div className="sidebar">
            {/* Logo */}
            <div className="sidebar-logo">
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <img src="/logo.png" alt="EcoDecision Logo" style={{ width: '38px', height: '38px', borderRadius: '8px' }} />
                    <div>
                        <div style={{ fontWeight: 800, fontSize: '15px', color: '#000000' }}>EcoDecision</div>
                        <div style={{ fontSize: '11px', color: '#10b981', fontWeight: 600 }}>AI Platform</div>
                    </div>
                </div>
            </div>

            {/* User info */}
            <div style={{ padding: '16px 20px', borderBottom: '1px solid rgba(16,185,129,0.15)' }}>
                <div style={{
                    background: 'rgba(16,185,129,0.08)', borderRadius: '10px', padding: '12px',
                    display: 'flex', alignItems: 'center', gap: '10px'
                }}>
                    <div style={{
                        width: '34px', height: '34px', borderRadius: '50%',
                        background: 'linear-gradient(135deg,#10b981,#059669)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontWeight: 700, fontSize: '14px', color: 'white'
                    }}>
                        {user?.username?.[0]?.toUpperCase() || 'A'}
                    </div>
                    <div>
                        <div style={{ fontWeight: 600, fontSize: '13px', color: '#000000' }}>{user?.username || 'Admin'}</div>
                        <div style={{ fontSize: '11px', color: '#000000', textTransform: 'capitalize' }}>{user?.role || 'admin'}</div>
                    </div>
                </div>
            </div>

            {/* Navigation */}
            <nav className="sidebar-nav" style={{ flex: 1 }}>
                <div style={{ fontSize: '11px', color: '#000000', fontWeight: 600, padding: '8px 16px 6px', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                    Main Menu
                </div>
                {navItems.map(({ to, icon: Icon, label }) => (
                    <NavLink
                        key={to}
                        to={to}
                        className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                    >
                        <Icon size={17} />
                        <span>{label}</span>
                    </NavLink>
                ))}
            </nav>

            {/* Logout */}
            <div style={{ padding: '16px 12px', borderTop: '1px solid rgba(16,185,129,0.15)' }}>
                <div style={{ padding: '8px 16px 8px', marginBottom: '8px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#10b981', fontSize: '12px', fontWeight: 600 }}>
                        <Zap size={13} />
                        <span>System Status: Online</span>
                    </div>
                </div>
                <button className="nav-item" onClick={handleLogout} style={{ width: '100%', background: 'rgba(239,68,68,0.06)', color: '#f87171', border: '1px solid rgba(239,68,68,0.15)' }}>
                    <LogOut size={17} />
                    <span>Logout</span>
                </button>
            </div>
        </div>
    );
}
