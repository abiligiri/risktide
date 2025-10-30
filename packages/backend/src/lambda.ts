import serverless from 'serverless-http';
import app from './app';

/**
 * Lambda handler for API Gateway
 * Uses serverless-http to wrap the Express app
 */
export const handler = serverless(app, {
  // Strip the /prod stage from the path before passing to Express
  basePath: '/prod',
});
