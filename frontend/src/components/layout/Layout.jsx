import { useState } from 'react';
import { Link, useLocation, Outlet, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
    Zap, LayoutDashboard, ShoppingCart,
    Users, MessageSquare, Activity,
    ChevronLeft, ChevronRight, Bell,
    LogOut, User
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const navItems = [
    { path: '/admin/dashboard',  icon: LayoutDashboard, label: 'Dashboard',  color: '#00d4ff' },
    { path: '/admin/commandes',  icon: ShoppingCart,    label: 'Commandes',  color: '#ffd700' },
    { path: '/admin/clients',    icon: Users,           label: 'Clients',    color: '#00ff88' },
    { path: '/admin/messages',   icon: MessageSquare,   label: 'Messages',   color: '#9d00ff' },
    { path: '/admin/activite',   icon: Activity,        label: 'Activité',   color: '#ff6b00' },
];

export default function Layout() {
    const [collapsed, setCollapsed] = useState(false);
    const location = useLocation();
    const navigate = useNavigate();
    const { user, logout } = useAuth();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <div style={{ display: 'flex', minHeight: '100vh', position: 'relative', zIndex: 1 }}>

            {/* ── Sidebar ── */}
            <motion.aside
                animate={{ width: collapsed ? 72 : 240 }}
                transition={{ duration: 0.3, ease: 'easeInOut' }}
                style={{
                    background: 'var(--bg-card)',
                    borderRight: '1px solid var(--border-dim)',
                    display: 'flex',
                    flexDirection: 'column',
                    overflow: 'hidden',
                    position: 'sticky',
                    top: 0,
                    height: '100vh',
                    flexShrink: 0,
                    zIndex: 200
                }}
            >
                {/* Logo */}
                <div style={{
                    padding: '24px 16px',
                    borderBottom: '1px solid var(--border-dim)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12
                }}>
                    <div style={{
                        width: 40, height: 40,
                        background: 'var(--gradient-blue)',
                        borderRadius: 8,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                        boxShadow: 'var(--shadow-blue)'
                    }}>
                        <Zap size={22} color="#000" />
                    </div>

                    {!collapsed && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                        >
                            <div style={{
                                fontFamily: 'Orbitron, monospace',
                                fontSize: '0.85rem',
                                fontWeight: 700,
                                color: 'var(--electric-blue)',
                                lineHeight: 1.2
                            }}>
                                ELECTRO
                            </div>
                            <div style={{
                                fontFamily: 'Rajdhani, sans-serif',
                                fontSize: '0.7rem',
                                color: 'var(--text-secondary)',
                                letterSpacing: '0.1em'
                            }}>
                                CONFIRM PRO
                            </div>
                        </motion.div>
                    )}
                </div>

                {/* Nav */}
                <nav style={{
                    flex: 1,
                    padding: '16px 8px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 4
                }}>
                    {navItems.map((item) => {
                        const isActive = location.pathname === item.path;
                        const Icon = item.icon;

                        return (
                            <Link key={item.path} to={item.path} style={{ textDecoration: 'none' }}>
                                <motion.div
                                    whileHover={{ x: 4 }}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 12,
                                        padding: '10px 12px',
                                        borderRadius: 8,
                                        background: isActive ? `${item.color}18` : 'transparent',
                                        border: isActive ? `1px solid ${item.color}33` : '1px solid transparent',
                                        position: 'relative',
                                        overflow: 'hidden',
                                        cursor: 'pointer'
                                    }}
                                >
                                    {isActive && (
                                        <motion.div
                                            layoutId="active-pill"
                                            style={{
                                                position: 'absolute',
                                                left: 0, top: 0, bottom: 0,
                                                width: 3,
                                                background: item.color,
                                                borderRadius: '0 2px 2px 0'
                                            }}
                                        />
                                    )}
                                    <Icon
                                        size={20}
                                        color={isActive ? item.color : 'var(--text-secondary)'}
                                    />
                                    {!collapsed && (
                                        <span style={{
                                            fontFamily: 'Rajdhani, sans-serif',
                                            fontSize: '0.95rem',
                                            fontWeight: isActive ? 700 : 500,
                                            color: isActive ? item.color : 'var(--text-secondary)',
                                            letterSpacing: '0.03em',
                                            whiteSpace: 'nowrap'
                                        }}>
                                            {item.label}
                                        </span>
                                    )}
                                </motion.div>
                            </Link>
                        );
                    })}
                </nav>

                {/* User & Logout */}
                <div style={{
                    padding: '12px 8px',
                    borderTop: '1px solid var(--border-dim)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 8
                }}>
                    {!collapsed && (
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 10,
                            padding: '8px 10px',
                            borderRadius: 8,
                            background: 'var(--bg-surface)'
                        }}>
                            <div style={{
                                width: 32, height: 32,
                                borderRadius: '50%',
                                background: 'var(--gradient-blue)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                flexShrink: 0
                            }}>
                                <User size={16} color="#000" />
                            </div>
                            <div style={{ overflow: 'hidden' }}>
                                <div style={{
                                    fontFamily: 'Rajdhani, sans-serif',
                                    fontSize: '0.85rem',
                                    fontWeight: 600,
                                    color: 'var(--text-primary)',
                                    whiteSpace: 'nowrap',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis'
                                }}>
                                    {user?.nom || 'Admin'}
                                </div>
                                <div style={{
                                    fontFamily: 'Rajdhani, sans-serif',
                                    fontSize: '0.7rem',
                                    color: 'var(--text-secondary)',
                                    textTransform: 'uppercase',
                                    letterSpacing: '0.05em'
                                }}>
                                    {user?.role || 'admin'}
                                </div>
                            </div>
                        </div>
                    )}

                    <button
                        onClick={handleLogout}
                        className="btn btn-outline"
                        style={{
                            width: '100%',
                            justifyContent: collapsed ? 'center' : 'flex-start',
                            padding: '8px 12px',
                            fontSize: '0.85rem',
                            borderColor: 'rgba(255,45,45,0.3)',
                            color: 'var(--danger-red)'
                        }}
                        onMouseEnter={(e) => {
                            e.currentTarget.style.background = 'rgba(255,45,45,0.1)';
                            e.currentTarget.style.borderColor = 'rgba(255,45,45,0.5)';
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.background = 'transparent';
                            e.currentTarget.style.borderColor = 'rgba(255,45,45,0.3)';
                        }}
                    >
                        <LogOut size={16} />
                        {!collapsed && 'Déconnexion'}
                    </button>
                </div>

                {/* Collapse btn */}
                <div style={{ padding: '8px 8px 16px', borderTop: '1px solid var(--border-dim)' }}>
                    <button
                        onClick={() => setCollapsed(!collapsed)}
                        style={{
                            width: '100%', padding: '8px',
                            background: 'transparent',
                            border: '1px solid var(--border-dim)',
                            borderRadius: 8,
                            color: 'var(--text-secondary)',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                        }}
                    >
                        {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
                    </button>
                </div>
            </motion.aside>

            {/* ── Main ── */}
            <div style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                minHeight: '100vh',
                overflow: 'auto'
            }}>
                {/* Header */}
                <header style={{
                    height: 64,
                    background: 'var(--bg-card)',
                    borderBottom: '1px solid var(--border-dim)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0 24px',
                    position: 'sticky',
                    top: 0,
                    zIndex: 100
                }}>
                    <div style={{
                        fontFamily: 'Rajdhani, sans-serif',
                        fontSize: '0.8rem',
                        color: 'var(--text-secondary)',
                        letterSpacing: '0.1em'
                    }}>
                        {new Date().toLocaleDateString('fr-FR', {
                            weekday: 'long', year: 'numeric',
                            month: 'long', day: 'numeric'
                        }).toUpperCase()}
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                        {/* Status */}
                        <div style={{
                            display: 'flex', alignItems: 'center', gap: 6,
                            padding: '6px 12px',
                            background: 'rgba(0, 255, 136, 0.1)',
                            border: '1px solid rgba(0, 255, 136, 0.3)',
                            borderRadius: 20
                        }}>
                            <div style={{
                                width: 8, height: 8,
                                borderRadius: '50%',
                                background: 'var(--neon-green)',
                                animation: 'electric-pulse 2s infinite'
                            }} />
                            <span style={{
                                fontFamily: 'Rajdhani, sans-serif',
                                fontSize: '0.75rem',
                                color: 'var(--neon-green)',
                                fontWeight: 600
                            }}>
                                SYSTÈME EN LIGNE
                            </span>
                        </div>

                        {/* Bell */}
                        <button style={{
                            width: 36, height: 36,
                            borderRadius: 8,
                            background: 'var(--bg-surface)',
                            border: '1px solid var(--border-dim)',
                            color: 'var(--text-secondary)',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            position: 'relative'
                        }}>
                            <Bell size={16} />
                            <span style={{
                                position: 'absolute', top: -4, right: -4,
                                width: 16, height: 16,
                                borderRadius: '50%',
                                background: 'var(--danger-red)',
                                fontSize: '0.6rem',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                color: '#fff',
                                fontWeight: 700
                            }}>3</span>
                        </button>
                    </div>
                </header>

                {/* Content */}
                <main style={{ flex: 1, padding: '24px' }}>
                    <Outlet />
                </main>
            </div>
        </div>
    );
}