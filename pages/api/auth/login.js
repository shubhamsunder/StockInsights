
import bcrypt from 'bcryptjs';
import { findUserByEmail } from '../../../lib/db';
import { setSession } from '../../../lib/session';

export default async function handler(req, res) {
    if (req.method !== 'POST') {
        return res.status(405).json({ message: 'Method not allowed' });
    }

    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ message: 'Missing credentials' });
    }

    const user = findUserByEmail(email);
    if (!user) {
        return res.status(401).json({ message: 'Invalid email or password' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
        return res.status(401).json({ message: 'Invalid email or password' });
    }

    // Set session
    setSession(res, {
        user: {
            id: user.id,
            email: user.email,
            name: user.name
        },
        isAuthenticated: true
    });

    res.status(200).json({ message: 'Logged in successfully' });
}
