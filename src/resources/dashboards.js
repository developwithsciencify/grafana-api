'use strict';

function registerDashboardMethods(Client) {
  Client.prototype.searchDashboards = function searchDashboards(params = {}) {
    return this.get('search', { params });
  };

  Client.prototype.getDashboards = function getDashboards(params = {}) {
    return this.searchDashboards(params);
  };

  Client.prototype.getDashboard = function getDashboard(uid) {
    assertRequired(uid, 'uid');
    return this.get(`dashboards/uid/${encodeURIComponent(uid)}`);
  };

  Client.prototype.createDashboard = function createDashboard(
    dashboard,
    folderId = 0,
    overwrite = false,
    message = ''
  ) {
    return this.post('dashboards/db', { dashboard, folderId, overwrite, message });
  };

  Client.prototype.updateDashboard = function updateDashboard(
    dashboard,
    folderId = 0,
    overwrite = true,
    message = ''
  ) {
    return this.createDashboard(dashboard, folderId, overwrite, message);
  };

  Client.prototype.deleteDashboard = function deleteDashboard(uid) {
    assertRequired(uid, 'uid');
    return this.delete(`dashboards/uid/${encodeURIComponent(uid)}`);
  };
}

function assertRequired(value, name) {
  if (value === undefined || value === null || value === '') {
    throw new Error(`${name} is required`);
  }
}

module.exports = {
  registerDashboardMethods,
};
