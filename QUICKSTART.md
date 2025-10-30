# RiskTide Quick Start Guide

Get RiskTide up and running in 5 minutes!

## Option 1: Automated Setup (Recommended)

```bash
cd risktide
./scripts/setup.sh
```

Then follow the on-screen instructions to start the backend and frontend.

## Option 2: Manual Setup

### Step 1: Install & Build

```bash
cd risktide
npm install
npm run build
```

### Step 2: Start Backend

Open a new terminal:

```bash
cd risktide/packages/backend
npm run dev
```

You should see:
```
RiskTide API server running on port 3001
Health check: http://localhost:3001/health
```

### Step 3: Start Frontend

Open another terminal:

```bash
cd risktide/packages/frontend
npm run dev
```

You should see:
```
- Local:        http://localhost:3000
```

### Step 4: Open Browser

Visit: **http://localhost:3000**

You should see the RiskTide dashboard with:
- Portfolio summary cards (Total Value, Exposure, VaR)
- Risk distribution charts
- Active alerts panel
- Positions table with 80+ demo positions

## Testing the Application

### 1. View Positions

The main table shows all 80 positions with:
- Symbol, asset class, side (LONG/SHORT)
- Quantity, entry/current prices
- Market value and unrealized P&L
- Trader and book information

### 2. Check Risk Metrics

The Risk Distribution card shows:
- Pie chart of exposure by asset class
- Bar chart of top 5 books by exposure
- Portfolio statistics

### 3. Review Alerts

The Alerts panel displays:
- Active alerts with severity (Critical, Warning, Info)
- Alert types (VaR Breach, Concentration Risk, etc.)
- Status indicators

### 4. Simulate Price Updates

Click the **"Refresh"** button in the top-right to:
- Update all position prices
- Recalculate P&L
- Refresh risk metrics

Or use the API directly:

```bash
curl -X POST http://localhost:3001/api/positions/update-prices
```

## API Testing

### Health Check

```bash
curl http://localhost:3001/health
```

### Get All Positions

```bash
curl http://localhost:3001/api/positions
```

### Get Portfolio Risk

```bash
curl http://localhost:3001/api/risk/portfolio
```

### Get Alerts

```bash
curl http://localhost:3001/api/alerts
```

### Get Historical Data (30 days)

```bash
curl http://localhost:3001/api/risk/historical?days=30
```

## Common Issues

### Port Already in Use

If you see "Port 3000/3001 already in use":

```bash
# Find and kill the process
lsof -ti:3000 | xargs kill
lsof -ti:3001 | xargs kill
```

### Module Not Found

```bash
cd risktide
npm install
npm run build
```

### Frontend Can't Connect to Backend

1. Ensure backend is running on port 3001
2. Check the console for errors
3. Verify NEXT_PUBLIC_API_URL in frontend/.env.local

## Next Steps

### Local Development

1. **Modify Mock Data**: Edit `packages/backend/src/data/mockGenerator.ts`
2. **Add Components**: Create new React components in `packages/frontend/components/`
3. **Add API Endpoints**: Create new routes in `packages/backend/src/routes/`

### Deploy to AWS

See [SETUP.md](./SETUP.md) for AWS deployment instructions.

## Project Files at a Glance

```
Key Files to Explore:

Backend:
- packages/backend/src/app.ts              # Express app setup
- packages/backend/src/routes/positions.ts # Position API
- packages/backend/src/routes/risk.ts      # Risk metrics API
- packages/backend/src/data/mockGenerator.ts # Mock data

Frontend:
- packages/frontend/app/page.tsx           # Main dashboard
- packages/frontend/components/            # UI components
- packages/frontend/lib/api.ts             # API client

Shared:
- packages/shared/src/types.ts             # TypeScript types
- packages/shared/src/utils.ts             # Helper functions

Infrastructure:
- packages/infrastructure/lib/risktide-stack.ts # CDK stack
```

## Development Workflow

1. Make changes to code
2. Backend auto-reloads (using ts-node)
3. Frontend hot-reloads (using Next.js dev server)
4. Refresh browser to see changes

## Getting Help

- **Setup Issues**: See [SETUP.md](./SETUP.md)
- **Architecture Questions**: See [ARCHITECTURE.md](./ARCHITECTURE.md)
- **API Reference**: See README.md API Endpoints section

## What's Next?

Once you have the app running:

1. Explore the different views and features
2. Try filtering positions by asset class or book
3. Watch the alerts panel for risk events
4. Check the risk distribution charts
5. Simulate price updates and observe changes

Enjoy exploring RiskTide! 🌊
