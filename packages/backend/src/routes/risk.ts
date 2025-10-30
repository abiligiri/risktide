import { Router, Request, Response } from 'express';
import { mockData } from '../data/mockGenerator';
import {
  ApiResponse,
  PortfolioRiskMetrics,
  PositionRiskMetrics,
  AssetClass,
  TimeSeriesDataPoint,
  HistoricalRiskData,
  randomBetween,
  addDays,
} from '@risktide/shared';

const router = Router();

/**
 * GET /api/risk/portfolio
 * Get portfolio-level risk metrics
 */
router.get('/portfolio', (req: Request, res: Response) => {
  try {
    const positions = mockData.getPositions();
    const allMetrics = mockData.getAllRiskMetrics();

    // Calculate portfolio metrics
    const totalValue = positions.reduce((sum, p) => sum + Math.abs(p.marketValue), 0);
    const totalVar95 = allMetrics.reduce((sum, m) => sum + m.var95, 0);
    const totalVar99 = allMetrics.reduce((sum, m) => sum + m.var99, 0);
    const totalExposure = allMetrics.reduce((sum, m) => sum + m.exposure, 0);

    // Exposure by asset class
    const exposureByAssetClass: Record<AssetClass, number> = {
      [AssetClass.EQUITY]: 0,
      [AssetClass.FIXED_INCOME]: 0,
      [AssetClass.DERIVATIVE]: 0,
      [AssetClass.FX]: 0,
      [AssetClass.COMMODITY]: 0,
    };

    positions.forEach(p => {
      exposureByAssetClass[p.assetClass] += Math.abs(p.marketValue);
    });

    // Exposure by book
    const exposureByBook: Record<string, number> = {};
    positions.forEach(p => {
      exposureByBook[p.book] = (exposureByBook[p.book] || 0) + Math.abs(p.marketValue);
    });

    // Largest positions
    const largestPositions = [...positions]
      .sort((a, b) => Math.abs(b.marketValue) - Math.abs(a.marketValue))
      .slice(0, 10);

    const portfolioMetrics: PortfolioRiskMetrics = {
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

    const response: ApiResponse<PortfolioRiskMetrics> = {
      success: true,
      data: portfolioMetrics,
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
 * GET /api/risk/position/:id
 * Get risk metrics for a specific position
 */
router.get('/position/:id', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const metrics = mockData.getRiskMetrics(id);

    if (!metrics) {
      const response: ApiResponse<never> = {
        success: false,
        error: 'Risk metrics not found',
        timestamp: new Date().toISOString(),
      };
      return res.status(404).json(response);
    }

    const response: ApiResponse<PositionRiskMetrics> = {
      success: true,
      data: metrics,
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
 * GET /api/risk/historical
 * Get historical risk data (mock time series)
 */
router.get('/historical', (req: Request, res: Response) => {
  try {
    const days = parseInt(req.query.days as string) || 30;
    const now = new Date();

    // Generate mock historical data
    const var95History: TimeSeriesDataPoint[] = [];
    const var99History: TimeSeriesDataPoint[] = [];
    const exposureHistory: TimeSeriesDataPoint[] = [];
    const pnlHistory: TimeSeriesDataPoint[] = [];

    let baseVar95 = 2000000;
    let baseVar99 = 4000000;
    let baseExposure = 50000000;
    let basePnL = 0;

    for (let i = days; i >= 0; i--) {
      const date = addDays(now, -i);
      const timestamp = date.toISOString();

      // Add some randomness to simulate realistic fluctuations
      const var95 = baseVar95 * (1 + randomBetween(-0.1, 0.1));
      const var99 = baseVar99 * (1 + randomBetween(-0.1, 0.1));
      const exposure = baseExposure * (1 + randomBetween(-0.05, 0.05));
      const pnl = basePnL + randomBetween(-100000, 150000);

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

    const historicalData: HistoricalRiskData = {
      var95History,
      var99History,
      exposureHistory,
      pnlHistory,
    };

    const response: ApiResponse<HistoricalRiskData> = {
      success: true,
      data: historicalData,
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
