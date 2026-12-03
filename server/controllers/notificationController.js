'use strict';

const { Notification, Task, User } = require('../models');
const { Op } = require('sequelize');

function normalizeTzOffset(rawOffset) {
  const parsed = Number.parseInt(rawOffset, 10);
  return Number.isInteger(parsed) && parsed >= -840 && parsed <= 840 ? parsed : -420;
}

function shiftDate(dateString, days) {
  const [year, month, day] = dateString.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day + days)).toISOString().slice(0, 10);
}

function formatDueDate(dateString) {
  const [year, month, day] = dateString.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString('vi-VN', { timeZone: 'UTC' });
}

async function createTaskReminders(userId, tzOffset) {
  const localToday = new Date(Date.now() - tzOffset * 60000).toISOString().slice(0, 10);
  const lastReminderDate = shiftDate(localToday, 2);
  const user = await User.findByPk(userId, { attributes: ['id', 'notification_settings'] });
  const settings = user?.notification_settings || {};

  if (settings.due_date_alerts === false) return;

  const tasks = await Task.findAll({
    where: {
      [Op.or]: [{ user_id: userId }, { assignee_id: userId }],
      status: { [Op.notIn]: ['done', 'cancelled'] },
      due_date: { [Op.ne]: null, [Op.lte]: lastReminderDate },
    },
    attributes: ['id', 'title', 'due_date'],
  });

  const reminders = tasks.map((task) => {
    const dueDate = task.due_date;
    const isOverdue = dueDate < localToday;
    const type = isOverdue ? 'task_overdue' : 'task_due_soon';
    const dueLabel = dueDate === localToday
      ? 'hôm nay'
      : dueDate === shiftDate(localToday, 1)
        ? 'ngày mai'
        : formatDueDate(dueDate);

    return {
      user_id: userId,
      task_id: task.id,
      type,
      title: isOverdue ? 'Công việc đã quá hạn' : 'Công việc sắp đến hạn',
      message: isOverdue
        ? `"${task.title}" đã quá hạn từ ${formatDueDate(dueDate)}.`
        : `"${task.title}" đến hạn ${dueLabel}.`,
      dedupe_key: `${type}:${task.id}:${dueDate}`,
    };
  });

  if (reminders.length > 0) {
    await Notification.bulkCreate(reminders, { ignoreDuplicates: true });
  }
}

exports.listNotifications = async (req, res) => {
  try {
    const tzOffset = normalizeTzOffset(req.query.tz_offset);
    await createTaskReminders(req.user.id, tzOffset);

    const [items, unreadCount] = await Promise.all([
      Notification.findAll({
        where: { user_id: req.user.id },
        attributes: ['id', 'task_id', 'type', 'title', 'message', 'read_at', 'createdAt'],
        order: [['createdAt', 'DESC']],
        limit: 50,
      }),
      Notification.count({ where: { user_id: req.user.id, read_at: null } }),
    ]);

    return res.json({ success: true, data: { items, unreadCount } });
  } catch (err) {
    console.error('❌ Lỗi tải thông báo:', err.message);
    return res.status(500).json({
      success: false,
      message: 'Không thể tải thông báo. Vui lòng thử lại sau.',
    });
  }
};

exports.markAllRead = async (req, res) => {
  try {
    const [updatedCount] = await Notification.update(
      { read_at: new Date() },
      { where: { user_id: req.user.id, read_at: null } }
    );

    return res.json({ success: true, data: { updatedCount } });
  } catch (err) {
    console.error('❌ Lỗi đánh dấu thông báo đã đọc:', err.message);
    return res.status(500).json({
      success: false,
      message: 'Không thể cập nhật trạng thái thông báo. Vui lòng thử lại sau.',
    });
  }
};
