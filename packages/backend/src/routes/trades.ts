import { Router, Request, Response } from 'express';
import { mockData } from '../data/mockGenerator';
import { ApiResponse, Trade } from '@risktide/shared';

const router = Router();

/**
 * GET /api/trades
 * Get all trades
 */
router.get('/', (req: Request, res: Response) => {
  try {
    let trades = mockData.getTrades();

    // Filter by position ID if provided
    const { positionId } = req.query;
    if (positionId) {
      trades = trades.filter(t => t.positionId === positionId);
    }

    // Sort by execution time (newest first)
    trades.sort((a, b) => new Date(b.executionTime).getTime() - new Date(a.executionTime).getTime());

    const response: ApiResponse<Trade[]> = {
      success: true,
      data: trades,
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
 * GET /api/trades/:id
 * Get a specific trade by ID
 */
router.get('/:id', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const trade = mockData.getTrades().find(t => t.id === id);

    if (!trade) {
      const response: ApiResponse<never> = {
        success: false,
        error: 'Trade not found',
        timestamp: new Date().toISOString(),
      };
      return res.status(404).json(response);
    }

    const response: ApiResponse<Trade> = {
      success: true,
      data: trade,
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
