
import Card from '../common/Card';
import styles from '../../styles/Dashboard.module.css';

export default function StatCard({ label, value, subValue, type = 'neutral' }) {
    // type: neutral, success, danger
    return (
        <Card className={styles.statCard}>
            <span className={styles.statLabel}>{label}</span>
            <div className={styles.statValue}>{value}</div>
            {subValue && (
                <div className={`${styles.statSub} ${styles[type]}`}>
                    {subValue}
                </div>
            )}
        </Card>
    );
}
