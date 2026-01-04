
import { useEffect } from 'react';
import { usePortfolio } from '../../context/PortfolioContext';
import Layout from '../../components/layout/Layout';
import StatCard from '../../components/dashboard/StatCard';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import styles from '../../styles/Dashboard.module.css';
import { RefreshCw, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { useState } from 'react';
import Modal from '../../components/common/Modal';
import StockDetail from '../../components/dashboard/StockDetail';
import { useRouter } from 'next/router';
import { AlertCircle } from 'lucide-react';

export default function Dashboard() {
    const { holdings, dashboardStats, connectBroker, isConnected, connectionError } = usePortfolio();
    const router = useRouter();
    const [selectedStock, setSelectedStock] = useState(null);

    // Verify session on mount
    useEffect(() => {
        if (!isConnected && !holdings.length && !connectionError) {
            // Optional: Redirect to connect if needed, or just let them see empty state
            // router.push('/connect');
        }
    }, [isConnected, holdings, connectionError]);

    const formatCurrency = (val) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0
        }).format(val);
    };

    const getActionBadge = (action) => {
        switch (action) {
            case 'BUY':
                return <span className={`${styles.badge} ${styles.buyBadge}`}><TrendingUp size={14} /> Add</span>;
            case 'SELL':
                return <span className={`${styles.badge} ${styles.sellBadge}`}><TrendingDown size={14} /> Sell</span>;
            default:
                return <span className={`${styles.badge} ${styles.holdBadge}`}><Minus size={14} /> Hold</span>;
        }
    };

    return (
        <Layout>
            <div className={styles.header}>
                <div>
                    <h1 className="text-gradient">Portfolio Overview</h1>
                    <p>AI-Driven Insights for your Holdings</p>
                </div>
                <div className={styles.actions}>
                    <Button variant="outline"><RefreshCw size={16} /> Sync</Button>
                </div>
            </div>

            {connectionError && (
                <div className={styles.errorBanner}>
                    <div className={styles.errorContent}>
                        <AlertCircle size={24} className={styles.errorIcon} />
                        <div>
                            <h3 className={styles.errorTitle}>Action Required: Kite Session Expired</h3>
                            <p className={styles.errorText}>{connectionError}</p>
                        </div>
                    </div>
                    <Button
                        variant="primary"
                        onClick={() => router.push('/connect')}
                        className={styles.reconnectButton}
                    >
                        Reconnect Account
                    </Button>
                </div>
            )}

            <div className={styles.statsGrid}>
                <StatCard
                    label="Total Investment"
                    value={formatCurrency(dashboardStats.totalInvestment)}
                />
                <StatCard
                    label="Current Value"
                    value={formatCurrency(dashboardStats.currentValue)}
                />
                <StatCard
                    label="Total P&L"
                    value={formatCurrency(dashboardStats.totalPnL)}
                    subValue={`${((dashboardStats.totalPnL / dashboardStats.totalInvestment) * 100).toFixed(2)}%`}
                    type={dashboardStats.totalPnL >= 0 ? 'success' : 'danger'}
                />
            </div>

            <h2 className={styles.sectionTitle}>Your Positions</h2>
            <Card className={styles.tableCard}>
                <div className={styles.tableWrapper}>
                    <table className={styles.table}>
                        <thead>
                            <tr>
                                <th>Stock</th>
                                <th>Qty</th>
                                <th>Avg. Price</th>
                                <th>LTP</th>
                                <th>P&L</th>
                                <th>Action</th>
                                <th>Confidence</th>
                            </tr>
                        </thead>
                        <tbody>
                            {holdings.map((position) => (
                                <tr
                                    key={position.instrument_token}
                                    onClick={() => setSelectedStock(position)}
                                    className={styles.clickableRow}
                                    style={{ cursor: 'pointer' }}
                                >
                                    <td className={styles.stockCell}>
                                        <div className={styles.stockSymbol}>{position.tradingsymbol}</div>
                                        <div className={styles.stockName}>{position.sector}</div>
                                    </td>
                                    <td>{position.quantity}</td>
                                    <td>₹{position.average_price.toFixed(2)}</td>
                                    <td className={position.day_change >= 0 ? styles.textSuccess : styles.textDanger}>
                                        ₹{position.last_price.toFixed(2)}
                                    </td>
                                    <td className={position.pnl >= 0 ? styles.textSuccess : styles.textDanger}>
                                        {position.pnl > 0 ? '+' : ''}{position.pnl.toLocaleString()}
                                    </td>
                                    <td>{getActionBadge(position.analysis.action)}</td>
                                    <td>
                                        <div className={styles.confidenceWrapper}>
                                            <div className={styles.confidenceBar}>
                                                <div
                                                    className={styles.confidenceFill}
                                                    style={{ width: `${position.analysis.confidence}%` }}
                                                ></div>
                                            </div>
                                            <span className={styles.confidenceText}>{position.analysis.confidence}%</span>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </Card>

            <Modal
                isOpen={!!selectedStock}
                onClose={() => setSelectedStock(null)}
                title="Stock Details"
            >
                <StockDetail stock={selectedStock} />
            </Modal>
        </Layout>
    );
}
