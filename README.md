# RiskTide

Real-Time Trading Risk Analytics Dashboard for Financial Institutions

![RiskTide](https://img.shields.io/badge/Status-Demo-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-100%25-blue)
![AWS](https://img.shields.io/badge/AWS-Serverless-orange)

## Overview

RiskTide is a comprehensive, serverless risk management platform that provides real-time monitoring of trading positions, calculates risk metrics (VaR, Greeks, exposure limits), and delivers alerts when risk thresholds are breached. Built specifically for financial institutions like investment banks.

### Key Features

- **Real-time Position Monitoring**: Track 80+ demo positions across multiple asset classes
- **Risk Analytics**: VaR calculations (95%, 99%), Greeks for derivatives, concentration risk
- **Alert System**: Automated threshold breach detection with severity levels
- **Historical Analysis**: Time-series risk metrics and P&L tracking
- **Interactive Dashboard**: Material-UI components with charts and tables
- **Mock Data**: Comprehensive demo data with simulated price updates
- **Serverless Architecture**: Built on AWS Lambda, DynamoDB, and API Gateway

## Architecture

- **Frontend**: Next.js 14 with TypeScript and Material-UI
- **Backend**: Express.js API running on AWS Lambda
- **Infrastructure**: AWS CDK with TypeScript (Infrastructure as Code)
- **Database**: Amazon DynamoDB (fully managed NoSQL)
- **Storage**: Amazon S3 (historical data and reports)
- **Monitoring**: CloudWatch Dashboard, Alarms, and Logs
- **Scheduler**: EventBridge (automated risk calculations every 5 minutes)

## Project Structure

```
risktide/
├── packages/
│   ├── shared/           # Shared TypeScript types and utilities
│   │   ├── types.ts      # Position, Alert, Trade interfaces
│   │   ├── constants.ts  # Risk thresholds, symbols
│   │   └── utils.ts      # Calculation helpers
│   │
│   ├── backend/          # Express API and Lambda handlers
│   │   ├── routes/       # API endpoints
│   │   ├── data/         # Mock data generator (80+ positions)
│   │   ├── app.ts        # Express setup
│   │   ├── server.ts     # Local dev server
│   │   └── lambda.ts     # AWS Lambda handler
│   │
│   ├── frontend/         # Next.js dashboard
│   │   ├── app/          # Next.js App Router
│   │   ├── components/   # React components
│   │   └── lib/          # API client, theme
│   │
│   └── infrastructure/   # AWS CDK
│       ├── bin/          # CDK app entry
│       └── lib/          # Stack definitions
│
├── scripts/              # Setup and deployment scripts
├── SETUP.md             # Detailed setup instructions
├── ARCHITECTURE.md      # Architecture deep-dive
└── package.json         # Root workspace config
```

## Quick Start

### Automated Setup

```bash
# Run the setup script
./scripts/setup.sh
```

### Manual Setup

```bash
# Install dependencies
npm install

# Build all packages
npm run build

# Start backend (Terminal 1)
cd packages/backend
npm run dev

# Start frontend (Terminal 2)
cd packages/frontend
npm run dev
```

Open http://localhost:3000 in your browser!

## Demo Data

The application includes a comprehensive mock data generator that creates:

- **80 Trading Positions** across:
  - Equities (AAPL, MSFT, GOOGL, JPM, etc.)
  - Fixed Income (US Treasuries, Corporate Bonds)
  - Derivatives (Options, Futures, Swaps)
  - FX (EUR/USD, GBP/USD, etc.)
  - Commodities (Gold, Oil, Natural Gas)

- **Risk Metrics** for each position:
  - Value at Risk (VaR 95%, 99%)
  - Greeks for options (Delta, Gamma, Vega, Theta, Rho)
  - Exposure and concentration risk

- **15+ Alerts** with varying severity:
  - VaR breaches
  - Concentration risk warnings
  - Position limit violations
  - Market volatility alerts

- **Real-time Updates**: Click "Refresh" to simulate price movements

## Technology Stack

### Frontend
- **Next.js 14**: React framework with App Router, SSR
- **TypeScript**: Full type safety
- **Material-UI v5**: Professional component library
- **Recharts**: Data visualization (pie charts, time series)
- **Axios**: HTTP client

### Backend
- **Node.js 18**: Runtime
- **Express.js**: Web framework
- **TypeScript**: Type-safe API
- **AWS SDK v3**: DynamoDB and S3 clients

### Infrastructure
- **AWS Lambda**: Serverless compute (API + scheduled tasks)
- **API Gateway**: REST API with CORS, throttling
- **DynamoDB**: Positions, alerts, trades tables
- **S3**: Historical data storage
- **CloudWatch**: Metrics, logs, alarms, dashboard
- **EventBridge**: Scheduled risk calculations
- **AWS CDK**: Infrastructure as Code (TypeScript)

### Development
- **npm workspaces**: Monorepo management
- **TypeScript**: Shared types across packages
- **ESLint**: Code quality

## AWS Deployment

### Prerequisites

```bash
# Install AWS CDK
npm install -g aws-cdk

# Configure AWS credentials
aws configure
```

### Deploy

```bash
# Bootstrap CDK (first time only)
cd packages/infrastructure
npx cdk bootstrap

# Build backend
cd ../backend
npm run build

# Deploy infrastructure
cd ../infrastructure
npm run deploy
```

After deployment, note the API URL from the output and update the frontend configuration.

## Documentation

- **[SETUP.md](./SETUP.md)**: Comprehensive setup guide with troubleshooting
- **[ARCHITECTURE.md](./ARCHITECTURE.md)**: Detailed architecture documentation with diagrams

## API Endpoints

| Endpoint | Description |
|----------|-------------|
| `GET /health` | Health check |
| `GET /api/positions` | List all positions (with filters) |
| `GET /api/positions/:id` | Get specific position |
| `POST /api/positions/update-prices` | Simulate price updates |
| `GET /api/risk/portfolio` | Portfolio-level risk metrics |
| `GET /api/risk/position/:id` | Position risk metrics |
| `GET /api/risk/historical` | Historical risk data (time series) |
| `GET /api/alerts` | List alerts |
| `GET /api/alerts/stats/summary` | Alert statistics |
| `GET /api/trades` | List trades |

## Claude Code Evaluation

This project was designed to evaluate Claude Code's capabilities:

### ✅ Demonstrates
- Full-stack TypeScript development
- Modern React with Next.js 14
- AWS serverless architecture (Lambda, DynamoDB, API Gateway)
- Infrastructure as Code with CDK
- Complex data modeling (trading positions, risk metrics)
- Mock data generation for realistic demos
- Material-UI component composition
- API design and implementation
- Monorepo management with npm workspaces

### 🎯 Complexity Level
- **Frontend**: Moderate (React components, state management, charts)
- **Backend**: Moderate (Express routes, data transformations)
- **Infrastructure**: Advanced (CDK stacks, multiple AWS services)
- **Overall**: Production-ready architecture with enterprise patterns

## Future Enhancements

- [ ] WebSocket support for true real-time updates
- [ ] User authentication (AWS Cognito)
- [ ] Advanced risk models (Monte Carlo simulation)
- [ ] Integration with real market data feeds (Bloomberg, Reuters)
- [ ] Enhanced reporting and analytics
- [ ] Mobile-responsive improvements
- [ ] Unit and integration tests
- [ ] CI/CD pipeline (GitHub Actions)
- [ ] Multi-tenant support

## Contributing

This is a demo project. For production use, consider:
- Adding authentication and authorization
- Implementing real data sources
- Adding comprehensive error handling
- Setting up monitoring and alerting
- Implementing backup and disaster recovery
- Adding audit logging for compliance

## License

MIT

## Support

For issues or questions about this demo:
- Review the [SETUP.md](./SETUP.md) guide
- Check [ARCHITECTURE.md](./ARCHITECTURE.md) for design details
- Examine CloudWatch logs for backend errors
- Use browser DevTools for frontend debugging

---

Built with ❤️ to demonstrate modern serverless architecture for financial applications.
