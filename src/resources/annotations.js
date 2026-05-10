'use strict';

function registerAnnotationMethods(Client) {
  Client.prototype.getAnnotations = function getAnnotations(params = {}) {
    return this.get('annotations', { params });
  };

  Client.prototype.createAnnotation = function createAnnotation(annotation) {
    return this.post('annotations', annotation);
  };

  Client.prototype.deleteAnnotation = function deleteAnnotation(id) {
    assertRequired(id, 'id');
    return this.delete(`annotations/${encodeURIComponent(id)}`);
  };
}

function assertRequired(value, name) {
  if (value === undefined || value === null || value === '') {
    throw new Error(`${name} is required`);
  }
}

module.exports = {
  registerAnnotationMethods,
};
