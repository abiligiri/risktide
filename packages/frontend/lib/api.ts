import axios, { AxiosInstance } from 'axios';
import {
  Position,
  Alert,
  Trade,
  PortfolioRiskMetrics,
  PositionRiskMetrics,
  HistoricalRiskData,
  ApiResponse,
  PositionFilters,
} from '@risktide/shared';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

class ApiClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: `${API_BASE_URL}/api`,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }

  // Positions
  async getPositions(filters?: PositionFilters): Promise<Position[]> {
    const response = await this.client.get<ApiResponse<Position[]>>('/positions', {
      params: filters,
    });
    return response.data.data || [];
  }

  async getPosition(id: string): Promise<Position> {
    const response = await this.client.get<ApiResponse<Position>>(`/positions/${id}`);
    if (!response.data.data) {
      throw new Error('Position not found');
    }
    return response.data.data;
  }

  async updatePrices(): Promise<void> {
    await this.client.post('/positions/update-prices');
  }

  // Risk Metrics
  async getPortfolioRisk(): Promise<PortfolioRiskMetrics> {
    const response = await this.client.get<ApiResponse<PortfolioRiskMetrics>>('/risk/portfolio');
    if (!response.data.data) {
      throw new Error('Portfolio risk data not found');
    }
    return response.data.data;
  }

  async getPositionRisk(positionId: string): Promise<PositionRiskMetrics> {
    const response = await this.client.get<ApiResponse<PositionRiskMetrics>>(
      `/risk/position/${positionId}`
    );
    if (!response.data.data) {
      throw new Error('Position risk data not found');
    }
    return response.data.data;
  }

  async getHistoricalRisk(days: number = 30): Promise<HistoricalRiskData> {
    const response = await this.client.get<ApiResponse<HistoricalRiskData>>('/risk/historical', {
      params: { days },
    });
    if (!response.data.data) {
      throw new Error('Historical risk data not found');
    }
    return response.data.data;
  }

  // Alerts
  async getAlerts(filters?: { severity?: string; status?: string }): Promise<Alert[]> {
    const response = await this.client.get<ApiResponse<Alert[]>>('/alerts', {
      params: filters,
    });
    return response.data.data || [];
  }

  async getAlert(id: string): Promise<Alert> {
    const response = await this.client.get<ApiResponse<Alert>>(`/alerts/${id}`);
    if (!response.data.data) {
      throw new Error('Alert not found');
    }
    return response.data.data;
  }

  async getAlertStats(): Promise<any> {
    const response = await this.client.get<ApiResponse<any>>('/alerts/stats/summary');
    return response.data.data || {};
  }

  // Trades
  async getTrades(positionId?: string): Promise<Trade[]> {
    const response = await this.client.get<ApiResponse<Trade[]>>('/trades', {
      params: positionId ? { positionId } : undefined,
    });
    return response.data.data || [];
  }

  async getTrade(id: string): Promise<Trade> {
    const response = await this.client.get<ApiResponse<Trade>>(`/trades/${id}`);
    if (!response.data.data) {
      throw new Error('Trade not found');
    }
    return response.data.data;
  }
}

export const apiClient = new ApiClient();
