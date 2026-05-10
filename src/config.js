'use strict';

const { z } = require('zod');

const configSchema = z
  .object({
    baseUrl: z.string().trim().optional(),
    host: z.string().trim().optional(),
    apiKey: z.string().trim().min(1, 'apiKey is required'),
    protocol: z.enum(['http', 'https']).default('http'),
    port: z.coerce.number().int().positive().default(3000),
    timeout: z.coerce.number().int().positive().default(10000),
    organizationId: z.union([z.string(), z.number()]).optional().nullable(),
    headers: z.record(z.string()).default({}),
    userAgent: z.string().trim().default('grafana-api/1.1.0'),
  })
  .superRefine((value, ctx) => {
    if (!value.baseUrl && !value.host) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'baseUrl or host is required',
        path: ['baseUrl'],
      });
    }
  });

function parseConfig(options = {}) {
  const parsed = configSchema.parse(options);

  return {
    ...parsed,
    baseUrl: resolveBaseUrl(parsed),
  };
}

function fromEnv(prefix = 'GRAFANA') {
  const normalizedPrefix = String(prefix).toUpperCase();

  return parseConfig({
    baseUrl: process.env[`${normalizedPrefix}_URL`],
    host: process.env[`${normalizedPrefix}_HOST`],
    apiKey: process.env[`${normalizedPrefix}_API_KEY`],
    protocol: process.env[`${normalizedPrefix}_PROTOCOL`],
    port: process.env[`${normalizedPrefix}_PORT`],
    timeout: process.env[`${normalizedPrefix}_TIMEOUT`],
    organizationId: process.env[`${normalizedPrefix}_ORG_ID`],
  });
}

function resolveBaseUrl(options) {
  const url = options.baseUrl
    ? new URL(options.baseUrl)
    : new URL(`${options.protocol}://${options.host}:${options.port}`);

  if (!/\/api\/?$/.test(url.pathname)) {
    const normalizedPath = url.pathname.replace(/\/$/, '');
    url.pathname = `${normalizedPath}/api`;
  }

  return url.toString().replace(/\/$/, '');
}

module.exports = {
  parseConfig,
  fromEnv,
};
