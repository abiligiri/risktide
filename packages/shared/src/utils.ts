import { Position, PositionSide } from './types';

/**
 * Calculate market value for a position
 */
export function calculateMarketValue(
  quantity: number,
  currentPrice: number,
  side: PositionSide
): number {
  const value = quantity * currentPrice;
  return side === PositionSide.SHORT ? -value : value;
}

/**
 * Calculate unrealized P&L
 */
export function calculateUnrealizedPnL(
  quantity: number,
  entryPrice: number,
  currentPrice: number,
  side: PositionSide
): number {
  const priceChange = currentPrice - entryPrice;
  const pnl = quantity * priceChange;
  return side === PositionSide.SHORT ? -pnl : pnl;
}

/**
 * Calculate percentage change
 */
export function calculatePercentageChange(
  initial: number,
  current: number
): number {
  if (initial === 0) return 0;
  return ((current - initial) / initial) * 100;
}

/**
 * Format currency
 */
export function formatCurrency(value: number, decimals: number = 2): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

/**
 * Format percentage
 */
export function formatPercentage(value: number, decimals: number = 2): string {
  return `${value.toFixed(decimals)}%`;
}

/**
 * Format large numbers with K, M, B suffixes
 */
export function formatCompactNumber(value: number): string {
  const absValue = Math.abs(value);
  const sign = value < 0 ? '-' : '';

  if (absValue >= 1e9) {
    return `${sign}$${(absValue / 1e9).toFixed(2)}B`;
  } else if (absValue >= 1e6) {
    return `${sign}$${(absValue / 1e6).toFixed(2)}M`;
  } else if (absValue >= 1e3) {
    return `${sign}$${(absValue / 1e3).toFixed(2)}K`;
  } else {
    return `${sign}$${absValue.toFixed(2)}`;
  }
}

/**
 * Generate a random number between min and max
 */
export function randomBetween(min: number, max: number): number {
  return Math.random() * (max - min) + min;
}

/**
 * Generate a random integer between min and max (inclusive)
 */
export function randomIntBetween(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * Pick a random item from an array
 */
export function randomChoice<T>(array: T[]): T {
  return array[Math.floor(Math.random() * array.length)];
}

/**
 * Generate a unique ID
 */
export function generateId(prefix: string = ''): string {
  const timestamp = Date.now().toString(36);
  const randomStr = Math.random().toString(36).substring(2, 9);
  return prefix ? `${prefix}_${timestamp}_${randomStr}` : `${timestamp}_${randomStr}`;
}

/**
 * Sleep for a given number of milliseconds
 */
export function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Calculate Value at Risk (simplified historical method)
 */
export function calculateVaR(
  returns: number[],
  confidenceLevel: number = 0.95
): number {
  if (returns.length === 0) return 0;

  const sortedReturns = [...returns].sort((a, b) => a - b);
  const index = Math.floor((1 - confidenceLevel) * sortedReturns.length);
  return Math.abs(sortedReturns[index] || 0);
}

/**
 * Validate position data
 */
export function isValidPosition(position: any): position is Position {
  return (
    typeof position === 'object' &&
    position !== null &&
    typeof position.id === 'string' &&
    typeof position.symbol === 'string' &&
    typeof position.quantity === 'number' &&
    typeof position.entryPrice === 'number' &&
    typeof position.currentPrice === 'number'
  );
}

/**
 * Get current ISO timestamp
 */
export function getCurrentTimestamp(): string {
  return new Date().toISOString();
}

/**
 * Parse date string to Date object
 */
export function parseDate(dateString: string): Date {
  return new Date(dateString);
}

/**
 * Add days to a date
 */
export function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

/**
 * Get date range for historical data
 */
export function getDateRange(days: number): { start: Date; end: Date } {
  const end = new Date();
  const start = addDays(end, -days);
  return { start, end };
}
