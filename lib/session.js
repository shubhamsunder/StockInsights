
import { serialize, parse } from 'cookie';

const COOKIE_NAME = 'portfolio_advisor_session';
const MAX_AGE = 60 * 60 * 24; // 1 day

export const setSession = (res, data, currentSession) => {
    const newData = { ...(currentSession || {}), ...data };
    const cookie = serialize(COOKIE_NAME, JSON.stringify(newData), {
        maxAge: MAX_AGE,
        expires: new Date(Date.now() + MAX_AGE * 1000),
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        path: '/',
        sameSite: 'lax',
    });

    res.setHeader('Set-Cookie', cookie);
};

export const getSession = (req) => {
    const cookies = parse(req.headers.cookie || '');
    const session = cookies[COOKIE_NAME];

    if (!session) return null;

    try {
        return JSON.parse(session);
    } catch (e) {
        return null;
    }
};

export const clearSession = (res) => {
    const cookie = serialize(COOKIE_NAME, '', {
        maxAge: -1,
        path: '/',
    });

    res.setHeader('Set-Cookie', cookie);
};
