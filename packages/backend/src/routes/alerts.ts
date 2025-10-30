import { Router, Request, Response } from 'express';
import { mockData } from '../data/mockGenerator';
import { ApiResponse, Alert, AlertSeverity, AlertStatus } from '@risktide/shared';

const router = Router();

/**
 * GET /api/alerts
 * Get all alerts with optional filters
 */
router.get('/', (req: Request, res: Response) => {
  try {
    let alerts = mockData.getAlerts();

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

    const response: ApiResponse<Alert[]> = {
      success: true,
      data: alerts,
      timestamp: new Date().toISOString(),
    };

    res.json(response);
  } catch (error) {
    const response: ApiResponse<never> = {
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
router.get('/:id', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const alert = mockData.getAlerts().find(a => a.id === id);

    if (!alert) {
      const response: ApiResponse<never> = {
        success: false,
        error: 'Alert not found',
        timestamp: new Date().toISOString(),
      };
      return res.status(404).json(response);
    }

    const response: ApiResponse<Alert> = {
      success: true,
      data: alert,
      timestamp: new Date().toISOString(),
    };

    res.json(response);
  } catch (error) {
    const response: ApiResponse<never> = {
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
router.get('/stats/summary', (req: Request, res: Response) => {
  try {
    const alerts = mockData.getAlerts();

    const stats = {
      total: alerts.length,
      active: alerts.filter(a => a.status === AlertStatus.ACTIVE).length,
      acknowledged: alerts.filter(a => a.status === AlertStatus.ACKNOWLEDGED).length,
      resolved: alerts.filter(a => a.status === AlertStatus.RESOLVED).length,
      critical: alerts.filter(a => a.severity === AlertSeverity.CRITICAL).length,
      warning: alerts.filter(a => a.severity === AlertSeverity.WARNING).length,
      info: alerts.filter(a => a.severity === AlertSeverity.INFO).length,
    };

    const response: ApiResponse<typeof stats> = {
      success: true,
      data: stats,
      timestamp: new Date().toISOString(),
    };

    res.json(response);
  } catch (error) {
    const response: ApiResponse<never> = {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
      timestamp: new Date().toISOString(),
    };
    res.status(500).json(response);
  }
});

export default router;
