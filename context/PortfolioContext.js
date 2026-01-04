import { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios'; // Added axios import
import { getMockNews } from '../lib/mockData'; // Kept getMockNews
import { analyzeStock } from '../lib/advisor';

const PortfolioContext = createContext();

export function PortfolioProvider({ children }) {
    const [isConnected, setIsConnected] = useState(false);
    const [holdings, setHoldings] = useState([]);
    const [loading, setLoading] = useState(true); // START WITH LOADING TRUE to prevent redirect race
    const [connectionError, setConnectionError] = useState(null);
    const [user, setUser] = useState(null);

    const connectBroker = async (apiKey, apiSecret) => {
        setLoading(true);
        try {
            const res = await axios.post('/api/kite/login', { apiKey, apiSecret });
            if (res.data.redirectUrl) {
                window.location.href = res.data.redirectUrl;
            }
        } catch (error) {
            console.error('Login Failed', error);
            alert('Failed to initiate login');
            setLoading(false);
        }
    };

    const logout = async () => {
        try {
            await axios.post('/api/auth/logout');
            setUser(null);
            setIsConnected(false);
            window.location.href = '/';
        } catch (error) {
            console.error('Logout failed', error);
        }
    };

    const fetchPortfolio = async () => {
        setLoading(true);
        try {
            // Check session/auth first
            // If we don't have a specific 'me' endpoint, we rely on holdings 401
            // But let's assume session is set in PortfolioContext from the response of login.

            // 1. Fetch live holdings (also validates session)
            const { data: rawHoldings } = await axios.get('/api/kite/holdings');

            // 2. Enrich with Technical Analysis
            // We process them in parallel
            const enrichedHoldings = await Promise.all(rawHoldings.map(async (holding) => {
                try {
                    // Fetch Real History (1 year day candles) via Yahoo Finance (using symbol)
                    const { data: candles } = await axios.get(`/api/kite/candles?symbol=${holding.tradingsymbol}`);

                    // Kite returns [{date, open, high, low, close, volume}, ...]
                    // We need arrays for analysis
                    const closes = candles.map(c => c.close);
                    const highs = candles.map(c => c.high);
                    const lows = candles.map(c => c.low);
                    const volumes = candles.map(c => c.volume);

                    const analysis = analyzeStock(closes, highs, lows, volumes);
                    analysis.news = getMockNews(holding.tradingsymbol); // Keeping news mock for now

                    return { ...holding, analysis, candles };
                } catch (e) {
                    console.error(`Failed to analyze ${holding.tradingsymbol}`, e);
                    // Fallback for failed analysis
                    return {
                        ...holding,
                        analysis: { action: 'HOLD', confidence: 0, reasons: ['Data fetch failed'], indicators: {} },
                        news: []
                    };
                }
            }));

            setHoldings(enrichedHoldings);
            setIsConnected(true);
        } catch (error) {
            if (error.response && error.response.status === 401) {
                // Broker session missing or expired
                // DO NOT clear user here, as the app session might still be valid
                setIsConnected(false);
            } else if (error.response && error.response.status === 403) {
                // Specific Permission/Session expiry error from Zerodha
                setConnectionError(error.response.data.message || 'Kite session expired');
                setIsConnected(false);
            } else {
                console.error('Fetch Portfolio Failed', error);
                setIsConnected(false);
            }
        } finally {
            setLoading(false);
        }
    };

    const checkAuth = async () => {
        try {
            const res = await axios.get('/api/auth/me');
            setUser(res.data.user);
            return res.data.user;
        } catch (error) {
            setUser(null);
            return null;
        }
    };

    // Check session on mount
    useEffect(() => {
        const init = async () => {
            const authenticatedUser = await checkAuth();
            if (authenticatedUser) {
                fetchPortfolio();
            } else {
                setLoading(false);
            }
        };
        init();
    }, []);

    const dashboardStats = {
        totalInvestment: holdings.reduce((acc, curr) => acc + (curr.average_price * curr.quantity), 0),
        currentValue: holdings.reduce((acc, curr) => acc + (curr.last_price * curr.quantity), 0),
        totalPnL: holdings.reduce((acc, curr) => acc + curr.pnl, 0),
    };

    return (
        <PortfolioContext.Provider value={{
            isConnected,
            connectBroker,
            holdings,
            dashboardStats,
            loading,
            connectionError,
            setConnectionError,
            user,
            logout,
            checkAuth
        }}>
            {children}
        </PortfolioContext.Provider>
    );
}

export function usePortfolio() {
    return useContext(PortfolioContext);
}
