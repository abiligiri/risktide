import { Card, CardContent, Grid, Typography, Box, Skeleton } from '@mui/material';
import { PortfolioRiskMetrics, formatCurrency, formatCompactNumber } from '@risktide/shared';
import AccountBalanceIcon from '@mui/icons-material/AccountBalance';
import ShowChartIcon from '@mui/icons-material/ShowChart';
import WarningIcon from '@mui/icons-material/Warning';
import AssessmentIcon from '@mui/icons-material/Assessment';

interface Props {
  portfolioRisk: PortfolioRiskMetrics | null;
  loading: boolean;
}

interface MetricCardProps {
  title: string;
  value: string;
  icon: React.ReactNode;
  color: string;
}

function MetricCard({ title, value, icon, color }: MetricCardProps) {
  return (
    <Card>
      <CardContent>
        <Box display="flex" alignItems="center" mb={1}>
          <Box
            sx={{
              backgroundColor: `${color}20`,
              borderRadius: 2,
              p: 1,
              mr: 2,
              display: 'flex',
              alignItems: 'center',
            }}
          >
            {icon}
          </Box>
          <Typography variant="body2" color="text.secondary">
            {title}
          </Typography>
        </Box>
        <Typography variant="h5" fontWeight="bold">
          {value}
        </Typography>
      </CardContent>
    </Card>
  );
}

export default function PortfolioSummary({ portfolioRisk, loading }: Props) {
  if (loading || !portfolioRisk) {
    return (
      <Grid container spacing={2}>
        {[1, 2, 3, 4].map((i) => (
          <Grid item xs={12} sm={6} md={3} key={i}>
            <Card>
              <CardContent>
                <Skeleton variant="rectangular" height={80} />
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    );
  }

  return (
    <Grid container spacing={2}>
      <Grid item xs={12} sm={6} md={3}>
        <MetricCard
          title="Total Portfolio Value"
          value={formatCompactNumber(portfolioRisk.totalValue)}
          icon={<AccountBalanceIcon sx={{ color: '#1976d2' }} />}
          color="#1976d2"
        />
      </Grid>

      <Grid item xs={12} sm={6} md={3}>
        <MetricCard
          title="Total Exposure"
          value={formatCompactNumber(portfolioRisk.totalExposure)}
          icon={<ShowChartIcon sx={{ color: '#4caf50' }} />}
          color="#4caf50"
        />
      </Grid>

      <Grid item xs={12} sm={6} md={3}>
        <MetricCard
          title="VaR (95%)"
          value={formatCompactNumber(portfolioRisk.totalVar95)}
          icon={<WarningIcon sx={{ color: '#ff9800' }} />}
          color="#ff9800"
        />
      </Grid>

      <Grid item xs={12} sm={6} md={3}>
        <MetricCard
          title="VaR (99%)"
          value={formatCompactNumber(portfolioRisk.totalVar99)}
          icon={<AssessmentIcon sx={{ color: '#f44336' }} />}
          color="#f44336"
        />
      </Grid>
    </Grid>
  );
}
