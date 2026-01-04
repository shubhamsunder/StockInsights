
import bcrypt from 'bcryptjs';
import { findUserByEmail, saveUser } from '../../../lib/db';

export default async function handler(req, res) {
    if (req.method !== 'POST') {
        return res.status(405).json({ message: 'Method not allowed' });
    }

    const { email, password, name } = req.body;

    if (!email || !password || !name) {
        return res.status(400).json({ message: 'Missing required fields' });
    }

    // Check if user already exists
    const existingUser = findUserByEmail(email);
    if (existingUser) {
        return res.status(400).json({ message: 'User already exists' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Save user
    const newUser = {
        id: Date.now(),
        email,
        password: hashedPassword,
        name,
        createdAt: new Date().toISOString()
    };

    await saveUser(newUser);

    res.status(201).json({ message: 'User created successfully' });
}
