
import { setSession, getSession } from '../../../lib/session';

export default async function handler(req, res) {
    if (req.method !== 'POST') {
        return res.status(405).json({ message: 'Method not allowed' });
    }

    const { apiKey, apiSecret } = req.body;

    if (!apiKey || !apiSecret) {
        return res.status(400).json({ message: 'Missing credentials' });
    }

    // Store credentials in HTTP-only cookie to be retrieved during callback
    const session = getSession(req);
    setSession(res, { apiKey, apiSecret, kiteConnected: false }, session);

    // Return the redirect URL for the frontend to navigate to
    const loginUrl = `https://kite.trade/connect/login?api_key=${apiKey}`;

    res.status(200).json({ redirectUrl: loginUrl });
}
