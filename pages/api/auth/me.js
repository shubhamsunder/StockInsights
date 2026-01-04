
import { getSession } from '../../../lib/session';
import { findUserByEmail } from '../../../lib/db';

export default async function handler(req, res) {
    const session = getSession(req);

    if (!session || !session.user) {
        return res.status(401).json({ message: 'Unauthorized' });
    }

    const userEmail = session.user.email;
    const fullUser = findUserByEmail(userEmail);

    if (!fullUser) {
        return res.status(404).json({ message: 'User not found' });
    }

    // Don't send password
    const { password, ...userMinusPassword } = fullUser;

    res.status(200).json({ user: userMinusPassword });
}
