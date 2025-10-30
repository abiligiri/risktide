/**
 * Asset Classes supported by RiskTide
 */
export enum AssetClass {
  EQUITY = 'EQUITY',
  FIXED_INCOME = 'FIXED_INCOME',
  DERIVATIVE = 'DERIVATIVE',
  FX = 'FX',
  COMMODITY = 'COMMODITY',
}

/**
 * Position side
 */
export enum PositionSide {
  LONG = 'LONG',
  SHORT = 'SHORT',
}

/**
 * Derivative types
 */
export enum DerivativeType {
  OPTION = 'OPTION',
  FUTURE = 'FUTURE',
  SWAP = 'SWAP',
  FORWARD = 'FORWARD',
}

/**
 * Option types
 */
export enum OptionType {
  CALL = 'CALL',
  PUT = 'PUT',
}

/**
 * Alert severity levels
 */
export enum AlertSeverity {
  INFO = 'INFO',
  WARNING = 'WARNING',
  CRITICAL = 'CRITICAL',
}

/**
 * Alert status
 */
export enum AlertStatus {
  ACTIVE = 'ACTIVE',
  ACKNOWLEDGED = 'ACKNOWLEDGED',
  RESOLVED = 'RESOLVED',
}

/**
 * Trading Position
 */
export interface Position {
  id: string;
  symbol: string;
  assetClass: AssetClass;
  side: PositionSide;
  quantity: number;
  entryPrice: number;
  currentPrice: number;
  marketValue: number;
  unrealizedPnL: number;
  realizedPnL: number;
  traderId: string;
  traderName: string;
  book: string;
  entryDate: string;
  lastUpdated: string;

  // For derivatives
  derivativeType?: DerivativeType;
  optionType?: OptionType;
  strike?: number;
  expiry?: string;
  underlyingSymbol?: string;
}

/**
 * Greeks for options
 */
export interface Greeks {
  delta: number;
  gamma: number;
  vega: number;
  theta: number;
  rho: number;
}

/**
 * Risk Metrics for a position
 */
export interface PositionRiskMetrics {
  positionId: string;
  var95: number; // Value at Risk 95% confidence
  var99: number; // Value at Risk 99% confidence
  exposure: number;
  concentrationRisk: number;
  greeks?: Greeks;
  lastCalculated: string;
}

/**
 * Portfolio-level Risk Metrics
 */
export interface PortfolioRiskMetrics {
  totalValue: number;
  totalVar95: number;
  totalVar99: number;
  totalExposure: number;
  positionCount: number;
  exposureByAssetClass: Record<AssetClass, number>;
  exposureByBook: Record<string, number>;
  largestPositions: Position[];
  calculatedAt: string;
}

/**
 * Risk Alert
 */
export interface Alert {
  id: string;
  type: string;
  severity: AlertSeverity;
  status: AlertStatus;
  positionId?: string;
  message: string;
  details: Record<string, any>;
  threshold?: number;
  actualValue?: number;
  createdAt: string;
  acknowledgedAt?: string;
  acknowledgedBy?: string;
  resolvedAt?: string;
  resolvedBy?: string;
}

/**
 * Trade Record
 */
export interface Trade {
  id: string;
  positionId: string;
  symbol: string;
  side: PositionSide;
  quantity: number;
  price: number;
  totalValue: number;
  traderId: string;
  traderName: string;
  book: string;
  executionTime: string;
  settlementDate: string;
}

/**
 * User/Trader
 */
export interface User {
  id: string;
  name: string;
  email: string;
  role: 'TRADER' | 'RISK_MANAGER' | 'COMPLIANCE' | 'ADMIN';
  books: string[];
  createdAt: string;
}

/**
 * API Response wrapper
 */
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  timestamp: string;
}

/**
 * Pagination parameters
 */
export interface PaginationParams {
  limit?: number;
  offset?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

/**
 * Paginated response
 */
export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  limit: number;
  offset: number;
  hasMore: boolean;
}

/**
 * Filter options for positions
 */
export interface PositionFilters {
  assetClass?: AssetClass;
  book?: string;
  traderId?: string;
  symbol?: string;
  minValue?: number;
  maxValue?: number;
}

/**
 * Time series data point
 */
export interface TimeSeriesDataPoint {
  timestamp: string;
  value: number;
  label?: string;
}

/**
 * Historical risk data
 */
export interface HistoricalRiskData {
  var95History: TimeSeriesDataPoint[];
  var99History: TimeSeriesDataPoint[];
  exposureHistory: TimeSeriesDataPoint[];
  pnlHistory: TimeSeriesDataPoint[];
}
