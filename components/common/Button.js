
import styles from './Button.module.css';
import { Loader2 } from 'lucide-react';

export default function Button({
    children,
    variant = 'primary',
    loading = false,
    className = '',
    ...props
}) {
    return (
        <button
            className={`${styles.btn} ${styles[variant]} ${className}`}
            disabled={loading || props.disabled}
            {...props}
        >
            {loading && <Loader2 className={styles.spinner} size={18} />}
            {children}
        </button>
    );
}
