# RiskTide Setup Guide

Complete setup guide for the RiskTide Trading Risk Analytics Dashboard.

## Prerequisites

- **Node.js**: >= 18.0.0
- **npm**: >= 9.0.0
- **AWS CLI**: Configured with appropriate credentials
- **AWS CDK**: Install globally with `npm install -g aws-cdk`

## Quick Start

### 1. Install Dependencies

```bash
# From the root directory
npm install
```

This will install dependencies for all workspace packages (shared, backend, frontend, infrastructure).

### 2. Build All Packages

```bash
npm run build
```

This compiles TypeScript code for all packages.

### 3. Run Locally

#### Start the Backend API

```bash
# Terminal 1
cd packages/backend
npm run dev
```

The API will start on `http://localhost:3001`

#### Start the Frontend

```bash
# Terminal 2
cd packages/frontend
npm run dev
```

The frontend will start on `http://localhost:3000`

Visit `http://localhost:3000` in your browser to see the dashboard!

## Local Development

### Backend API Endpoints

- `GET /health` - Health check
- `GET /api/positions` - Get all positions
- `GET /api/positions/:id` - Get specific position
- `POST /api/positions/update-prices` - Simulate price updates
- `GET /api/risk/portfolio` - Get portfolio risk metrics
- `GET /api/risk/position/:id` - Get position risk metrics
- `GET /api/risk/historical?days=30` - Get historical risk data
- `GET /api/alerts` - Get all alerts
- `GET /api/alerts/stats/summary` - Get alert statistics
- `GET /api/trades` - Get all trades

### Mock Data

The application uses mock data generators for demo purposes. The backend automatically generates:
- 80 trading positions across multiple asset classes
- Risk metrics for each position
- 15+ alerts with various severity levels
- Historical trade data

To refresh prices and simulate real-time updates, click the "Refresh" button in the UI or call:

```bash
curl -X POST http://localhost:3001/api/positions/update-prices
```

## AWS Deployment

### 1. Configure AWS Credentials

```bash
aws configure
```

Enter your AWS Access Key ID, Secret Access Key, and default region.

### 2. Bootstrap CDK (First Time Only)

```bash
cd packages/infrastructure
npx cdk bootstrap
```

### 3. Build Backend for Lambda

```bash
cd packages/backend
npm run build
```

### 4. Deploy Infrastructure

```bash
cd packages/infrastructure
npm run deploy
```

This will create:
- DynamoDB tables (Positions, Alerts, Trades)
- S3 bucket for data storage
- Lambda functions (API and Risk Calculation)
- API Gateway
- CloudWatch Dashboard and Alarms
- EventBridge rules for scheduled tasks

### 5. Get API URL

After deployment, note the API URL from the CDK output:

```
Outputs:
RiskTideStack.ApiUrl = https://xxxxx.execute-api.us-east-1.amazonaws.com/prod/
```

### 6. Configure Frontend for Production

Update the frontend to use the deployed API:

```bash
# In packages/frontend
export NEXT_PUBLIC_API_URL=https://xxxxx.execute-api.us-east-1.amazonaws.com/prod
npm run build
```

### 7. Deploy Frontend

You can deploy the frontend to:
- **AWS Amplify**: Connect your Git repository
- **Vercel**: `vercel deploy`
- **S3 + CloudFront**: Static site hosting

## Project Structure

```
risktide/
├── packages/
│   ├── shared/              # Shared TypeScript types
│   │   ├── src/
│   │   │   ├── types.ts     # All type definitions
│   │   │   ├── constants.ts # Constants and configs
│   │   │   └── utils.ts     # Utility functions
│   │   └── package.json
│   │
│   ├── backend/             # Express API
│   │   ├── src/
│   │   │   ├── app.ts       # Express app setup
│   │   │   ├── server.ts    # Local dev server
│   │   │   ├── lambda.ts    # Lambda handler
│   │   │   ├── routes/      # API routes
│   │   │   └── data/        # Mock data generator
│   │   └── package.json
│   │
│   ├── frontend/            # Next.js app
│   │   ├── app/             # App router pages
│   │   ├── components/      # React components
│   │   ├── lib/             # API client & theme
│   │   └── package.json
│   │
│   └── infrastructure/      # AWS CDK
│       ├── bin/             # CDK app entry
│       ├── lib/             # CDK stacks
│       └── package.json
│
├── package.json             # Root workspace config
└── README.md
```

## Available Scripts

### Root Level

- `npm run build` - Build all packages
- `npm run dev` - Run all services in dev mode
- `npm run clean` - Clean all build artifacts

### Backend

- `npm run dev` - Run Express server locally
- `npm run build` - Compile TypeScript
- `npm run watch` - Watch mode compilation

### Frontend

- `npm run dev` - Run Next.js dev server
- `npm run build` - Build for production
- `npm run start` - Start production server

### Infrastructure

- `npm run build` - Compile TypeScript
- `npm run deploy` - Deploy to AWS
- `npm run destroy` - Destroy AWS resources
- `npm run diff` - Show infrastructure changes
- `npm run synth` - Synthesize CloudFormation

## Environment Variables

### Frontend (.env.local)

```env
NEXT_PUBLIC_API_URL=http://localhost:3001
```

### Backend (optional)

```env
PORT=3001
NODE_ENV=development
```

## Troubleshooting

### Port Already in Use

If port 3000 or 3001 is already in use:

```bash
# Find and kill the process
lsof -ti:3000 | xargs kill
lsof -ti:3001 | xargs kill
```

### CDK Deployment Fails

1. Check AWS credentials: `aws sts get-caller-identity`
2. Ensure CDK is bootstrapped: `cdk bootstrap`
3. Check IAM permissions for CloudFormation, Lambda, API Gateway, DynamoDB

### TypeScript Build Errors

```bash
# Clean and rebuild
npm run clean
npm install
npm run build
```

### Module Not Found Errors

The shared package uses npm workspaces. Ensure you:
1. Run `npm install` from the root directory
2. Build the shared package first: `cd packages/shared && npm run build`

## Next Steps

1. **Customize Mock Data**: Edit `packages/backend/src/data/mockGenerator.ts`
2. **Add Real Data Sources**: Replace mock data with actual market data APIs
3. **Enhance Risk Calculations**: Implement sophisticated VaR models
4. **Add Authentication**: Integrate AWS Cognito or Auth0
5. **Set Up CI/CD**: GitHub Actions for automated deployments
6. **Add Tests**: Unit and integration tests for backend and frontend

## Support

For issues or questions:
- Check existing GitHub issues
- Review AWS CloudWatch logs for backend errors
- Use browser DevTools for frontend debugging
