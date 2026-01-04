
import { usePortfolio } from '../../context/PortfolioContext';
import Layout from '../../components/layout/Layout';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import styles from '../../styles/Actions.module.css';
import { ArrowRight, TrendingUp, TrendingDown, AlertCircle } from 'lucide-react';

export default function Actions() {
    const { holdings, isConnected } = usePortfolio();

    // Filter for Buy/Sell actions only
    const opportunities = holdings.filter(
        h => h.analysis.action === 'BUY' || h.analysis.action === 'SELL'
    ).sort((a, b) => b.analysis.confidence - a.analysis.confidence); // High confidence first

    return (
        <Layout>
            <div className={styles.header}>
                <h1 className="text-gradient">Suggested Actions</h1>
                <p>AI-Recommended Opportunities based on Technical Analysis</p>
            </div>

            {!isConnected && (
                <Card className={styles.emptyState}>
                    <AlertCircle size={48} className={styles.iconMuted} />
                    <h2>Portfolio Not Connected</h2>
                    <p>Connect your DMAT account to see personalized recommendations.</p>
                </Card>
            )}

            {isConnected && opportunities.length === 0 && (
                <Card className={styles.emptyState}>
                    <div className={styles.successIcon}>✓</div>
                    <h2>No Actions Required</h2>
                    <p>Your portfolio looks stable. No strong Buy or Sell signals detected at this time.</p>
                </Card>
            )}

            <div className={styles.grid}>
                {opportunities.map((stock) => (
                    <Card key={stock.instrument_token} className={styles.actionCard}>
                        <div className={styles.cardHeader}>
                            <div className={styles.stockInfo}>
                                <div className={styles.symbol}>{stock.tradingsymbol}</div>
                                <div className={styles.sector}>{stock.sector}</div>
                            </div>
                            <div className={`${styles.badge} ${stock.analysis.action === 'BUY' ? styles.buy : styles.sell}`}>
                                {stock.analysis.action === 'BUY' ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
                                {stock.analysis.action}
                            </div>
                        </div>

                        <div className={styles.priceRow}>
                            <div className={styles.priceItem}>
                                <label>LTP</label>
                                <span>₹{stock.last_price.toFixed(2)}</span>
                            </div>
                            <div className={styles.priceItem}>
                                <label>Target</label>
                                <span>—</span>
                            </div>
                        </div>

                        <div className={styles.reasons}>
                            <h4>Analysis Logic</h4>
                            <ul>
                                {stock.analysis.reasons.map((reason, idx) => (
                                    <li key={idx}>{reason}</li>
                                ))}
                            </ul>
                        </div>

                        <div className={styles.confidenceSection}>
                            <div className={styles.confidenceLabel}>
                                <span>AI Confidence</span>
                                <span>{stock.analysis.confidence}%</span>
                            </div>
                            <div className={styles.progressBar}>
                                <div
                                    className={styles.progressFill}
                                    style={{ width: `${stock.analysis.confidence}%`, background: stock.analysis.action === 'BUY' ? 'var(--success)' : 'var(--danger)' }}
                                ></div>
                            </div>
                        </div>

                        <Button className={styles.actionBtn}>
                            Execute {stock.analysis.action}
                        </Button>
                    </Card>
                ))}
            </div>
        </Layout>
    );
}
