/**
 * Application-wide constants
 */

export const DEFAULT_PAGINATION_LIMIT = 50;
export const MAX_PAGINATION_LIMIT = 500;

/**
 * Risk thresholds
 */
export const RISK_THRESHOLDS = {
  VAR95_WARNING: 1000000, // $1M
  VAR95_CRITICAL: 5000000, // $5M
  VAR99_WARNING: 2000000, // $2M
  VAR99_CRITICAL: 10000000, // $10M
  POSITION_CONCENTRATION_WARNING: 0.15, // 15% of portfolio
  POSITION_CONCENTRATION_CRITICAL: 0.25, // 25% of portfolio
  SINGLE_POSITION_VALUE_WARNING: 5000000, // $5M
  SINGLE_POSITION_VALUE_CRITICAL: 10000000, // $10M
};

/**
 * Trading books
 */
export const TRADING_BOOKS = [
  'EQUITY_DESK',
  'FIXED_INCOME_DESK',
  'DERIVATIVES_DESK',
  'FX_DESK',
  'COMMODITIES_DESK',
  'PROP_TRADING',
];

/**
 * Major equity symbols
 */
export const EQUITY_SYMBOLS = [
  'AAPL', 'MSFT', 'GOOGL', 'AMZN', 'META',
  'TSLA', 'NVDA', 'JPM', 'BAC', 'GS',
  'MS', 'C', 'WFC', 'V', 'MA',
  'JNJ', 'PG', 'XOM', 'CVX', 'WMT'
];

/**
 * Currency pairs
 */
export const FX_PAIRS = [
  'EUR/USD', 'GBP/USD', 'USD/JPY', 'USD/CHF',
  'AUD/USD', 'USD/CAD', 'NZD/USD', 'EUR/GBP'
];

/**
 * Commodities
 */
export const COMMODITIES = [
  'GOLD', 'SILVER', 'CRUDE_OIL', 'NATURAL_GAS',
  'COPPER', 'PLATINUM', 'PALLADIUM'
];

/**
 * Fixed income securities
 */
export const FIXED_INCOME_SECURITIES = [
  'US10Y', 'US30Y', 'US5Y', 'US2Y',
  'CORP_AAA', 'CORP_AA', 'CORP_A', 'CORP_BBB'
];

/**
 * API configuration
 */
export const API_CONFIG = {
  TIMEOUT: 30000, // 30 seconds
  RETRY_ATTEMPTS: 3,
  RETRY_DELAY: 1000, // 1 second
};

/**
 * Date formats
 */
export const DATE_FORMATS = {
  DISPLAY: 'MMM DD, YYYY HH:mm:ss',
  ISO: 'YYYY-MM-DDTHH:mm:ss.SSSZ',
  DATE_ONLY: 'YYYY-MM-DD',
};

/**
 * Chart colors
 */
export const CHART_COLORS = {
  PRIMARY: '#1976d2',
  SECONDARY: '#dc004e',
  SUCCESS: '#4caf50',
  WARNING: '#ff9800',
  ERROR: '#f44336',
  INFO: '#2196f3',
};
