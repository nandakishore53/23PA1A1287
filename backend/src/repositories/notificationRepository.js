const prisma = require('../database');

class NotificationRepository {
  async findAll({ userId, status, typeId, search, priority, limit = 10, cursor }) {
    const where = {
      userId,
      ...(status && { status }),
      ...(typeId && { typeId }),
      ...(priority && { priority }),
      ...(search && {
        OR: [
          { title: { contains: search, mode: 'insensitive' } },
          { message: { contains: search, mode: 'insensitive' } },
        ],
      }),
    };

    return prisma.notification.findMany({
      where,
      take: limit,
      ...(cursor && { skip: 1, cursor: { id: cursor } }),
      orderBy: { createdAt: 'desc' },
      include: { notificationType: true },
    });
  }

  async findById(id) {
    return prisma.notification.findUnique({
      where: { id },
      include: { notificationType: true },
    });
  }

  async create(data) {
    return prisma.notification.create({
      data,
      include: { notificationType: true },
    });
  }

  async update(id, data) {
    return prisma.notification.update({
      where: { id },
      data,
    });
  }

  async markAllAsRead(userId) {
    return prisma.notification.updateMany({
      where: { userId, status: 'UNREAD' },
      data: { status: 'READ', readAt: new Date() },
    });
  }

  async delete(id) {
    return prisma.notification.delete({
      where: { id },
    });
  }

  /**
   * STAGE 6: Efficient Top N Priority Algorithm
   * Fetches the top N most recent High/Medium priority notifications.
   * Leverages the specialized index: [priority, createdAt(sort: Desc)]
   */
  async findPriorityTopN(userId, limit = 5) {
    return prisma.notification.findMany({
      where: {
        userId,
        status: 'UNREAD',
        priority: { in: ['HIGH', 'MEDIUM'] },
      },
      take: limit,
      orderBy: [
        { priority: 'desc' }, // Enums are ordered: HIGH > MEDIUM > LOW
        { createdAt: 'desc' },
      ],
      include: { notificationType: true },
    });
  }

  async countUnread(userId) {
    return prisma.notification.count({
      where: { userId, status: 'UNREAD' },
    });
  }
}

module.exports = new NotificationRepository();
