const YahooFinance = require('yahoo-finance2').default;
const yahooFinance = new YahooFinance();
import { getSession } from '../../../lib/session';

export default async function handler(req, res) {
    const session = getSession(req);
    const { symbol } = req.query;

    // We still require authentication to use the API
    if (!session || !session.isAuthenticated || !session.accessToken) {
        return res.status(401).json({ message: 'Unauthorized' });
    }

    if (!symbol) {
        return res.status(400).json({ message: 'Missing symbol' });
    }

    try {
        // Sanitize symbol: Strip Zerodha prefixes like NSE: or BSE:
        const cleanSymbol = symbol.split(':').pop();

        // Yahoo Finance expects symbols like "TCS.NS" for NSE.
        const querySymbol = cleanSymbol.endsWith('.NS') || cleanSymbol.endsWith('.BO') ? cleanSymbol : `${cleanSymbol}.NS`;
        console.log(`Querying Yahoo for: ${querySymbol}`);

        const to = new Date();
        const from = new Date();
        from.setFullYear(from.getFullYear() - 1); // 1 year of data

        const queryOptions = { period1: from, period2: to, interval: '1d' };

        // Use historical instead of chart as it's more standard for candle data
        const result = await yahooFinance.historical(querySymbol, queryOptions);

        console.log(`Yahoo result for ${querySymbol}:`, result ? result.length : 'NULL');

        if (!result || result.length === 0) {
            console.log(`No data found for ${querySymbol}, trying without .NS`);
            // Fallback for symbols that might not be NSE (though unlikely for DMAT)
            if (querySymbol.endsWith('.NS')) {
                const altResult = await yahooFinance.historical(symbol, queryOptions);
                if (altResult && altResult.length > 0) {
                    return res.status(200).json(altResult);
                }
            }
            return res.status(200).json([]);
        }

        // Map Yahoo Finance historical result to Kite format
        // Historical returns array of: { date, open, high, low, close, adjClose, volume }
        const history = result.map(q => ({
            date: q.date,
            open: q.open,
            high: q.high,
            low: q.low,
            close: q.close,
            volume: q.volume
        }));

        res.status(200).json(history);
    } catch (error) {
        console.error(`Fetch Yahoo History Error for ${symbol}:`, error.message);
        res.status(200).json([]);
    }
}
