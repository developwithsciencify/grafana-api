'use strict';

const { GrafanaClient } = require('./client');
const { GrafanaApiError } = require('./errors');

module.exports = GrafanaClient;
module.exports.GrafanaClient = GrafanaClient;
module.exports.GrafanaApiError = GrafanaApiError;
