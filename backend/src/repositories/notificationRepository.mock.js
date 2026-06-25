const { v4: uuidv4 } = require('uuid');

class NotificationMockRepository {
  constructor() {
    this.notifications = [
      {
        id: 'mock-1',
        userId: 'user-default-uuid',
        title: 'Welcome to NotifyHub',
        message: 'This is a premium notification system.',
        status: 'UNREAD',
        priority: 'HIGH',
        createdAt: new Date(),
        updatedAt: new Date(),
        notificationType: { name: 'SYSTEM' }
      },
      {
        id: 'mock-2',
        userId: 'user-default-uuid',
        title: 'Priority Alert',
        message: 'A high priority task requires your attention.',
        status: 'UNREAD',
        priority: 'HIGH',
        createdAt: new Date(Date.now() - 1000 * 60 * 5),
        updatedAt: new Date(),
        notificationType: { name: 'ALERT' }
      }
    ];
  }

  async findAll({ userId, status, search, limit = 10, cursor }) {
    let filtered = this.notifications.filter(n => n.userId === userId);
    if (status) filtered = filtered.filter(n => n.status === status);
    if (search) filtered = filtered.filter(n => n.title.includes(search) || n.message.includes(search));
    
    // Simple pagination mock
    const start = cursor ? filtered.findIndex(n => n.id === cursor) + 1 : 0;
    return filtered.slice(start, start + limit);
  }

  async findById(id) {
    return this.notifications.find(n => n.id === id);
  }

  async create(data) {
    const newNotif = {
      id: `mock-${Date.now()}`,
      ...data,
      status: data.status || 'UNREAD',
      priority: data.priority || 'MEDIUM',
      createdAt: new Date(),
      updatedAt: new Date(),
      notificationType: { name: 'GENERIC' }
    };
    this.notifications.unshift(newNotif);
    return newNotif;
  }

  async update(id, data) {
    const index = this.notifications.findIndex(n => n.id === id);
    if (index !== -1) {
      this.notifications[index] = { ...this.notifications[index], ...data };
      return this.notifications[index];
    }
    return null;
  }

  async markAllAsRead(userId) {
    this.notifications.forEach(n => {
      if (n.userId === userId) n.status = 'READ';
    });
  }

  async countUnread(userId) {
    return this.notifications.filter(n => n.userId === userId && n.status === 'UNREAD').length;
  }

  async findPriorityTopN(userId, limit = 5) {
    return this.notifications
      .filter(n => n.userId === userId && ['HIGH', 'MEDIUM'].includes(n.priority) && n.status === 'UNREAD')
      .sort((a, b) => b.createdAt - a.createdAt)
      .slice(0, limit);
  }
}

module.exports = new NotificationMockRepository();
