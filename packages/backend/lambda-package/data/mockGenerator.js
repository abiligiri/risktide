"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.mockData = exports.MockDataGenerator = void 0;
const shared_1 = require("@risktide/shared");
/**
 * Mock data generator for RiskTide
 */
class MockDataGenerator {
    constructor() {
        this.positions = new Map();
        this.trades = new Map();
        this.alerts = new Map();
        this.riskMetrics = new Map();
        this.generateMockData();
    }
    /**
     * Generate all mock data
     */
    generateMockData() {
        // Generate 80 positions
        for (let i = 0; i < 80; i++) {
            const position = this.generatePosition();
            this.positions.set(position.id, position);
            // Generate risk metrics for each position
            const metrics = this.generateRiskMetrics(position);
            this.riskMetrics.set(position.id, metrics);
            // Generate some historical trades
            if (Math.random() > 0.7) {
                const trade = this.generateTrade(position);
                this.trades.set(trade.id, trade);
            }
        }
        // Generate some alerts
        const positionIds = Array.from(this.positions.keys());
        for (let i = 0; i < 15; i++) {
            const alert = this.generateAlert(positionIds);
            this.alerts.set(alert.id, alert);
        }
    }
    /**
     * Generate a random position
     */
    generatePosition() {
        const assetClass = (0, shared_1.randomChoice)(Object.values(shared_1.AssetClass));
        const side = (0, shared_1.randomChoice)(Object.values(shared_1.PositionSide));
        let symbol;
        let entryPrice;
        let currentPrice;
        switch (assetClass) {
            case shared_1.AssetClass.EQUITY:
                symbol = (0, shared_1.randomChoice)(shared_1.EQUITY_SYMBOLS);
                entryPrice = (0, shared_1.randomBetween)(50, 500);
                currentPrice = entryPrice * (0, shared_1.randomBetween)(0.85, 1.15);
                break;
            case shared_1.AssetClass.FX:
                symbol = (0, shared_1.randomChoice)(shared_1.FX_PAIRS);
                entryPrice = (0, shared_1.randomBetween)(0.8, 1.5);
                currentPrice = entryPrice * (0, shared_1.randomBetween)(0.95, 1.05);
                break;
            case shared_1.AssetClass.COMMODITY:
                symbol = (0, shared_1.randomChoice)(shared_1.COMMODITIES);
                entryPrice = (0, shared_1.randomBetween)(20, 2000);
                currentPrice = entryPrice * (0, shared_1.randomBetween)(0.90, 1.10);
                break;
            case shared_1.AssetClass.FIXED_INCOME:
                symbol = (0, shared_1.randomChoice)(shared_1.FIXED_INCOME_SECURITIES);
                entryPrice = (0, shared_1.randomBetween)(95, 105);
                currentPrice = entryPrice * (0, shared_1.randomBetween)(0.98, 1.02);
                break;
            case shared_1.AssetClass.DERIVATIVE:
                symbol = `${(0, shared_1.randomChoice)(shared_1.EQUITY_SYMBOLS)}_OPT`;
                entryPrice = (0, shared_1.randomBetween)(1, 50);
                currentPrice = entryPrice * (0, shared_1.randomBetween)(0.70, 1.30);
                break;
            default:
                symbol = 'UNKNOWN';
                entryPrice = 100;
                currentPrice = 100;
        }
        const quantity = (0, shared_1.randomIntBetween)(100, 10000);
        const marketValue = (0, shared_1.calculateMarketValue)(quantity, currentPrice, side);
        const unrealizedPnL = (0, shared_1.calculateUnrealizedPnL)(quantity, entryPrice, currentPrice, side);
        const traderNames = ['John Smith', 'Sarah Johnson', 'Michael Chen', 'Emily Davis', 'Robert Wilson'];
        const traderName = (0, shared_1.randomChoice)(traderNames);
        const position = {
            id: (0, shared_1.generateId)('pos'),
            symbol,
            assetClass,
            side,
            quantity,
            entryPrice,
            currentPrice,
            marketValue,
            unrealizedPnL,
            realizedPnL: (0, shared_1.randomBetween)(-10000, 10000),
            traderId: (0, shared_1.generateId)('trader'),
            traderName,
            book: (0, shared_1.randomChoice)(shared_1.TRADING_BOOKS),
            entryDate: (0, shared_1.addDays)(new Date(), -(0, shared_1.randomIntBetween)(1, 90)).toISOString(),
            lastUpdated: (0, shared_1.getCurrentTimestamp)(),
        };
        // Add derivative-specific fields
        if (assetClass === shared_1.AssetClass.DERIVATIVE) {
            position.derivativeType = (0, shared_1.randomChoice)(Object.values(shared_1.DerivativeType));
            if (position.derivativeType === shared_1.DerivativeType.OPTION) {
                position.optionType = (0, shared_1.randomChoice)(Object.values(shared_1.OptionType));
                position.strike = entryPrice * (0, shared_1.randomBetween)(0.9, 1.1);
                position.expiry = (0, shared_1.addDays)(new Date(), (0, shared_1.randomIntBetween)(30, 365)).toISOString();
                position.underlyingSymbol = (0, shared_1.randomChoice)(shared_1.EQUITY_SYMBOLS);
            }
        }
        return position;
    }
    /**
     * Generate risk metrics for a position
     */
    generateRiskMetrics(position) {
        const exposure = Math.abs(position.marketValue);
        const var95 = exposure * (0, shared_1.randomBetween)(0.05, 0.15);
        const var99 = exposure * (0, shared_1.randomBetween)(0.10, 0.25);
        const metrics = {
            positionId: position.id,
            var95,
            var99,
            exposure,
            concentrationRisk: (0, shared_1.randomBetween)(0.01, 0.20),
            lastCalculated: (0, shared_1.getCurrentTimestamp)(),
        };
        // Add Greeks for derivatives
        if (position.assetClass === shared_1.AssetClass.DERIVATIVE && position.optionType) {
            metrics.greeks = {
                delta: (0, shared_1.randomBetween)(-1, 1),
                gamma: (0, shared_1.randomBetween)(0, 0.1),
                vega: (0, shared_1.randomBetween)(0, 0.5),
                theta: (0, shared_1.randomBetween)(-0.1, 0),
                rho: (0, shared_1.randomBetween)(-0.5, 0.5),
            };
        }
        return metrics;
    }
    /**
     * Generate a trade for a position
     */
    generateTrade(position) {
        return {
            id: (0, shared_1.generateId)('trade'),
            positionId: position.id,
            symbol: position.symbol,
            side: position.side,
            quantity: (0, shared_1.randomIntBetween)(100, 1000),
            price: position.entryPrice * (0, shared_1.randomBetween)(0.95, 1.05),
            totalValue: 0, // Will be calculated
            traderId: position.traderId,
            traderName: position.traderName,
            book: position.book,
            executionTime: (0, shared_1.addDays)(new Date(), -(0, shared_1.randomIntBetween)(1, 30)).toISOString(),
            settlementDate: (0, shared_1.addDays)(new Date(), (0, shared_1.randomIntBetween)(1, 3)).toISOString(),
        };
    }
    /**
     * Generate an alert
     */
    generateAlert(positionIds) {
        const alertTypes = [
            'VAR_BREACH',
            'CONCENTRATION_RISK',
            'POSITION_LIMIT',
            'MARKET_VOLATILITY',
            'MARGIN_CALL',
        ];
        const severity = (0, shared_1.randomChoice)(Object.values(shared_1.AlertSeverity));
        const status = (0, shared_1.randomChoice)(Object.values(shared_1.AlertStatus));
        const type = (0, shared_1.randomChoice)(alertTypes);
        const alert = {
            id: (0, shared_1.generateId)('alert'),
            type,
            severity,
            status,
            positionId: Math.random() > 0.3 ? (0, shared_1.randomChoice)(positionIds) : undefined,
            message: this.generateAlertMessage(type, severity),
            details: {
                description: `${type} alert triggered`,
                timestamp: (0, shared_1.getCurrentTimestamp)(),
            },
            threshold: (0, shared_1.randomBetween)(100000, 5000000),
            actualValue: (0, shared_1.randomBetween)(100000, 6000000),
            createdAt: (0, shared_1.addDays)(new Date(), -(0, shared_1.randomIntBetween)(0, 7)).toISOString(),
        };
        if (status === shared_1.AlertStatus.ACKNOWLEDGED || status === shared_1.AlertStatus.RESOLVED) {
            alert.acknowledgedAt = (0, shared_1.addDays)(new Date(), -(0, shared_1.randomIntBetween)(0, 3)).toISOString();
            alert.acknowledgedBy = 'Risk Manager';
        }
        if (status === shared_1.AlertStatus.RESOLVED) {
            alert.resolvedAt = (0, shared_1.addDays)(new Date(), -(0, shared_1.randomIntBetween)(0, 1)).toISOString();
            alert.resolvedBy = 'Risk Manager';
        }
        return alert;
    }
    /**
     * Generate alert message
     */
    generateAlertMessage(type, severity) {
        const messages = {
            VAR_BREACH: [
                'Value at Risk exceeded threshold',
                'Portfolio VaR breach detected',
                'Risk limit exceeded',
            ],
            CONCENTRATION_RISK: [
                'Position concentration too high',
                'Portfolio concentration breach',
                'Diversification limits exceeded',
            ],
            POSITION_LIMIT: [
                'Position size limit exceeded',
                'Trading limit breach',
                'Maximum position size reached',
            ],
            MARKET_VOLATILITY: [
                'High market volatility detected',
                'Unusual market conditions',
                'Volatility spike alert',
            ],
            MARGIN_CALL: [
                'Margin requirements not met',
                'Additional collateral required',
                'Margin call issued',
            ],
        };
        const typeMessages = messages[type] || ['Risk alert triggered'];
        return (0, shared_1.randomChoice)(typeMessages);
    }
    /**
     * Simulate price updates
     */
    updatePrices() {
        this.positions.forEach((position) => {
            // Simulate realistic price movement
            const volatility = 0.02; // 2% volatility
            const change = (0, shared_1.randomBetween)(-volatility, volatility);
            position.currentPrice = position.currentPrice * (1 + change);
            // Recalculate derived values
            position.marketValue = (0, shared_1.calculateMarketValue)(position.quantity, position.currentPrice, position.side);
            position.unrealizedPnL = (0, shared_1.calculateUnrealizedPnL)(position.quantity, position.entryPrice, position.currentPrice, position.side);
            position.lastUpdated = (0, shared_1.getCurrentTimestamp)();
            // Update risk metrics
            const metrics = this.riskMetrics.get(position.id);
            if (metrics) {
                const exposure = Math.abs(position.marketValue);
                metrics.var95 = exposure * (0, shared_1.randomBetween)(0.05, 0.15);
                metrics.var99 = exposure * (0, shared_1.randomBetween)(0.10, 0.25);
                metrics.exposure = exposure;
                metrics.lastCalculated = (0, shared_1.getCurrentTimestamp)();
            }
        });
    }
    // Getters
    getPositions() {
        return Array.from(this.positions.values());
    }
    getPosition(id) {
        return this.positions.get(id);
    }
    getTrades() {
        return Array.from(this.trades.values());
    }
    getAlerts() {
        return Array.from(this.alerts.values());
    }
    getRiskMetrics(positionId) {
        return this.riskMetrics.get(positionId);
    }
    getAllRiskMetrics() {
        return Array.from(this.riskMetrics.values());
    }
}
exports.MockDataGenerator = MockDataGenerator;
// Singleton instance
exports.mockData = new MockDataGenerator();
