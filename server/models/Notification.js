'use strict';
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Notification = sequelize.define('Notification', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: { model: 'users', key: 'id' },
    onDelete: 'CASCADE',
  },
  task_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: { model: 'tasks', key: 'id' },
    onDelete: 'SET NULL',
  },
  type: { type: DataTypes.STRING(40), allowNull: false },
  title: { type: DataTypes.STRING(180), allowNull: false },
  message: { type: DataTypes.TEXT, allowNull: false },
  dedupe_key: { type: DataTypes.STRING(191), allowNull: false },
  read_at: { type: DataTypes.DATE, allowNull: true, defaultValue: null },
}, {
  tableName: 'notifications',
  indexes: [
    { name: 'idx_notifications_user_read_created', fields: ['user_id', 'read_at', 'createdAt'] },
    { name: 'uq_notifications_user_dedupe', unique: true, fields: ['user_id', 'dedupe_key'] },
  ],
});

module.exports = Notification;
