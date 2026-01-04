
import fs from 'fs';
import path from 'path';

const DB_PATH = path.join(process.cwd(), 'data', 'users.json');

// Ensure data directory and users.json exist
const ensureDb = () => {
    const dir = path.dirname(DB_PATH);
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
    }
    if (!fs.existsSync(DB_PATH)) {
        fs.writeFileSync(DB_PATH, JSON.stringify([]));
    }
};


let writeQueue = Promise.resolve();

const queueWrite = (data) => {
    writeQueue = writeQueue.then(async () => {
        try {
            await fs.promises.writeFile(DB_PATH, JSON.stringify(data, null, 2));
        } catch (err) {
            console.error('Failed to write to DB:', err);
            throw err;
        }
    });
    return writeQueue;
};

export const getUsers = () => {
    ensureDb();
    const data = fs.readFileSync(DB_PATH, 'utf8');
    return JSON.parse(data);
};

export const saveUser = async (user) => {
    ensureDb();
    const users = getUsers();
    users.push(user);
    await queueWrite(users);
};

export const findUserByEmail = (email) => {
    const users = getUsers();
    return users.find(u => u.email === email);
};

export const updateUser = async (email, data) => {
    ensureDb();
    const users = getUsers();
    const index = users.findIndex(u => u.email === email);
    if (index !== -1) {
        users[index] = { ...users[index], ...data };
        await queueWrite(users);
        return true;
    }
    return false;
};
