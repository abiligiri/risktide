import {
  Card,
  CardContent,
  Typography,
  Box,
  Chip,
  List,
  ListItem,
  ListItemText,
  Divider,
  Skeleton,
} from '@mui/material';
import { Alert, AlertSeverity, AlertStatus } from '@risktide/shared';
import WarningIcon from '@mui/icons-material/Warning';
import ErrorIcon from '@mui/icons-material/Error';
import InfoIcon from '@mui/icons-material/Info';

interface Props {
  alerts: Alert[];
  loading: boolean;
}

function getSeverityIcon(severity: AlertSeverity) {
  switch (severity) {
    case AlertSeverity.CRITICAL:
      return <ErrorIcon fontSize="small" sx={{ color: '#f44336' }} />;
    case AlertSeverity.WARNING:
      return <WarningIcon fontSize="small" sx={{ color: '#ff9800' }} />;
    case AlertSeverity.INFO:
      return <InfoIcon fontSize="small" sx={{ color: '#2196f3' }} />;
  }
}

function getSeverityColor(severity: AlertSeverity): 'error' | 'warning' | 'info' {
  switch (severity) {
    case AlertSeverity.CRITICAL:
      return 'error';
    case AlertSeverity.WARNING:
      return 'warning';
    case AlertSeverity.INFO:
      return 'info';
  }
}

function getStatusColor(status: AlertStatus): 'default' | 'success' | 'warning' {
  switch (status) {
    case AlertStatus.ACTIVE:
      return 'warning';
    case AlertStatus.ACKNOWLEDGED:
      return 'default';
    case AlertStatus.RESOLVED:
      return 'success';
  }
}

export default function AlertsPanel({ alerts, loading }: Props) {
  if (loading) {
    return (
      <Card>
        <CardContent>
          <Skeleton variant="text" width={150} height={40} />
          {[1, 2, 3].map((i) => (
            <Box key={i} mt={2}>
              <Skeleton variant="rectangular" height={60} />
            </Box>
          ))}
        </CardContent>
      </Card>
    );
  }

  const activeAlerts = alerts.filter((a) => a.status === AlertStatus.ACTIVE);
  const recentAlerts = alerts.slice(0, 5);

  return (
    <Card>
      <CardContent>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
          <Typography variant="h6">Alerts</Typography>
          <Chip
            label={`${activeAlerts.length} Active`}
            color={activeAlerts.length > 0 ? 'error' : 'success'}
            size="small"
          />
        </Box>

        {recentAlerts.length === 0 ? (
          <Box textAlign="center" py={4}>
            <Typography variant="body2" color="text.secondary">
              No alerts
            </Typography>
          </Box>
        ) : (
          <List disablePadding>
            {recentAlerts.map((alert, index) => (
              <Box key={alert.id}>
                {index > 0 && <Divider />}
                <ListItem alignItems="flex-start" disableGutters>
                  <ListItemText
                    primary={
                      <Box display="flex" alignItems="center" gap={1} mb={0.5}>
                        {getSeverityIcon(alert.severity)}
                        <Typography variant="body2" fontWeight="medium">
                          {alert.type.replace(/_/g, ' ')}
                        </Typography>
                      </Box>
                    }
                    secondary={
                      <>
                        <Typography variant="body2" color="text.secondary" gutterBottom>
                          {alert.message}
                        </Typography>
                        <Box display="flex" gap={1} mt={1}>
                          <Chip
                            label={alert.severity}
                            color={getSeverityColor(alert.severity)}
                            size="small"
                          />
                          <Chip
                            label={alert.status}
                            color={getStatusColor(alert.status)}
                            size="small"
                            variant="outlined"
                          />
                        </Box>
                      </>
                    }
                  />
                </ListItem>
              </Box>
            ))}
          </List>
        )}
      </CardContent>
    </Card>
  );
}
