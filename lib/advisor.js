
import { RSI, MACD, BollingerBands, SMA, OBV } from 'technicalindicators';

/**
 * Analyzes stock data using multiple technical indicators.
 * @param {Array<number>} closes - Array of closing prices.
 * @param {Array<number>} highs - Array of high prices (for BB).
 * @param {Array<number>} lows - Array of low prices (for BB).
 * @param {Array<number>} volumes - Array of volumes (for OBV).
 * @returns {Object} Analysis result with action and confidence.
 */
export function analyzeStock(closes, highs, lows, volumes) {
    if (!closes || closes.length < 50) {
        return {
            action: 'HOLD',
            confidence: 0,
            reasons: ['Insufficient Data (Need at least 50 days)'],
            indicators: {}
        };
    }

    const currentPrice = closes[closes.length - 1];
    let score = 0; // -10 to +10
    let reasons = [];

    // 1. RSI (14)
    const rsiValues = RSI.calculate({ values: closes, period: 14 });
    const currentRsi = rsiValues[rsiValues.length - 1];

    if (currentRsi > 70) {
        score -= 3;
        reasons.push(`RSI Overbought (${currentRsi.toFixed(1)})`);
    } else if (currentRsi < 30) {
        score += 3;
        reasons.push(`RSI Oversold (${currentRsi.toFixed(1)})`);
    }

    // 2. MACD (12, 26, 9)
    const macdInput = {
        values: closes,
        fastPeriod: 12,
        slowPeriod: 26,
        signalPeriod: 9,
        SimpleMAOscillator: false,
        SimpleMASignal: false
    };
    const macdValues = MACD.calculate(macdInput);
    const currentMacd = macdValues[macdValues.length - 1];

    if (currentMacd && currentMacd.MACD > currentMacd.signal) {
        score += 2;
        reasons.push('MACD Bullish Crossover');
    } else if (currentMacd && currentMacd.MACD < currentMacd.signal) {
        score -= 2;
        reasons.push('MACD Bearish Crossover');
    }

    // 3. Bollinger Bands (20, 2)
    const bbInput = {
        period: 20,
        values: closes,
        stdDev: 2
    };
    const bbValues = BollingerBands.calculate(bbInput);
    const currentBB = bbValues[bbValues.length - 1];

    if (currentBB) {
        if (currentPrice < currentBB.lower) {
            score += 2; // Price below lower band -> Potential Buy
            reasons.push('Price below Lower Bollinger Band');
        } else if (currentPrice > currentBB.upper) {
            score -= 2; // Price above upper band -> Potential Sell
            reasons.push('Price above Upper Bollinger Band');
        }
    }

    // 4. SMA Trend (50 & 200)
    const sma50Values = SMA.calculate({ period: 50, values: closes });
    const currentSMA50 = sma50Values[sma50Values.length - 1];

    const sma200Values = SMA.calculate({ period: 200, values: closes });
    // Handle case where we might not have enough data for 200 SMA
    const currentSMA200 = sma200Values.length > 0 ? sma200Values[sma200Values.length - 1] : null;

    if (currentPrice > currentSMA50) {
        score += 1;
        reasons.push('Price above 50 SMA');
    } else {
        score -= 1;
        reasons.push('Price below 50 SMA');
    }

    if (currentSMA200) {
        if (currentPrice > currentSMA200) {
            score += 2;
            reasons.push('Price above 200 SMA (Long-term Bullish)');
        } else {
            score -= 2;
            reasons.push('Price below 200 SMA (Long-term Bearish)');
        }

        // Crossover Check (Golden Cross)
        if (currentSMA50 > currentSMA200) {
            score += 1;
            reasons.push('Golden Cross (50 > 200 SMA)');
        } else if (currentSMA50 < currentSMA200) {
            score -= 1;
            reasons.push('Death Cross (50 < 200 SMA)');
        }
    }

    // Determine Action
    let action = 'HOLD';
    let confidence = 50; // Base confidence

    if (score >= 3) {
        action = 'BUY';
        confidence = Math.min(95, 50 + (score * 5));
    } else if (score <= -3) {
        action = 'SELL';
        confidence = Math.min(95, 50 + (Math.abs(score) * 5));
    } else {
        confidence = 50 + (Math.abs(score) * 5); // Confidence in holding
    }

    return {
        action,
        confidence,
        reasons,
        indicators: {
            rsi: currentRsi,
            macd: currentMacd,
            bb: currentBB,
            sma50: currentSMA50
        }
    };
}
