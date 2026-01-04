
import { getKiteInstance } from '../../../lib/kite';
import { getSession, setSession } from '../../../lib/session';

export default async function handler(req, res) {
    const { request_token, status, action } = req.query;

    if (status === 'failure') {
        return res.redirect(`/connect?error=${action || 'login_failed'}`);
    }

    if (!request_token) {
        return res.status(400).json({ message: 'Missing request token' });
    }

    // Retrieve API Key & Secret from session
    const session = getSession(req);
    if (!session || !session.apiKey || !session.apiSecret) {
        return res.redirect('/connect?error=session_expired');
    }

    try {
        const kite = getKiteInstance(session.apiKey);

        // Exchange request token for access token
        const response = await kite.generateSession(request_token, session.apiSecret);

        // Update session with Access Token and mark as Kite connected
        // We preserve the 'user' object from the existing session by passing it as currentSession
        setSession(res, {
            apiSecret: null, // Clear sensitive data
            apiKey: session.apiKey,
            accessToken: response.access_token,
            kiteConnected: true,
            profile: response.public_token
        }, session);

        res.redirect('/dashboard');
    } catch (error) {
        console.error('Kite Callback Error:', error);
        res.redirect('/connect?error=token_exchange_failed');
    }
}
