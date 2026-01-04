import { useState, useEffect } from 'react';
import axios from 'axios';
import Layout from '../components/layout/Layout';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import styles from '../styles/Settings.module.css';
import { User, Shield, Key, Save, CheckCircle } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';

export default function Settings() {
    const { user, checkAuth } = usePortfolio();
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [brokerData, setBrokerData] = useState({
        apiKey: '',
        apiSecret: ''
    });

    useEffect(() => {
        if (user?.brokerConfig) {
            setBrokerData({
                apiKey: user.brokerConfig.apiKey || '',
                apiSecret: user.brokerConfig.apiSecret || ''
            });
        }
    }, [user]);

    const handleUpdateBroker = async (e) => {
        e.preventDefault();
        setLoading(true);
        setSuccess(false);
        try {
            await axios.post('/api/auth/update-broker', brokerData);
            await checkAuth(); // Refresh user state
            setSuccess(true);
            setTimeout(() => setSuccess(false), 3000);
        } catch (error) {
            console.error('Update failed', error);
            alert('Failed to update broker credentials');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Layout>
            <div className={styles.header}>
                <div>
                    <h1 className="text-gradient">Settings</h1>
                    <p>Manage your account preferences and broker connections</p>
                </div>
            </div>

            <div className={styles.settingsGrid}>
                <Card title="Broker Connection" className={styles.fullWidthCard}>
                    <div className={styles.brokerIntro}>
                        <div className={styles.brokerIcon} style={{ background: '#FF5722' }}>Z</div>
                        <div>
                            <h3>Zerodha Kite</h3>
                            <p>Linked to your user profile: <strong>{user?.email}</strong></p>
                        </div>
                    </div>

                    <form onSubmit={handleUpdateBroker} className={styles.form}>
                        <div className={styles.inputGrid}>
                            <Input
                                label="API Key"
                                placeholder="Your Kite API Key"
                                value={brokerData.apiKey}
                                onChange={(e) => setBrokerData({ ...brokerData, apiKey: e.target.value })}
                                required
                            />
                            <Input
                                label="API Secret"
                                placeholder="Your Kite API Secret"
                                type="password"
                                value={brokerData.apiSecret}
                                onChange={(e) => setBrokerData({ ...brokerData, apiSecret: e.target.value })}
                                required
                            />
                        </div>

                        <div className={styles.formActions}>
                            <Button
                                type="submit"
                                variant="primary"
                                loading={loading}
                                className={styles.saveBtn}
                            >
                                <Save size={18} /> Update Credentials
                            </Button>
                            {success && (
                                <span className={styles.successMessage}>
                                    <CheckCircle size={16} /> Saved Successfully
                                </span>
                            )}
                        </div>
                    </form>
                </Card>

                <Card title="Account Profile" className={styles.card}>
                    <div className={styles.profileInfo}>
                        <div className={styles.profileAvatar}>
                            <User size={32} color="white" />
                        </div>
                        <div>
                            <h4>{user?.name}</h4>
                            <p>{user?.email}</p>
                        </div>
                    </div>
                </Card>

                <Card title="Security" className={styles.card}>
                    <div className={styles.toggleWrapper}>
                        <div className={styles.toggleLabel}>
                            <h4><Shield size={16} style={{ marginBottom: -3, marginRight: 5 }} /> Two-Factor Auth</h4>
                            <p>Enhance your account security</p>
                        </div>
                        <input type="checkbox" disabled />
                    </div>
                </Card>
            </div>
        </Layout>
    );
}
