import {
  Position,
  AssetClass,
  PositionSide,
  DerivativeType,
  OptionType,
  Alert,
  AlertSeverity,
  AlertStatus,
  Trade,
  PositionRiskMetrics,
  Greeks,
  EQUITY_SYMBOLS,
  FX_PAIRS,
  COMMODITIES,
  FIXED_INCOME_SECURITIES,
  TRADING_BOOKS,
  generateId,
  randomBetween,
  randomIntBetween,
  randomChoice,
  calculateMarketValue,
  calculateUnrealizedPnL,
  getCurrentTimestamp,
  addDays,
} from '@risktide/shared';

/**
 * Mock data generator for RiskTide
 */
export class MockDataGenerator {
  private positions: Map<string, Position> = new Map();
  private trades: Map<string, Trade> = new Map();
  private alerts: Map<string, Alert> = new Map();
  private riskMetrics: Map<string, PositionRiskMetrics> = new Map();

  constructor() {
    this.generateMockData();
  }

  /**
   * Generate all mock data
   */
  private generateMockData(): void {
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
  private generatePosition(): Position {
    const assetClass = randomChoice(Object.values(AssetClass));
    const side = randomChoice(Object.values(PositionSide));

    let symbol: string;
    let entryPrice: number;
    let currentPrice: number;

    switch (assetClass) {
      case AssetClass.EQUITY:
        symbol = randomChoice(EQUITY_SYMBOLS);
        entryPrice = randomBetween(50, 500);
        currentPrice = entryPrice * randomBetween(0.85, 1.15);
        break;
      case AssetClass.FX:
        symbol = randomChoice(FX_PAIRS);
        entryPrice = randomBetween(0.8, 1.5);
        currentPrice = entryPrice * randomBetween(0.95, 1.05);
        break;
      case AssetClass.COMMODITY:
        symbol = randomChoice(COMMODITIES);
        entryPrice = randomBetween(20, 2000);
        currentPrice = entryPrice * randomBetween(0.90, 1.10);
        break;
      case AssetClass.FIXED_INCOME:
        symbol = randomChoice(FIXED_INCOME_SECURITIES);
        entryPrice = randomBetween(95, 105);
        currentPrice = entryPrice * randomBetween(0.98, 1.02);
        break;
      case AssetClass.DERIVATIVE:
        symbol = `${randomChoice(EQUITY_SYMBOLS)}_OPT`;
        entryPrice = randomBetween(1, 50);
        currentPrice = entryPrice * randomBetween(0.70, 1.30);
        break;
      default:
        symbol = 'UNKNOWN';
        entryPrice = 100;
        currentPrice = 100;
    }

    const quantity = randomIntBetween(100, 10000);
    const marketValue = calculateMarketValue(quantity, currentPrice, side);
    const unrealizedPnL = calculateUnrealizedPnL(quantity, entryPrice, currentPrice, side);

    const traderNames = ['John Smith', 'Sarah Johnson', 'Michael Chen', 'Emily Davis', 'Robert Wilson'];
    const traderName = randomChoice(traderNames);

    const position: Position = {
      id: generateId('pos'),
      symbol,
      assetClass,
      side,
      quantity,
      entryPrice,
      currentPrice,
      marketValue,
      unrealizedPnL,
      realizedPnL: randomBetween(-10000, 10000),
      traderId: generateId('trader'),
      traderName,
      book: randomChoice(TRADING_BOOKS),
      entryDate: addDays(new Date(), -randomIntBetween(1, 90)).toISOString(),
      lastUpdated: getCurrentTimestamp(),
    };

    // Add derivative-specific fields
    if (assetClass === AssetClass.DERIVATIVE) {
      position.derivativeType = randomChoice(Object.values(DerivativeType));

      if (position.derivativeType === DerivativeType.OPTION) {
        position.optionType = randomChoice(Object.values(OptionType));
        position.strike = entryPrice * randomBetween(0.9, 1.1);
        position.expiry = addDays(new Date(), randomIntBetween(30, 365)).toISOString();
        position.underlyingSymbol = randomChoice(EQUITY_SYMBOLS);
      }
    }

    return position;
  }

  /**
   * Generate risk metrics for a position
   */
  private generateRiskMetrics(position: Position): PositionRiskMetrics {
    const exposure = Math.abs(position.marketValue);
    const var95 = exposure * randomBetween(0.05, 0.15);
    const var99 = exposure * randomBetween(0.10, 0.25);

    const metrics: PositionRiskMetrics = {
      positionId: position.id,
      var95,
      var99,
      exposure,
      concentrationRisk: randomBetween(0.01, 0.20),
      lastCalculated: getCurrentTimestamp(),
    };

    // Add Greeks for derivatives
    if (position.assetClass === AssetClass.DERIVATIVE && position.optionType) {
      metrics.greeks = {
        delta: randomBetween(-1, 1),
        gamma: randomBetween(0, 0.1),
        vega: randomBetween(0, 0.5),
        theta: randomBetween(-0.1, 0),
        rho: randomBetween(-0.5, 0.5),
      };
    }

    return metrics;
  }

  /**
   * Generate a trade for a position
   */
  private generateTrade(position: Position): Trade {
    return {
      id: generateId('trade'),
      positionId: position.id,
      symbol: position.symbol,
      side: position.side,
      quantity: randomIntBetween(100, 1000),
      price: position.entryPrice * randomBetween(0.95, 1.05),
      totalValue: 0, // Will be calculated
      traderId: position.traderId,
      traderName: position.traderName,
      book: position.book,
      executionTime: addDays(new Date(), -randomIntBetween(1, 30)).toISOString(),
      settlementDate: addDays(new Date(), randomIntBetween(1, 3)).toISOString(),
    };
  }

  /**
   * Generate an alert
   */
  private generateAlert(positionIds: string[]): Alert {
    const alertTypes = [
      'VAR_BREACH',
      'CONCENTRATION_RISK',
      'POSITION_LIMIT',
      'MARKET_VOLATILITY',
      'MARGIN_CALL',
    ];

    const severity = randomChoice(Object.values(AlertSeverity));
    const status = randomChoice(Object.values(AlertStatus));
    const type = randomChoice(alertTypes);

    const alert: Alert = {
      id: generateId('alert'),
      type,
      severity,
      status,
      positionId: Math.random() > 0.3 ? randomChoice(positionIds) : undefined,
      message: this.generateAlertMessage(type, severity),
      details: {
        description: `${type} alert triggered`,
        timestamp: getCurrentTimestamp(),
      },
      threshold: randomBetween(100000, 5000000),
      actualValue: randomBetween(100000, 6000000),
      createdAt: addDays(new Date(), -randomIntBetween(0, 7)).toISOString(),
    };

    if (status === AlertStatus.ACKNOWLEDGED || status === AlertStatus.RESOLVED) {
      alert.acknowledgedAt = addDays(new Date(), -randomIntBetween(0, 3)).toISOString();
      alert.acknowledgedBy = 'Risk Manager';
    }

    if (status === AlertStatus.RESOLVED) {
      alert.resolvedAt = addDays(new Date(), -randomIntBetween(0, 1)).toISOString();
      alert.resolvedBy = 'Risk Manager';
    }

    return alert;
  }

  /**
   * Generate alert message
   */
  private generateAlertMessage(type: string, severity: AlertSeverity): string {
    const messages: Record<string, string[]> = {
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
    return randomChoice(typeMessages);
  }

  /**
   * Simulate price updates
   */
  public updatePrices(): void {
    this.positions.forEach((position) => {
      // Simulate realistic price movement
      const volatility = 0.02; // 2% volatility
      const change = randomBetween(-volatility, volatility);
      position.currentPrice = position.currentPrice * (1 + change);

      // Recalculate derived values
      position.marketValue = calculateMarketValue(
        position.quantity,
        position.currentPrice,
        position.side
      );
      position.unrealizedPnL = calculateUnrealizedPnL(
        position.quantity,
        position.entryPrice,
        position.currentPrice,
        position.side
      );
      position.lastUpdated = getCurrentTimestamp();

      // Update risk metrics
      const metrics = this.riskMetrics.get(position.id);
      if (metrics) {
        const exposure = Math.abs(position.marketValue);
        metrics.var95 = exposure * randomBetween(0.05, 0.15);
        metrics.var99 = exposure * randomBetween(0.10, 0.25);
        metrics.exposure = exposure;
        metrics.lastCalculated = getCurrentTimestamp();
      }
    });
  }

  // Getters
  public getPositions(): Position[] {
    return Array.from(this.positions.values());
  }

  public getPosition(id: string): Position | undefined {
    return this.positions.get(id);
  }

  public getTrades(): Trade[] {
    return Array.from(this.trades.values());
  }

  public getAlerts(): Alert[] {
    return Array.from(this.alerts.values());
  }

  public getRiskMetrics(positionId: string): PositionRiskMetrics | undefined {
    return this.riskMetrics.get(positionId);
  }

  public getAllRiskMetrics(): PositionRiskMetrics[] {
    return Array.from(this.riskMetrics.values());
  }
}

// Singleton instance
export const mockData = new MockDataGenerator();
