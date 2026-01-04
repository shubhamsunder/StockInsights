
import styles from './Card.module.css';

export default function Card({ children, className = '', title, ...props }) {
    return (
        <div className={`${styles.card} glass-card ${className}`} {...props}>
            {title && <h3 className={styles.title}>{title}</h3>}
            {children}
        </div>
    );
}
