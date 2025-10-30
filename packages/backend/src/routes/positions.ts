import { Router, Request, Response } from 'express';
import { mockData } from '../data/mockGenerator';
import { ApiResponse, Position, PositionFilters } from '@risktide/shared';

const router = Router();

/**
 * GET /api/positions
 * Get all positions with optional filters
 */
router.get('/', (req: Request, res: Response) => {
  try {
    let positions = mockData.getPositions();

    // Apply filters
    const { assetClass, book, traderId, symbol } = req.query as Partial<PositionFilters>;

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
      positions = positions.filter(p => p.symbol.toLowerCase().includes((symbol as string).toLowerCase()));
    }

    const response: ApiResponse<Position[]> = {
      success: true,
      data: positions,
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
 * GET /api/positions/:id
 * Get a specific position by ID
 */
router.get('/:id', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const position = mockData.getPosition(id);

    if (!position) {
      const response: ApiResponse<never> = {
        success: false,
        error: 'Position not found',
        timestamp: new Date().toISOString(),
      };
      return res.status(404).json(response);
    }

    const response: ApiResponse<Position> = {
      success: true,
      data: position,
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
 * POST /api/positions/update-prices
 * Simulate price updates (for demo purposes)
 */
router.post('/update-prices', (req: Request, res: Response) => {
  try {
    mockData.updatePrices();

    const response: ApiResponse<{ message: string }> = {
      success: true,
      data: { message: 'Prices updated successfully' },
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
