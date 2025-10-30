import {
  Card,
  CardContent,
  Typography,
  Box,
  Skeleton,
  Grid,
  Chip,
} from '@mui/material';
import { PortfolioRiskMetrics, AssetClass, formatCompactNumber } from '@risktide/shared';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';

interface Props {
  portfolioRisk: PortfolioRiskMetrics | null;
  loading: boolean;
}

const COLORS = ['#1976d2', '#4caf50', '#ff9800', '#f44336', '#9c27b0'];

export default function RiskMetricsCard({ portfolioRisk, loading }: Props) {
  if (loading || !portfolioRisk) {
    return (
      <Card>
        <CardContent>
          <Skeleton variant="text" width={200} height={40} />
          <Skeleton variant="rectangular" height={300} sx={{ mt: 2 }} />
        </CardContent>
      </Card>
    );
  }

  const assetClassData = Object.entries(portfolioRisk.exposureByAssetClass)
    .filter(([_, value]) => value > 0)
    .map(([name, value]) => ({
      name: name.replace(/_/g, ' '),
      value,
    }));

  const bookData = Object.entries(portfolioRisk.exposureByBook)
    .sort(([_, a], [__, b]) => b - a)
    .slice(0, 5)
    .map(([name, value]) => ({
      name: name.replace(/_/g, ' '),
      value,
    }));

  return (
    <Card>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          Risk Distribution
        </Typography>

        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" gutterBottom sx={{ mt: 2 }}>
              Exposure by Asset Class
            </Typography>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={assetClassData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {assetClassData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value: number) => formatCompactNumber(value)} />
              </PieChart>
            </ResponsiveContainer>
          </Grid>

          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" gutterBottom sx={{ mt: 2 }}>
              Top 5 Books by Exposure
            </Typography>
            <Box sx={{ mt: 2 }}>
              {bookData.map((book, index) => (
                <Box key={book.name} sx={{ mb: 2 }}>
                  <Box display="flex" justifyContent="space-between" mb={0.5}>
                    <Typography variant="body2">{book.name}</Typography>
                    <Typography variant="body2" fontWeight="bold">
                      {formatCompactNumber(book.value)}
                    </Typography>
                  </Box>
                  <Box
                    sx={{
                      height: 8,
                      backgroundColor: '#e0e0e0',
                      borderRadius: 1,
                      overflow: 'hidden',
                    }}
                  >
                    <Box
                      sx={{
                        height: '100%',
                        width: `${(book.value / bookData[0].value) * 100}%`,
                        backgroundColor: COLORS[index % COLORS.length],
                      }}
                    />
                  </Box>
                </Box>
              ))}
            </Box>
          </Grid>

          <Grid item xs={12}>
            <Typography variant="subtitle2" gutterBottom>
              Portfolio Statistics
            </Typography>
            <Box display="flex" flexWrap="wrap" gap={1} mt={1}>
              <Chip
                label={`${portfolioRisk.positionCount} Positions`}
                color="primary"
                variant="outlined"
              />
              <Chip
                label={`VaR Ratio: ${((portfolioRisk.totalVar95 / portfolioRisk.totalValue) * 100).toFixed(2)}%`}
                color="warning"
                variant="outlined"
              />
              <Chip
                label={`Total Exposure: ${formatCompactNumber(portfolioRisk.totalExposure)}`}
                color="success"
                variant="outlined"
              />
            </Box>
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  );
}
