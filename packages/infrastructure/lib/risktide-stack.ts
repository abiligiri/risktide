import * as cdk from 'aws-cdk-lib';
import { Construct } from 'constructs';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import * as s3 from 'aws-cdk-lib/aws-s3';
import * as s3deploy from 'aws-cdk-lib/aws-s3-deployment';
import * as cloudfront from 'aws-cdk-lib/aws-cloudfront';
import * as origins from 'aws-cdk-lib/aws-cloudfront-origins';
import * as cloudwatch from 'aws-cdk-lib/aws-cloudwatch';
import * as events from 'aws-cdk-lib/aws-events';
import * as targets from 'aws-cdk-lib/aws-events-targets';
import * as logs from 'aws-cdk-lib/aws-logs';
import * as iam from 'aws-cdk-lib/aws-iam';
import { join } from 'path';

export class RiskTideStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    // DynamoDB Tables
    const positionsTable = new dynamodb.Table(this, 'PositionsTable', {
      tableName: 'risktide-positions',
      partitionKey: { name: 'id', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      pointInTimeRecovery: true,
      encryption: dynamodb.TableEncryption.AWS_MANAGED,
      removalPolicy: cdk.RemovalPolicy.DESTROY, // For demo purposes
    });

    const alertsTable = new dynamodb.Table(this, 'AlertsTable', {
      tableName: 'risktide-alerts',
      partitionKey: { name: 'id', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'createdAt', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      pointInTimeRecovery: true,
      encryption: dynamodb.TableEncryption.AWS_MANAGED,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    const tradesTable = new dynamodb.Table(this, 'TradesTable', {
      tableName: 'risktide-trades',
      partitionKey: { name: 'id', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'executionTime', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      pointInTimeRecovery: true,
      encryption: dynamodb.TableEncryption.AWS_MANAGED,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    // Add GSI for querying trades by position
    tradesTable.addGlobalSecondaryIndex({
      indexName: 'PositionIndex',
      partitionKey: { name: 'positionId', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'executionTime', type: dynamodb.AttributeType.STRING },
    });

    // S3 Bucket for historical data and reports
    const dataBucket = new s3.Bucket(this, 'DataBucket', {
      bucketName: `risktide-data-${this.account}`,
      encryption: s3.BucketEncryption.S3_MANAGED,
      blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
      versioned: true,
      lifecycleRules: [
        {
          id: 'ArchiveOldData',
          transitions: [
            {
              storageClass: s3.StorageClass.GLACIER,
              transitionAfter: cdk.Duration.days(90),
            },
          ],
        },
      ],
      removalPolicy: cdk.RemovalPolicy.DESTROY,
      autoDeleteObjects: true, // For demo purposes
    });

    // Lambda Function for API
    const apiLambda = new lambda.Function(this, 'ApiLambda', {
      functionName: 'risktide-api',
      runtime: lambda.Runtime.NODEJS_18_X,
      handler: 'lambda.handler',
      code: lambda.Code.fromAsset(join(__dirname, '../../backend/lambda-package')),
      timeout: cdk.Duration.seconds(30),
      memorySize: 512,
      environment: {
        POSITIONS_TABLE: positionsTable.tableName,
        ALERTS_TABLE: alertsTable.tableName,
        TRADES_TABLE: tradesTable.tableName,
        DATA_BUCKET: dataBucket.bucketName,
      },
      logRetention: logs.RetentionDays.ONE_WEEK,
    });

    // Grant permissions
    positionsTable.grantReadWriteData(apiLambda);
    alertsTable.grantReadWriteData(apiLambda);
    tradesTable.grantReadWriteData(apiLambda);
    dataBucket.grantReadWrite(apiLambda);

    // API Gateway
    const api = new apigateway.RestApi(this, 'RiskTideApi', {
      restApiName: 'RiskTide API',
      description: 'API for RiskTide Trading Risk Analytics',
      deployOptions: {
        stageName: 'prod',
        throttlingRateLimit: 1000,
        throttlingBurstLimit: 2000,
        loggingLevel: apigateway.MethodLoggingLevel.INFO,
        dataTraceEnabled: true,
        metricsEnabled: true,
      },
      defaultCorsPreflightOptions: {
        allowOrigins: apigateway.Cors.ALL_ORIGINS,
        allowMethods: apigateway.Cors.ALL_METHODS,
        allowHeaders: ['Content-Type', 'Authorization'],
      },
    });

    // Lambda integration with proxy to handle all paths
    const lambdaIntegration = new apigateway.LambdaIntegration(apiLambda, {
      proxy: true,
    });

    // Add a proxy resource to catch all requests under /api
    const apiResource = api.root.addResource('api');
    const proxyResource = apiResource.addResource('{proxy+}');

    // Add methods for the proxy resource
    proxyResource.addMethod('ANY', lambdaIntegration);

    // Also handle requests to /api itself
    apiResource.addMethod('ANY', lambdaIntegration);

    // Lambda for Risk Calculation (scheduled)
    const riskCalculationLambda = new lambda.Function(this, 'RiskCalculationLambda', {
      functionName: 'risktide-risk-calculation',
      runtime: lambda.Runtime.NODEJS_18_X,
      handler: 'index.handler',
      code: lambda.Code.fromInline(`
        exports.handler = async (event) => {
          console.log('Running scheduled risk calculation...');
          // This would calculate risk metrics for all positions
          // and update alerts if thresholds are breached
          return {
            statusCode: 200,
            body: JSON.stringify({ message: 'Risk calculation completed' })
          };
        };
      `),
      timeout: cdk.Duration.minutes(5),
      memorySize: 1024,
      environment: {
        POSITIONS_TABLE: positionsTable.tableName,
        ALERTS_TABLE: alertsTable.tableName,
      },
      logRetention: logs.RetentionDays.ONE_WEEK,
    });

    positionsTable.grantReadData(riskCalculationLambda);
    alertsTable.grantReadWriteData(riskCalculationLambda);

    // EventBridge rule to run risk calculation every 5 minutes
    const riskCalculationRule = new events.Rule(this, 'RiskCalculationRule', {
      schedule: events.Schedule.rate(cdk.Duration.minutes(5)),
      description: 'Trigger risk calculation every 5 minutes',
    });

    riskCalculationRule.addTarget(new targets.LambdaFunction(riskCalculationLambda));

    // CloudWatch Dashboard
    const dashboard = new cloudwatch.Dashboard(this, 'RiskTideDashboard', {
      dashboardName: 'RiskTide-Metrics',
    });

    dashboard.addWidgets(
      new cloudwatch.GraphWidget({
        title: 'API Gateway Requests',
        left: [api.metricCount()],
      }),
      new cloudwatch.GraphWidget({
        title: 'API Lambda Invocations',
        left: [apiLambda.metricInvocations()],
      }),
      new cloudwatch.GraphWidget({
        title: 'API Lambda Errors',
        left: [apiLambda.metricErrors()],
      }),
      new cloudwatch.GraphWidget({
        title: 'API Lambda Duration',
        left: [apiLambda.metricDuration()],
      })
    );

    // CloudWatch Alarms
    new cloudwatch.Alarm(this, 'ApiHighErrorRate', {
      metric: apiLambda.metricErrors(),
      threshold: 10,
      evaluationPeriods: 1,
      alarmDescription: 'Alert when API Lambda has high error rate',
    });

    new cloudwatch.Alarm(this, 'ApiHighLatency', {
      metric: apiLambda.metricDuration(),
      threshold: 5000, // 5 seconds
      evaluationPeriods: 2,
      alarmDescription: 'Alert when API Lambda has high latency',
    });

    // Frontend Hosting - S3 + CloudFront
    const frontendBucket = new s3.Bucket(this, 'FrontendBucket', {
      bucketName: `risktide-frontend-${this.account}`,
      websiteIndexDocument: 'index.html',
      websiteErrorDocument: 'index.html',
      publicReadAccess: false,
      blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
      autoDeleteObjects: true,
    });

    // CloudFront Distribution
    const distribution = new cloudfront.Distribution(this, 'FrontendDistribution', {
      defaultBehavior: {
        origin: origins.S3BucketOrigin.withOriginAccessControl(frontendBucket),
        viewerProtocolPolicy: cloudfront.ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
        allowedMethods: cloudfront.AllowedMethods.ALLOW_GET_HEAD_OPTIONS,
        cachedMethods: cloudfront.CachedMethods.CACHE_GET_HEAD_OPTIONS,
        cachePolicy: cloudfront.CachePolicy.CACHING_OPTIMIZED,
      },
      defaultRootObject: 'index.html',
      errorResponses: [
        {
          httpStatus: 404,
          responseHttpStatus: 200,
          responsePagePath: '/index.html',
          ttl: cdk.Duration.minutes(5),
        },
        {
          httpStatus: 403,
          responseHttpStatus: 200,
          responsePagePath: '/index.html',
          ttl: cdk.Duration.minutes(5),
        },
      ],
    });

    // Deploy frontend to S3
    new s3deploy.BucketDeployment(this, 'DeployFrontend', {
      sources: [s3deploy.Source.asset(join(__dirname, '../../frontend/out'))],
      destinationBucket: frontendBucket,
      distribution,
      distributionPaths: ['/*'],
    });

    // Outputs
    new cdk.CfnOutput(this, 'ApiUrl', {
      value: api.url,
      description: 'RiskTide API URL',
      exportName: 'RiskTideApiUrl',
    });

    new cdk.CfnOutput(this, 'PositionsTableName', {
      value: positionsTable.tableName,
      description: 'DynamoDB Positions Table',
    });

    new cdk.CfnOutput(this, 'DataBucketName', {
      value: dataBucket.bucketName,
      description: 'S3 Data Bucket',
    });

    new cdk.CfnOutput(this, 'DashboardUrl', {
      value: `https://console.aws.amazon.com/cloudwatch/home?region=${this.region}#dashboards:name=${dashboard.dashboardName}`,
      description: 'CloudWatch Dashboard URL',
    });

    new cdk.CfnOutput(this, 'FrontendUrl', {
      value: `https://${distribution.distributionDomainName}`,
      description: 'RiskTide Frontend URL (CloudFront)',
      exportName: 'RiskTideFrontendUrl',
    });

    new cdk.CfnOutput(this, 'FrontendBucketName', {
      value: frontendBucket.bucketName,
      description: 'S3 Frontend Bucket',
    });
  }
}
