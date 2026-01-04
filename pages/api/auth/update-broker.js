
import { getSession } from '../../../lib/session';
import { updateUser } from '../../../lib/db';

export default async function handler(req, res) {
    if (req.method !== 'POST') {
        return res.status(405).json({ message: 'Method not allowed' });
    }

    const session = getSession(req);
    if (!session || !session.user) {
        return res.status(401).json({ message: 'Unauthorized' });
    }

    const { apiKey, apiSecret } = req.body;

    if (!apiKey || !apiSecret) {
        return res.status(400).json({ message: 'Missing credentials' });
    }

    const email = session.user.email;
    const success = await updateUser(email, {
        brokerConfig: { apiKey, apiSecret }
    });

    if (success) {
        res.status(200).json({ message: 'Broker credentials updated successfully' });
    } else {
        res.status(500).json({ message: 'Failed to update user' });
    }
}
