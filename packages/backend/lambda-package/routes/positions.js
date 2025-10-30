"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const mockGenerator_1 = require("../data/mockGenerator");
const router = (0, express_1.Router)();
/**
 * GET /api/positions
 * Get all positions with optional filters
 */
router.get('/', (req, res) => {
    try {
        let positions = mockGenerator_1.mockData.getPositions();
        // Apply filters
        const { assetClass, book, traderId, symbol } = req.query;
        if (assetClass) {
            positions = positions.filter(p => p.assetClass === assetClass);
        }
        if (book) {
            positions = positions.filter(p => p.book === book);
        }
        if (traderId) {
            positions = positions.filter(p => p.traderId === traderId);
        }
        if (symbol) {
            positions = positions.filter(p => p.symbol.toLowerCase().includes(symbol.toLowerCase()));
        }
        const response = {
            success: true,
            data: positions,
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
 * GET /api/positions/:id
 * Get a specific position by ID
 */
router.get('/:id', (req, res) => {
    try {
        const { id } = req.params;
        const position = mockGenerator_1.mockData.getPosition(id);
        if (!position) {
            const response = {
                success: false,
                error: 'Position not found',
                timestamp: new Date().toISOString(),
            };
            return res.status(404).json(response);
        }
        const response = {
            success: true,
            data: position,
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
 * POST /api/positions/update-prices
 * Simulate price updates (for demo purposes)
 */
router.post('/update-prices', (req, res) => {
    try {
        mockGenerator_1.mockData.updatePrices();
        const response = {
            success: true,
            data: { message: 'Prices updated successfully' },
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
