import { useState } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Chip,
  Skeleton,
  Box,
} from '@mui/material';
import { Position, PositionSide, formatCurrency, formatCompactNumber } from '@risktide/shared';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';

interface Props {
  positions: Position[];
  loading: boolean;
}

export default function PositionsTable({ positions, loading }: Props) {
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const handleChangePage = (event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  if (loading) {
    return (
      <Card>
        <CardContent>
          <Skeleton variant="text" width={200} height={40} />
          <Skeleton variant="rectangular" height={400} sx={{ mt: 2 }} />
        </CardContent>
      </Card>
    );
  }

  const paginatedPositions = positions.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  return (
    <Card>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          Positions ({positions.length})
        </Typography>

        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Symbol</TableCell>
                <TableCell>Asset Class</TableCell>
                <TableCell>Side</TableCell>
                <TableCell align="right">Quantity</TableCell>
                <TableCell align="right">Entry Price</TableCell>
                <TableCell align="right">Current Price</TableCell>
                <TableCell align="right">Market Value</TableCell>
                <TableCell align="right">Unrealized P&L</TableCell>
                <TableCell>Trader</TableCell>
                <TableCell>Book</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {paginatedPositions.map((position) => {
                const pnlPositive = position.unrealizedPnL >= 0;
                return (
                  <TableRow key={position.id} hover>
                    <TableCell>
                      <Typography variant="body2" fontWeight="medium">
                        {position.symbol}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={position.assetClass.replace(/_/g, ' ')}
                        size="small"
                        variant="outlined"
                      />
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={position.side}
                        size="small"
                        color={position.side === PositionSide.LONG ? 'success' : 'error'}
                      />
                    </TableCell>
                    <TableCell align="right">
                      {position.quantity.toLocaleString()}
                    </TableCell>
                    <TableCell align="right">{formatCurrency(position.entryPrice)}</TableCell>
                    <TableCell align="right">
                      {formatCurrency(position.currentPrice)}
                    </TableCell>
                    <TableCell align="right">
                      <Typography
                        variant="body2"
                        fontWeight="medium"
                        color={position.marketValue >= 0 ? 'success.main' : 'error.main'}
                      >
                        {formatCompactNumber(position.marketValue)}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Box display="flex" alignItems="center" justifyContent="flex-end">
                        {pnlPositive ? (
                          <TrendingUpIcon fontSize="small" sx={{ color: '#4caf50', mr: 0.5 }} />
                        ) : (
                          <TrendingDownIcon fontSize="small" sx={{ color: '#f44336', mr: 0.5 }} />
                        )}
                        <Typography
                          variant="body2"
                          fontWeight="medium"
                          color={pnlPositive ? 'success.main' : 'error.main'}
                        >
                          {formatCurrency(position.unrealizedPnL)}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell>{position.traderName}</TableCell>
                    <TableCell>
                      <Typography variant="body2" noWrap>
                        {position.book.replace(/_/g, ' ')}
                      </Typography>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>

        <TablePagination
          rowsPerPageOptions={[5, 10, 25, 50]}
          component="div"
          count={positions.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
        />
      </CardContent>
    </Card>
  );
}
