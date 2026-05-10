'use strict';

function registerFolderMethods(Client) {
  Client.prototype.getFolders = function getFolders(params = {}) {
    return this.get('folders', { params });
  };

  Client.prototype.getFolder = function getFolder(id) {
    assertRequired(id, 'id');
    return this.get(`folders/${encodeURIComponent(id)}`);
  };

  Client.prototype.createFolder = function createFolder(folder) {
    return this.post('folders', folder);
  };

  Client.prototype.deleteFolder = function deleteFolder(id) {
    assertRequired(id, 'id');
    return this.delete(`folders/${encodeURIComponent(id)}`);
  };
}

function assertRequired(value, name) {
  if (value === undefined || value === null || value === '') {
    throw new Error(`${name} is required`);
  }
}

module.exports = {
  registerFolderMethods,
};
