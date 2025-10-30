#!/usr/bin/env node
import 'source-map-support/register';
import * as cdk from 'aws-cdk-lib';
import { RiskTideStack } from '../lib/risktide-stack';

const app = new cdk.App();

new RiskTideStack(app, 'RiskTideStack', {
  env: {
    account: process.env.CDK_DEFAULT_ACCOUNT,
    region: process.env.CDK_DEFAULT_REGION || 'us-east-1',
  },
  description: 'RiskTide - Real-Time Trading Risk Analytics Dashboard',
});

app.synth();
