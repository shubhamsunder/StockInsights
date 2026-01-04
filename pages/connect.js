
import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { usePortfolio } from '../context/PortfolioContext';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import Card from '../components/common/Card';
import styles from '../styles/Connect.module.css';

export default function Connect() {
    const router = useRouter();
    const { connectBroker, loading, user, isConnected } = usePortfolio();
    const [apiKey, setApiKey] = useState('');
    const [apiSecret, setApiSecret] = useState('');
    const [selectedBroker, setSelectedBroker] = useState('zerodha');
    const [isChecking, setIsChecking] = useState(true);
    const [error, setError] = useState(null);
    const [errorCode, setErrorCode] = useState(null);

    useEffect(() => {
        if (errorCode === 'auto_connect_failed') {
            setError('Auto-connect with saved credentials failed. Please verify and re-enter your API keys.');
        }
    }, [errorCode]);

    useEffect(() => {
        if (user === null && !loading) {
            setIsChecking(false);
        }
    }, [user, loading]);

    useEffect(() => {
        const checkExistingConfig = async () => {
            if (isConnected) {
                router.push('/dashboard');
                return;
            }

            if (user?.brokerConfig?.apiKey && user?.brokerConfig?.apiSecret) {
                console.log('Found saved credentials, attempting silent connect...');
                setApiKey(user.brokerConfig.apiKey);
                setApiSecret(user.brokerConfig.apiSecret);

                try {
                    await connectBroker(user.brokerConfig.apiKey, user.brokerConfig.apiSecret);
                } catch (e) {
                    console.error('Auto-connect failed', e);
                    setErrorCode('auto_connect_failed');
                } finally {
                    setIsChecking(false);
                }
            } else if (user !== null) {
                setIsChecking(false);
            }
        };

        if (user !== null) {
            checkExistingConfig();
        }
    }, [user, isConnected]);

    const handleConnect = async (e) => {
        e.preventDefault();
        setError(null);
        await connectBroker(apiKey, apiSecret);
    };

    if (isChecking && !isConnected) {
        return <div className={styles.container}><Card className={styles.connectCard}>Checking connection status...</Card></div>;
    }

    return (
        <div className={styles.container}>
            <Card className={styles.connectCard}>
                <div className={styles.header}>
                    <h1>Connect Your Account</h1>
                    <p>Link your trading account to get AI insights</p>
                    {error && <div className={styles.errorBox}>{error}</div>}
                </div>

                <div className={styles.brokers}>
                    <div
                        className={`${styles.brokerOption} ${selectedBroker === 'zerodha' ? styles.selected : ''}`}
                        onClick={() => setSelectedBroker('zerodha')}
                    >
                        {/* Placeholder for Zerodha Logo */}
                        <div className={styles.brokerIcon} style={{ background: '#FF5722' }}>Z</div>
                        <div className={styles.brokerInfo}>
                            <h3>Zerodha Kite</h3>
                            <span>Most Popular</span>
                        </div>
                        <div className={styles.radio}></div>
                    </div>

                    <div className={styles.brokerOption} style={{ opacity: 0.5, cursor: 'not-allowed' }}>
                        <div className={styles.brokerIcon} style={{ background: '#5e35b1' }}>U</div>
                        <div className={styles.brokerInfo}>
                            <h3>Upstox</h3>
                            <span>Coming Soon</span>
                        </div>
                    </div>
                </div>

                {selectedBroker === 'zerodha' && (
                    <form onSubmit={handleConnect} className={styles.form}>
                        <div className={styles.infoBox}>
                            <p>ℹ️ <strong>How to get credentials:</strong></p>
                            <ol>
                                <li>Log in to <a href="#">Kite Connect Developer</a></li>
                                <li>Create a new app</li>
                                <li>Copy API Key and Secret</li>
                            </ol>
                        </div>

                        <Input
                            label="API Key"
                            placeholder="Enter your API key"
                            value={apiKey}
                            onChange={(e) => setApiKey(e.target.value)}
                            required
                        />
                        <Input
                            label="API Secret"
                            placeholder="Enter your API secret"
                            type="password"
                            value={apiSecret}
                            onChange={(e) => setApiSecret(e.target.value)}
                            required
                        />

                        <div className={styles.actions}>
                            <Button
                                type="submit"
                                className={styles.connectBtn}
                                loading={loading}
                            >
                                Connect Account
                            </Button>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => router.push('/dashboard')}
                            >
                                Skip for Demo
                            </Button>
                        </div>
                    </form>
                )}
            </Card>
        </div>
    );
}
