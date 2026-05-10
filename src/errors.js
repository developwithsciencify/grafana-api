'use strict';

class GrafanaApiError extends Error {
  constructor(message, details = {}) {
    super(message);
    this.name = 'GrafanaApiError';
    this.statusCode = details.statusCode || null;
    this.statusText = details.statusText || null;
    this.headers = details.headers || {};
    this.body = details.body;
    this.request = details.request || null;
  }
}

function buildGrafanaApiError(error, requestDetails) {
  if (error.response) {
    const { status, statusText, headers, data } = error.response;
    return new GrafanaApiError(extractMessage(data, status), {
      statusCode: status,
      statusText,
      headers,
      body: data,
      request: requestDetails,
    });
  }

  return new GrafanaApiError(error.message, {
    request: requestDetails,
  });
}

function extractMessage(body, statusCode) {
  if (body && typeof body === 'object') {
    return body.message || body.error || `HTTP ${statusCode}`;
  }

  if (typeof body === 'string' && body.trim()) {
    return body;
  }

  return `HTTP ${statusCode}`;
}

module.exports = {
  GrafanaApiError,
  buildGrafanaApiError,
};
