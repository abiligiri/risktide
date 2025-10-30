"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const mockGenerator_1 = require("../data/mockGenerator");
const shared_1 = require("@risktide/shared");
const router = (0, express_1.Router)();
/**
 * GET /api/risk/portfolio
 * Get portfolio-level risk metrics
 */
router.get('/portfolio', (req, res) => {
    try {
        const positions = mockGenerator_1.mockData.getPositions();
        const allMetrics = mockGenerator_1.mockData.getAllRiskMetrics();
        // Calculate portfolio metrics
        const totalValue = positions.reduce((sum, p) => sum + Math.abs(p.marketValue), 0);
        const totalVar95 = allMetrics.reduce((sum, m) => sum + m.var95, 0);
        const totalVar99 = allMetrics.reduce((sum, m) => sum + m.var99, 0);
        const totalExposure = allMetrics.reduce((sum, m) => sum + m.exposure, 0);
        // Exposure by asset class
        const exposureByAssetClass = {
            [shared_1.AssetClass.EQUITY]: 0,
            [shared_1.AssetClass.FIXED_INCOME]: 0,
            [shared_1.AssetClass.DERIVATIVE]: 0,
            [shared_1.AssetClass.FX]: 0,
            [shared_1.AssetClass.COMMODITY]: 0,
        };
        positions.forEach(p => {
            exposureByAssetClass[p.assetClass] += Math.abs(p.marketValue);
        });
        // Exposure by book
        const exposureByBook = {};
        positions.forEach(p => {
            exposureByBook[p.book] = (exposureByBook[p.book] || 0) + Math.abs(p.marketValue);
        });
        // Largest positions
        const largestPositions = [...positions]
            .sort((a, b) => Math.abs(b.marketValue) - Math.abs(a.marketValue))
            .slice(0, 10);
        const portfolioMetrics = {
            totalValue,
            totalVar95,
            totalVar99,
            totalExposure,
            positionCount: positions.length,
            exposureByAssetClass,
            exposureByBook,
            largestPositions,
            calculatedAt: new Date().toISOString(),
        };
        const response = {
            success: true,
            data: portfolioMetrics,
            timestamp: new Date().toISOString(),
        };
        res.json(response);
    }
    catch (error) {
        const response = {
            success: false,
            error: error instanceof Error ? error.message : 'Unknown error',
            timestamp: new Date().toISOString(),
        };
        res.status(500).json(response);
    }
});
/**
 * GET /api/risk/position/:id
 * Get risk metrics for a specific position
 */
router.get('/position/:id', (req, res) => {
    try {
        const { id } = req.params;
        const metrics = mockGenerator_1.mockData.getRiskMetrics(id);
        if (!metrics) {
            const response = {
                success: false,
                error: 'Risk metrics not found',
                timestamp: new Date().toISOString(),
            };
            return res.status(404).json(response);
        }
        const response = {
            success: true,
            data: metrics,
            timestamp: new Date().toISOString(),
        };
        res.json(response);
    }
    catch (error) {
        const response = {
            success: false,
            error: error instanceof Error ? error.message : 'Unknown error',
            timestamp: new Date().toISOString(),
        };
        res.status(500).json(response);
    }
});
/**
 * GET /api/risk/historical
 * Get historical risk data (mock time series)
 */
router.get('/historical', (req, res) => {
    try {
        const days = parseInt(req.query.days) || 30;
        const now = new Date();
        // Generate mock historical data
        const var95History = [];
        const var99History = [];
        const exposureHistory = [];
        const pnlHistory = [];
        let baseVar95 = 2000000;
        let baseVar99 = 4000000;
        let baseExposure = 50000000;
        let basePnL = 0;
        for (let i = days; i >= 0; i--) {
            const date = (0, shared_1.addDays)(now, -i);
            const timestamp = date.toISOString();
            // Add some randomness to simulate realistic fluctuations
            const var95 = baseVar95 * (1 + (0, shared_1.randomBetween)(-0.1, 0.1));
            const var99 = baseVar99 * (1 + (0, shared_1.randomBetween)(-0.1, 0.1));
            const exposure = baseExposure * (1 + (0, shared_1.randomBetween)(-0.05, 0.05));
            const pnl = basePnL + (0, shared_1.randomBetween)(-100000, 150000);
            var95History.push({ timestamp, value: var95 });
            var99History.push({ timestamp, value: var99 });
            exposureHistory.push({ timestamp, value: exposure });
            pnlHistory.push({ timestamp, value: pnl });
            // Update base values for next iteration
            baseVar95 = var95;
            baseVar99 = var99;
            baseExposure = exposure;
            basePnL = pnl;
        }
        const historicalData = {
            var95History,
            var99History,
            exposureHistory,
            pnlHistory,
        };
        const response = {
            success: true,
            data: historicalData,
            timestamp: new Date().toISOString(),
        };
        res.json(response);
    }
    catch (error) {
        const response = {
            success: false,
            error: error instanceof Error ? error.message : 'Unknown error',
            timestamp: new Date().toISOString(),
        };
        res.status(500).json(response);
    }
});
exports.default = router;
