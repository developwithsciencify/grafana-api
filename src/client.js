'use strict';

const { parseConfig, fromEnv } = require('./config');
const { createHttpClient, performRequest } = require('./http-client');
const { registerAlertMethods } = require('./resources/alerts');
const { registerAnnotationMethods } = require('./resources/annotations');
const { registerDashboardMethods } = require('./resources/dashboards');
const { registerDatasourceMethods } = require('./resources/datasources');
const { registerFolderMethods } = require('./resources/folders');
const { registerUserMethods } = require('./resources/users');

class GrafanaClient {
  constructor(options = {}) {
    this.config = parseConfig(options);
    this.httpClient = createHttpClient(this.config);
  }

  static fromEnv(prefix = 'GRAFANA') {
    return new GrafanaClient(fromEnv(prefix));
  }

  setApiKey(apiKey) {
    this.config = parseConfig({
      ...this.config,
      apiKey,
    });
    this.httpClient = createHttpClient(this.config);
    return this;
  }

  setOrganizationId(organizationId) {
    this.config = parseConfig({
      ...this.config,
      organizationId,
    });
    this.httpClient = createHttpClient(this.config);
    return this;
  }

  setHeader(name, value) {
    const headers = { ...this.config.headers };

    if (value === undefined || value === null) {
      delete headers[name];
    } else {
      headers[name] = value;
    }

    this.config = parseConfig({
      ...this.config,
      headers,
    });
    this.httpClient = createHttpClient(this.config);
    return this;
  }

  request(method, path, options = {}) {
    return performRequest(this.httpClient, method, path, options);
  }

  get(path, options = {}) {
    return this.request('GET', path, options);
  }

  post(path, data, options = {}) {
    return this.request('POST', path, { ...options, data });
  }

  put(path, data, options = {}) {
    return this.request('PUT', path, { ...options, data });
  }

  patch(path, data, options = {}) {
    return this.request('PATCH', path, { ...options, data });
  }

  delete(path, options = {}) {
    return this.request('DELETE', path, options);
  }
}

registerUserMethods(GrafanaClient);
registerDashboardMethods(GrafanaClient);
registerFolderMethods(GrafanaClient);
registerDatasourceMethods(GrafanaClient);
registerAlertMethods(GrafanaClient);
registerAnnotationMethods(GrafanaClient);

module.exports = {
  GrafanaClient,
};
