'use strict';

const axios = require('axios');

const { buildGrafanaApiError } = require('./errors');

function createHttpClient(config) {
  const defaultHeaders = {
    Accept: 'application/json',
    Authorization: `Bearer ${config.apiKey}`,
    'User-Agent': config.userAgent,
    ...config.headers,
  };

  if (config.organizationId !== null && config.organizationId !== undefined) {
    defaultHeaders['X-Grafana-Org-Id'] = String(config.organizationId);
  }

  return axios.create({
    baseURL: config.baseUrl,
    timeout: config.timeout,
    headers: defaultHeaders,
    validateStatus: () => true,
  });
}

async function performRequest(client, method, path, options = {}) {
  const requestDetails = {
    method: method.toUpperCase(),
    path: normalizePath(path),
  };

  try {
    const response = await client.request({
      url: requestDetails.path,
      method,
      params: options.params,
      data: options.data,
      headers: options.headers,
      timeout: options.timeout,
    });

    if (response.status >= 400) {
      throw buildGrafanaApiError(
        {
          response,
          message: `HTTP ${response.status}`,
        },
        requestDetails
      );
    }

    return response.data === '' || response.data === undefined ? {} : response.data;
  } catch (error) {
    if (error.name === 'GrafanaApiError') {
      throw error;
    }

    throw buildGrafanaApiError(error, requestDetails);
  }
}

function normalizePath(path) {
  return `/${String(path || '').replace(/^\/+/, '')}`;
}

module.exports = {
  createHttpClient,
  performRequest,
};
