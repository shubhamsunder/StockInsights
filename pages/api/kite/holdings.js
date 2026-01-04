
import { getKiteInstance } from '../../../lib/kite';
import { getSession } from '../../../lib/session';

export default async function handler(req, res) {
    const session = getSession(req);

    if (!session || !session.kiteConnected || !session.accessToken) {
        return res.status(401).json({ message: 'Unauthorized' });
    }

    try {
        const kite = getKiteInstance(session.apiKey);
        kite.setAccessToken(session.accessToken);

        const holdings = await kite.getHoldings();

        // For demo purposes, if holdings are empty (new dev account), 
        // we might want to return mixed data or just empty array. 
        // We'll return real data.

        res.status(200).json(holdings);
    } catch (error) {
        console.error('Fetch Holdings Error:', error);

        // Handle Zerodha Permission Errors (often means token expired)
        if (error.error_type === 'PermissionException' || (error.message && error.message.includes('Permission'))) {
            return res.status(403).json({
                message: 'Your Kite session has expired or permissions are insufficient. Please reconnect.',
                error_type: 'PermissionException'
            });
        }

        res.status(500).json({ message: error.message });
    }
}
