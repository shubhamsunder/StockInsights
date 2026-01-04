
const KiteConnect = require('kiteconnect').KiteConnect;

let kiteInstance = null;

// Helper to get a ready-to-use Kite instance
// In a real app with multiple users, we would instantiate this per request
// based on the user's session API Key
export const getKiteInstance = (apiKey) => {
    if (kiteInstance && kiteInstance.api_key === apiKey) {
        return kiteInstance;
    }

    return new KiteConnect({
        api_key: apiKey,
    });
};
