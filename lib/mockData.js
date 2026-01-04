
// Mock historical data generator for demo purposes
// In production, this would be fetched from Zerodha implementation

export const MOCK_HOLDINGS = [
    {
        instrument_token: 123456,
        tradingsymbol: 'TCS',
        quantity: 50,
        average_price: 3450.00,
        last_price: 3680.50,
        pnl: 11525,
        day_change: 1.2,
        day_change_percentage: 0.05,
        sector: 'IT'
    },
    {
        instrument_token: 789012,
        tradingsymbol: 'RELIANCE',
        quantity: 30,
        average_price: 2650.00,
        last_price: 2580.75,
        pnl: -2077.5,
        day_change: -15.2,
        day_change_percentage: -0.58,
        sector: 'Energy'
    },
    {
        instrument_token: 345678,
        tradingsymbol: 'WIPRO',
        quantity: 100,
        average_price: 465.00,
        last_price: 445.50,
        pnl: -1950,
        day_change: -2.5,
        day_change_percentage: -0.56,
        sector: 'IT'
    },
    {
        instrument_token: 901234,
        tradingsymbol: 'INFY',
        quantity: 25,
        average_price: 1420.00,
        last_price: 1530.00,
        pnl: 2750,
        day_change: 8.0,
        day_change_percentage: 0.52,
        sector: 'IT'
    }
];


// Helper to generate fake historical closes
export const generateMockHistory = (basePrice, count = 100) => {
    let prices = [basePrice];
    for (let i = 1; i < count; i++) {
        const change = (Math.random() - 0.5) * (basePrice * 0.05); // +/- 2.5% volatility
        prices.push(prices[i - 1] + change);
    }
    return prices;
};

// Helper to generate fake news
export const getMockNews = (symbol) => {
    const newsTemplates = [
        "reports strong Q3 earnings, beating estimates.",
        "announces new strategic partnership to expand market share.",
        "shares dip slightly amid broader market volatility.",
        "launches innovative AI-driven product line.",
        "analysts upgrade target price following positive outlook.",
        "faces minor regulatory hurdle in European market.",
        "declares interim dividend for shareholders.",
        "CEO confident about double-digit growth in coming year."
    ];

    const news = [];
    const count = Math.floor(Math.random() * 3) + 2; // 2 to 4 news items

    for (let i = 0; i < count; i++) {
        const template = newsTemplates[Math.floor(Math.random() * newsTemplates.length)];
        const minutesAgo = Math.floor(Math.random() * 60 * 24 * 3); // Up to 3 days ago
        let timeString;

        if (minutesAgo < 60) {
            timeString = `${minutesAgo} minutes ago`;
        } else if (minutesAgo < 1440) {
            timeString = `${Math.floor(minutesAgo / 60)} hours ago`;
        } else {
            timeString = `${Math.floor(minutesAgo / 1440)} days ago`;
        }

        news.push({
            headline: `${symbol} ${template}`,
            time: timeString
        });
    }

    return news;
};

