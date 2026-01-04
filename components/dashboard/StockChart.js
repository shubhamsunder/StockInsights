
import { createChart, ColorType, CandlestickSeries, LineSeries } from 'lightweight-charts';
import React, { useEffect, useRef } from 'react';
import { SMA } from 'technicalindicators';
import styles from './StockChart.module.css';

export default function StockChart({ data, symbol }) {
    const chartContainerRef = useRef();

    useEffect(() => {
        if (!data || data.length === 0 || !chartContainerRef.current) return;

        const chart = createChart(chartContainerRef.current, {
            layout: {
                background: { type: ColorType.Solid, color: 'transparent' },
                textColor: '#94a3b8',
            },
            grid: {
                vertLines: { color: 'rgba(255, 255, 255, 0.05)' },
                horzLines: { color: 'rgba(255, 255, 255, 0.05)' },
            },
            width: chartContainerRef.current.clientWidth,
            height: 400,
            timeScale: {
                borderColor: 'rgba(255, 255, 255, 0.1)',
                timeVisible: true,
            },
        });

        // v5 API: addSeries(CandlestickSeries, options)
        const candlestickSeries = chart.addSeries(CandlestickSeries, {
            upColor: '#10b981',
            downColor: '#ef4444',
            borderVisible: false,
            wickUpColor: '#10b981',
            wickDownColor: '#ef4444',
        });

        // Sort data chronologically
        const sortedData = [...data].sort((a, b) => new Date(a.date) - new Date(b.date));

        // Format for candlestick
        const chartData = sortedData.map(item => ({
            time: new Date(item.date).getTime() / 1000,
            open: item.open,
            high: item.high,
            low: item.low,
            close: item.close,
        }));

        candlestickSeries.setData(chartData);

        // Calculate SMA 50
        const closes = sortedData.map(d => d.close);
        if (closes.length >= 50) {
            const sma50Values = SMA.calculate({ period: 50, values: closes });
            const sma50Data = sortedData.slice(49).map((d, i) => ({
                time: new Date(d.date).getTime() / 1000,
                value: sma50Values[i],
            }));

            // v5 API: addSeries(LineSeries, options)
            const sma50Series = chart.addSeries(LineSeries, {
                color: '#3b82f6',
                lineWidth: 2,
                title: 'SMA 50',
            });
            sma50Series.setData(sma50Data);
        }

        // Calculate SMA 200
        if (closes.length >= 200) {
            const sma200Values = SMA.calculate({ period: 200, values: closes });
            const sma200Data = sortedData.slice(199).map((d, i) => ({
                time: new Date(d.date).getTime() / 1000,
                value: sma200Values[i],
            }));

            const sma200Series = chart.addSeries(LineSeries, {
                color: '#8b5cf6',
                lineWidth: 2,
                title: 'SMA 200',
            });
            sma200Series.setData(sma200Data);
        }

        const handleResize = () => {
            if (chartContainerRef.current) {
                chart.applyOptions({ width: chartContainerRef.current.clientWidth });
            }
        };

        window.addEventListener('resize', handleResize);

        return () => {
            window.removeEventListener('resize', handleResize);
            chart.remove();
        };
    }, [data]);

    return (
        <div className={styles.chartWrapper}>
            <div className={styles.chartHeader}>
                <span className={styles.symbol}>{symbol} Historical Chart</span>
            </div>
            <div ref={chartContainerRef} className={styles.chartContainer} />
        </div>
    );
}
