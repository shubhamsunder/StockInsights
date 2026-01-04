
import { clearSession } from '../../../lib/session';

export default async function handler(req, res) {
    clearSession(res);
    res.status(200).json({ message: 'Logged out successfully' });
}
