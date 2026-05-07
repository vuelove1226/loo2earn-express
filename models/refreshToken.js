'use strict';
const { Model } = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class RefreshTokens extends Model {     
    
  }
  RefreshTokens.init({
    token: DataTypes.STRING,
  }, {
    sequelize,
    timestamps: false,
    modelName: 'RefreshTokens',
  });

  return RefreshTokens;
};