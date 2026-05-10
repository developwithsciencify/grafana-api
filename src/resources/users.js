'use strict';

function registerUserMethods(Client) {
  Client.prototype.getHealth = function getHealth() {
    return this.get('health');
  };

  Client.prototype.getCurrentUser = function getCurrentUser() {
    return this.get('user');
  };
}

module.exports = {
  registerUserMethods,
};
