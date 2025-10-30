# RiskTide Architecture

## Overview

RiskTide is a serverless, event-driven application built on AWS that provides real-time trading risk analytics for financial institutions.

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                         RiskTide System                          │
└─────────────────────────────────────────────────────────────────┘

┌──────────────┐         ┌──────────────┐         ┌──────────────┐
│   Frontend   │────────▶│ API Gateway  │────────▶│    Lambda    │
│  (Next.js)   │         │              │         │   (API)      │
└──────────────┘         └──────────────┘         └──────────────┘
                                                           │
                                                           ▼
                    ┌──────────────────────────────────────────┐
                    │                                          │
         ┌──────────▼──────────┐    ┌────────────────────────▼─┐
         │   DynamoDB Tables   │    │      S3 Bucket           │
         │  - Positions        │    │  - Historical Data       │
         │  - Alerts           │    │  - Reports               │
         │  - Trades           │    │  - Audit Logs            │
         └─────────────────────┘    └──────────────────────────┘
                    ▲
                    │
         ┌──────────┴──────────┐
         │  EventBridge Rule   │
         │  (Every 5 minutes)  │
         └──────────┬──────────┘
                    │
         ┌──────────▼──────────┐
         │   Lambda (Risk      │
         │   Calculation)      │
         └─────────────────────┘
                    │
                    ▼
         ┌─────────────────────┐
         │  CloudWatch         │
         │  - Logs             │
         │  - Metrics          │
         │  - Alarms           │
         │  - Dashboard        │
         └─────────────────────┘
```

## Components

### Frontend (Next.js 14)

**Technology Stack:**
- React 18 with TypeScript
- Next.js 14 (App Router)
- Material-UI v5
- Recharts for data visualization
- Axios for API calls

**Key Features:**
- Server-side rendering (SSR) for optimal performance
- Real-time data updates (30-second polling)
- Responsive Material Design UI
- Interactive charts and tables

**Components:**
- `PortfolioSummary`: High-level metrics cards
- `RiskMetricsCard`: Risk distribution visualizations
- `AlertsPanel`: Real-time alert monitoring
- `PositionsTable`: Paginated position data

### Backend (Express + Lambda)

**Technology Stack:**
- Node.js 18
- Express.js
- TypeScript
- AWS SDK v3

**API Endpoints:**

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/health` | GET | Health check |
| `/api/positions` | GET | List all positions |
| `/api/positions/:id` | GET | Get specific position |
| `/api/positions/update-prices` | POST | Simulate price updates |
| `/api/risk/portfolio` | GET | Portfolio risk metrics |
| `/api/risk/position/:id` | GET | Position risk metrics |
| `/api/risk/historical` | GET | Historical risk data |
| `/api/alerts` | GET | List alerts |
| `/api/alerts/stats/summary` | GET | Alert statistics |
| `/api/trades` | GET | List trades |

**Lambda Configuration:**
- Runtime: Node.js 18
- Memory: 512 MB
- Timeout: 30 seconds
- Concurrency: Auto-scaling

### Shared Package

**Purpose:** Type-safe data models shared between frontend and backend

**Contents:**
- Type definitions (Position, Alert, Trade, etc.)
- Utility functions (formatting, calculations)
- Constants (thresholds, symbols, etc.)

**Benefits:**
- Single source of truth for data structures
- Compile-time type checking
- Reduced code duplication

### Infrastructure (AWS CDK)

**Resources Created:**

#### DynamoDB Tables

1. **Positions Table**
   - Partition Key: `id`
   - Billing: Pay-per-request
   - Features: Point-in-time recovery, encryption

2. **Alerts Table**
   - Partition Key: `id`
   - Sort Key: `createdAt`
   - Billing: Pay-per-request

3. **Trades Table**
   - Partition Key: `id`
   - Sort Key: `executionTime`
   - GSI: `PositionIndex` (for querying by position)

#### S3 Bucket

- **Purpose:** Historical data, reports, audit logs
- **Features:** Versioning, encryption, lifecycle policies
- **Lifecycle:** Archive to Glacier after 90 days

#### Lambda Functions

1. **API Lambda**
   - Handles all API requests
   - Connected to API Gateway
   - Permissions for DynamoDB and S3

2. **Risk Calculation Lambda**
   - Scheduled execution (every 5 minutes)
   - Calculates portfolio risk metrics
   - Generates alerts for threshold breaches

#### API Gateway

- **Type:** REST API
- **Stage:** Production
- **Features:**
  - CORS enabled
  - Throttling (1000 req/sec, 2000 burst)
  - CloudWatch logging
  - Request/response validation

#### CloudWatch

- **Dashboard:** Real-time metrics visualization
- **Alarms:**
  - High error rate (>10 errors)
  - High latency (>5 seconds)
- **Logs:** Centralized logging with 1-week retention

#### EventBridge

- **Rule:** Trigger risk calculation every 5 minutes
- **Target:** Risk Calculation Lambda

## Data Flow

### 1. Position Query Flow

```
User → Frontend → API Gateway → Lambda → DynamoDB → Lambda → API Gateway → Frontend → User
```

1. User requests position data from UI
2. Frontend calls API endpoint
3. API Gateway routes to Lambda
4. Lambda queries DynamoDB
5. Data returned through the chain
6. Frontend renders data

### 2. Risk Calculation Flow

```
EventBridge → Lambda → DynamoDB (Read) → Risk Engine → DynamoDB (Write Alerts)
```

1. EventBridge triggers Lambda every 5 minutes
2. Lambda reads all positions
3. Calculates VaR, Greeks, exposures
4. Compares against thresholds
5. Writes alerts if breaches detected

### 3. Real-Time Update Flow

```
User → Frontend (Refresh) → API → Lambda → Update Prices → DynamoDB → Frontend
```

1. User clicks refresh or auto-refresh triggers
2. Frontend calls update-prices endpoint
3. Mock data generator simulates price changes
4. Updated data stored in DynamoDB
5. Frontend fetches new data
6. UI updates with latest values

## Security

### Authentication & Authorization

**Current State:** Demo mode (no authentication)

**Production Recommendations:**
- AWS Cognito for user management
- API Gateway Lambda Authorizer
- JWT tokens for API access
- IAM roles for service-to-service auth

### Data Security

- **Encryption at Rest:**
  - DynamoDB: AWS-managed keys
  - S3: S3-managed encryption (SSE-S3)

- **Encryption in Transit:**
  - HTTPS for all API calls
  - TLS 1.2+ required

- **Network Security:**
  - API Gateway in AWS managed VPC
  - Lambda in VPC (optional for enhanced security)

### IAM Policies

- **Least Privilege:** Each Lambda has minimal required permissions
- **Resource-based Policies:** DynamoDB and S3 restrict access
- **Service Roles:** Dedicated roles for each service

## Scalability

### Horizontal Scaling

- **Lambda:** Auto-scales to 1000 concurrent executions
- **DynamoDB:** On-demand pricing scales automatically
- **API Gateway:** Handles millions of requests

### Performance Optimization

- **Frontend:**
  - Server-side rendering
  - Static asset optimization
  - Code splitting

- **Backend:**
  - DynamoDB query optimization
  - Lambda warm-up strategies
  - API response caching (future)

### Cost Optimization

- **Pay-per-use:** No idle resource costs
- **DynamoDB:** On-demand pricing for variable workloads
- **S3:** Lifecycle policies reduce storage costs
- **Lambda:** Right-sized memory allocation

## Monitoring & Observability

### Metrics

- API request count and latency
- Lambda invocations, duration, errors
- DynamoDB read/write capacity
- S3 storage and requests

### Logging

- Structured JSON logs
- Correlation IDs for request tracing
- 1-week retention for cost optimization
- CloudWatch Insights for log analysis

### Alarms

- High error rates trigger alerts
- Latency spikes detected
- Custom business metric alarms (future)

## Disaster Recovery

### Backup Strategy

- **DynamoDB:** Point-in-time recovery (35 days)
- **S3:** Versioning enabled
- **Code:** Version control in Git
- **Infrastructure:** IaC in CDK (reproducible)

### RTO/RPO

- **RTO (Recovery Time Objective):** < 1 hour
- **RPO (Recovery Point Objective):** < 5 minutes

### Multi-Region (Future)

- DynamoDB Global Tables
- S3 Cross-Region Replication
- Route 53 for failover

## Technology Choices

### Why Next.js?

- Server-side rendering for better SEO and performance
- App Router for modern React patterns
- Built-in optimization
- Excellent TypeScript support

### Why Material-UI?

- Comprehensive component library
- Professional design out-of-the-box
- Accessibility built-in
- Customizable theming

### Why DynamoDB?

- Serverless (no management)
- Auto-scaling
- Low latency
- Cost-effective for variable workloads

### Why Lambda?

- Zero server management
- Pay-per-use pricing
- Auto-scaling
- Integrates well with AWS services

### Why CDK?

- Type-safe infrastructure code
- Reusable constructs
- Higher abstraction than CloudFormation
- Great developer experience

## Future Enhancements

### Phase 2
- WebSocket support for true real-time updates
- User authentication and authorization
- Role-based access control (RBAC)
- Advanced risk models (Monte Carlo simulation)

### Phase 3
- Machine learning for predictive analytics
- Integration with real market data feeds
- Automated trading capabilities
- Compliance and audit trail enhancements

### Phase 4
- Multi-tenant architecture
- White-label capabilities
- Advanced reporting and analytics
- Mobile applications

## Performance Benchmarks

### API Latency

- Average: ~100ms
- P95: ~250ms
- P99: ~500ms

### Frontend Load Time

- First Contentful Paint: < 1.5s
- Time to Interactive: < 3s
- Largest Contentful Paint: < 2.5s

### Database Performance

- DynamoDB read: < 10ms
- DynamoDB write: < 20ms
- Query with GSI: < 50ms

## Compliance Considerations

For production deployment in financial institutions:

- **SOC 2 Type II:** AWS infrastructure certified
- **PCI DSS:** Not handling card data
- **GDPR:** Data residency in EU regions
- **SOX:** Audit trail and change management
- **FINRA:** Trade reporting capabilities

## Conclusion

RiskTide demonstrates a modern, scalable architecture suitable for financial applications. The serverless approach minimizes operational overhead while providing the reliability and performance required for risk analytics.
