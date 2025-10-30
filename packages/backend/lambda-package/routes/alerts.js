"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const mockGenerator_1 = require("../data/mockGenerator");
const shared_1 = require("@risktide/shared");
const router = (0, express_1.Router)();
/**
 * GET /api/alerts
 * Get all alerts with optional filters
 */
router.get('/', (req, res) => {
    try {
        let alerts = mockGenerator_1.mockData.getAlerts();
        // Apply filters
        const { severity, status } = req.query;
        if (severity) {
            alerts = alerts.filter(a => a.severity === severity);
        }
        if (status) {
            alerts = alerts.filter(a => a.status === status);
        }
        // Sort by creation date (newest first)
        alerts.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        const response = {
            success: true,
            data: alerts,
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
 * GET /api/alerts/:id
 * Get a specific alert by ID
 */
router.get('/:id', (req, res) => {
    try {
        const { id } = req.params;
        const alert = mockGenerator_1.mockData.getAlerts().find(a => a.id === id);
        if (!alert) {
            const response = {
                success: false,
                error: 'Alert not found',
                timestamp: new Date().toISOString(),
            };
            return res.status(404).json(response);
        }
        const response = {
            success: true,
            data: alert,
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
 * GET /api/alerts/stats
 * Get alert statistics
 */
router.get('/stats/summary', (req, res) => {
    try {
        const alerts = mockGenerator_1.mockData.getAlerts();
        const stats = {
            total: alerts.length,
            active: alerts.filter(a => a.status === shared_1.AlertStatus.ACTIVE).length,
            acknowledged: alerts.filter(a => a.status === shared_1.AlertStatus.ACKNOWLEDGED).length,
            resolved: alerts.filter(a => a.status === shared_1.AlertStatus.RESOLVED).length,
            critical: alerts.filter(a => a.severity === shared_1.AlertSeverity.CRITICAL).length,
            warning: alerts.filter(a => a.severity === shared_1.AlertSeverity.WARNING).length,
            info: alerts.filter(a => a.severity === shared_1.AlertSeverity.INFO).length,
        };
        const response = {
            success: true,
            data: stats,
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
