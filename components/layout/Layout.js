import styles from './Layout.module.css';
import { LayoutDashboard, Wallet, LogOut, Settings, TrendingUp, User } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useEffect } from 'react';
import { usePortfolio } from '../../context/PortfolioContext';

export default function Layout({ children }) {
    const router = useRouter();
    const { user, logout, loading } = usePortfolio();

    // Route Protection
    useEffect(() => {
        if (!loading && !user && router.pathname !== '/') {
            router.push('/');
        }
    }, [user, loading, router.pathname]);

    // Navigation items
    const navItems = [
        { icon: <LayoutDashboard size={20} />, label: 'Overview', path: '/dashboard' },
        { icon: <TrendingUp size={20} />, label: 'Advisor Actions', path: '/dashboard/actions' },
        { icon: <Settings size={20} />, label: 'Settings', path: '/settings' },
    ];

    if (loading && !user) {
        return <div className={styles.loadingContainer}>Loading...</div>;
    }

    if (!user && router.pathname !== '/') {
        return null; // or a login prompt
    }

    return (
        <div className={styles.container}>
            <aside className={styles.sidebar}>
                <div className={styles.logo}>
                    <div className={styles.logoIcon}>
                        <Wallet size={24} color="white" />
                    </div>
                    <h1>Portfolio<span className={styles.accent}>AI</span></h1>
                </div>

                <div className={styles.userProfile}>
                    <div className={styles.avatar}>
                        {user?.name?.charAt(0) || <User size={20} />}
                    </div>
                    <div className={styles.userInfo}>
                        <div className={styles.userName}>{user?.name || 'User'}</div>
                        <div className={styles.userEmail}>{user?.email}</div>
                    </div>
                </div>

                <nav className={styles.nav}>
                    {navItems.map((item) => (
                        <Link key={item.path} href={item.path} className={`${styles.navItem} ${router.pathname === item.path ? styles.active : ''}`}>
                            {item.icon}
                            <span>{item.label}</span>
                        </Link>
                    ))}
                </nav>

                <div className={styles.footer}>
                    <button className={styles.logoutBtn} onClick={logout}>
                        <LogOut size={18} />
                        <span>Logout</span>
                    </button>
                </div>
            </aside>

            <main className={styles.main}>
                {children}
            </main>
        </div>
    );
}
