"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const mockGenerator_1 = require("../data/mockGenerator");
const router = (0, express_1.Router)();
/**
 * GET /api/trades
 * Get all trades
 */
router.get('/', (req, res) => {
    try {
        let trades = mockGenerator_1.mockData.getTrades();
        // Filter by position ID if provided
        const { positionId } = req.query;
        if (positionId) {
            trades = trades.filter(t => t.positionId === positionId);
        }
        // Sort by execution time (newest first)
        trades.sort((a, b) => new Date(b.executionTime).getTime() - new Date(a.executionTime).getTime());
        const response = {
            success: true,
            data: trades,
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
 * GET /api/trades/:id
 * Get a specific trade by ID
 */
router.get('/:id', (req, res) => {
    try {
        const { id } = req.params;
        const trade = mockGenerator_1.mockData.getTrades().find(t => t.id === id);
        if (!trade) {
            const response = {
                success: false,
                error: 'Trade not found',
                timestamp: new Date().toISOString(),
            };
            return res.status(404).json(response);
        }
        const response = {
            success: true,
            data: trade,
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
