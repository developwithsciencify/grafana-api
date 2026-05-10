'use strict';

function registerAlertMethods(Client) {
  Client.prototype.getAlerts = function getAlerts(params = {}) {
    return this.get('alerts', { params });
  };

  Client.prototype.pauseAlert = function pauseAlert(id, paused = true) {
    assertRequired(id, 'id');
    return this.post(`alerts/${encodeURIComponent(id)}/pause`, { paused });
  };
}

function assertRequired(value, name) {
  if (value === undefined || value === null || value === '') {
    throw new Error(`${name} is required`);
  }
}

module.exports = {
  registerAlertMethods,
};
