'use client';

import { useState, useEffect } from 'react';
import {
  Container,
  Grid,
  Typography,
  Box,
  AppBar,
  Toolbar,
  IconButton,
  Button,
} from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import { Position, PortfolioRiskMetrics, Alert } from '@risktide/shared';
import { apiClient } from '../lib/api';
import PortfolioSummary from '../components/PortfolioSummary';
import PositionsTable from '../components/PositionsTable';
import RiskMetricsCard from '../components/RiskMetricsCard';
import AlertsPanel from '../components/AlertsPanel';

export default function Home() {
  const [positions, setPositions] = useState<Position[]>([]);
  const [portfolioRisk, setPortfolioRisk] = useState<PortfolioRiskMetrics | null>(null);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());

  const fetchData = async () => {
    try {
      setLoading(true);
      const [positionsData, riskData, alertsData] = await Promise.all([
        apiClient.getPositions(),
        apiClient.getPortfolioRisk(),
        apiClient.getAlerts(),
      ]);

      setPositions(positionsData);
      setPortfolioRisk(riskData);
      setAlerts(alertsData);
      setLastUpdate(new Date());
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    await apiClient.updatePrices();
    await fetchData();
  };

  useEffect(() => {
    fetchData();

    // Auto-refresh every 30 seconds
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <>
      <AppBar position="static" elevation={2}>
        <Toolbar>
          <TrendingUpIcon sx={{ mr: 2 }} />
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            RiskTide - Trading Risk Analytics
          </Typography>
          <Typography variant="body2" sx={{ mr: 2 }}>
            Last updated: {lastUpdate.toLocaleTimeString()}
          </Typography>
          <Button
            color="inherit"
            startIcon={<RefreshIcon />}
            onClick={handleRefresh}
            disabled={loading}
          >
            Refresh
          </Button>
        </Toolbar>
      </AppBar>

      <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
        <Grid container spacing={3}>
          {/* Portfolio Summary */}
          <Grid item xs={12}>
            <PortfolioSummary portfolioRisk={portfolioRisk} loading={loading} />
          </Grid>

          {/* Risk Metrics and Alerts */}
          <Grid item xs={12} md={8}>
            <RiskMetricsCard portfolioRisk={portfolioRisk} loading={loading} />
          </Grid>

          <Grid item xs={12} md={4}>
            <AlertsPanel alerts={alerts} loading={loading} />
          </Grid>

          {/* Positions Table */}
          <Grid item xs={12}>
            <PositionsTable positions={positions} loading={loading} />
          </Grid>
        </Grid>
      </Container>
    </>
  );
}
