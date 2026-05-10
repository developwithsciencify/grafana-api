'use strict';

function registerDatasourceMethods(Client) {
  Client.prototype.getDatasources = function getDatasources() {
    return this.get('datasources');
  };

  Client.prototype.getDatasource = function getDatasource(id) {
    assertRequired(id, 'id');
    return this.get(`datasources/${encodeURIComponent(id)}`);
  };

  Client.prototype.createDatasource = function createDatasource(config) {
    return this.post('datasources', config);
  };

  Client.prototype.updateDatasource = function updateDatasource(id, config) {
    assertRequired(id, 'id');
    return this.put(`datasources/${encodeURIComponent(id)}`, config);
  };

  Client.prototype.deleteDatasource = function deleteDatasource(id) {
    assertRequired(id, 'id');
    return this.delete(`datasources/${encodeURIComponent(id)}`);
  };
}

function assertRequired(value, name) {
  if (value === undefined || value === null || value === '') {
    throw new Error(`${name} is required`);
  }
}

module.exports = {
  registerDatasourceMethods,
};
