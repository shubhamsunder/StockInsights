import { TrendingUp, TrendingDown, Minus, Activity, Newspaper, AlertCircle } from 'lucide-react';
import styles from './StockDetail.module.css';
import StockChart from './StockChart';

export default function StockDetail({ stock }) {
    if (!stock) return null;

    const { analysis, tradingsymbol, sector, last_price, day_change, day_change_percentage, candles } = stock;
    const { action, confidence, reasons, indicators, news } = analysis;

    const getActionStyle = (act) => {
        switch (act) {
            case 'BUY': return styles.buyBadge;
            case 'SELL': return styles.sellBadge;
            default: return styles.holdBadge;
        }
    };

    const getColor = (val) => val >= 0 ? styles.textSuccess : styles.textDanger;

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <div>
                    <div className={styles.symbol}>{tradingsymbol}</div>
                    <div className={styles.sector}>{sector}</div>
                </div>
                <div className={styles.priceInfo}>
                    <div className={styles.price}>₹{last_price.toFixed(2)}</div>
                    <div className={`${styles.change} ${getColor(day_change)}`}>
                        {day_change > 0 ? '+' : ''}{day_change.toFixed(2)} ({day_change_percentage.toFixed(2)}%)
                    </div>
                </div>
            </div>

            <StockChart data={candles} symbol={tradingsymbol} />

            <div className={styles.section}>
                <h3 className={styles.sectionTitle}><Activity size={18} /> AI Recommendation</h3>
                <div className={styles.recommendationBox}>
                    <div className={`${styles.actionBadge} ${getActionStyle(action)}`}>
                        {action}
                    </div>
                    <div className={styles.confidenceWrapper}>
                        <div className={styles.confidenceLabel}>
                            <span>Confidence Score</span>
                            <span>{confidence}%</span>
                        </div>
                        <div className={styles.progressBar}>
                            <div
                                className={styles.progressFill}
                                style={{
                                    width: `${confidence}%`,
                                    backgroundColor: action === 'BUY' ? '#34d399' : action === 'SELL' ? '#f87171' : '#fbbf24'
                                }}
                            ></div>
                        </div>
                    </div>
                </div>
            </div>

            <div className={styles.section}>
                <h3 className={styles.sectionTitle}><AlertCircle size={18} /> Analysis Key Points</h3>
                <ul className={styles.reasonsList}>
                    {reasons && reasons.map((reason, idx) => (
                        <li key={idx} className={styles.reasonItem}>
                            <span className={styles.reasonBullet}></span>
                            {reason}
                        </li>
                    ))}
                </ul>
            </div>

            <div className={styles.section}>
                <h3 className={styles.sectionTitle}>Technical Indicators</h3>
                <div className={styles.grid}>
                    <div className={styles.indicatorCard}>
                        <div className={styles.indicatorLabel}>RSI (14)</div>
                        <div className={styles.indicatorValue}>{indicators.rsi ? indicators.rsi.toFixed(2) : 'N/A'}</div>
                    </div>
                    <div className={styles.indicatorCard}>
                        <div className={styles.indicatorLabel}>MACD</div>
                        <div className={styles.indicatorValue}>
                            {indicators.macd ? indicators.macd.MACD?.toFixed(2) : 'N/A'}
                        </div>
                    </div>
                    <div className={styles.indicatorCard}>
                        <div className={styles.indicatorLabel}>SMA (50)</div>
                        <div className={styles.indicatorValue}>
                            {indicators.sma50 ? `₹${indicators.sma50.toFixed(2)}` : 'N/A'}
                        </div>
                    </div>
                    <div className={styles.indicatorCard}>
                        <div className={styles.indicatorLabel}>Bollinger Band (Upper)</div>
                        <div className={styles.indicatorValue}>
                            {indicators.bb ? `₹${indicators.bb.upper.toFixed(2)}` : 'N/A'}
                        </div>
                    </div>
                </div>
            </div>

            <div className={styles.section}>
                <h3 className={styles.sectionTitle}><Newspaper size={18} /> Recent News</h3>
                <div className={styles.newsList}>
                    {news && news.length > 0 ? (
                        news.map((item, idx) => (
                            <div key={idx} className={styles.newsItem}>
                                <span className={styles.newsHeadline}>{item.headline}</span>
                                <span className={styles.newsTime}>{item.time}</span>
                            </div>
                        ))
                    ) : (
                        <div className={styles.reasonItem}>No recent news available.</div>
                    )}
                </div>
            </div>
        </div>
    );
}
