const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // 1. Create Default User
  const user = await prisma.user.upsert({
    where: { email: 'student@google.com' },
    update: {},
    create: {
      id: 'user-default-uuid',
      email: 'student@google.com',
      name: 'Aditya Kumar',
    },
  });

  // 2. Create Notification Types
  const types = [
    { name: 'PLACEMENT', description: 'Placement related alerts' },
    { name: 'EXAM', description: 'Exam schedule and results' },
    { name: 'ADMIN', description: 'Administrative announcements' },
    { name: 'SOCIAL', description: 'Campus social events' },
  ];

  for (const type of types) {
    await prisma.notificationType.upsert({
      where: { name: type.name },
      update: {},
      create: type,
    });
  }

  const placementType = await prisma.notificationType.findUnique({ where: { name: 'PLACEMENT' } });
  const examType = await prisma.notificationType.findUnique({ where: { name: 'EXAM' } });

  // 3. Create Notifications
  const notifications = [
    {
      userId: user.id,
      typeId: placementType.id,
      title: 'Google Interview Scheduled',
      message: 'Your final round interview with Google is scheduled for tomorrow at 10 AM.',
      priority: 'HIGH',
    },
    {
      userId: user.id,
      typeId: examType.id,
      title: 'Mid-term Results Out',
      message: 'Your results for the Computer Science mid-term exam are now available.',
      priority: 'MEDIUM',
    },
    {
      userId: user.id,
      typeId: placementType.id,
      title: 'New Jobs Posted',
      message: 'Microsoft and Meta have posted new roles for SDE Interns.',
      priority: 'LOW',
    },
  ];

  for (const notif of notifications) {
    await prisma.notification.create({
      data: notif,
    });
  }

  // Generate 50 mock notifications for pagination tests
  for (let i = 0; i < 50; i++) {
    await prisma.notification.create({
      data: {
        userId: user.id,
        typeId: placementType.id,
        title: `Past Notification #${i + 1}`,
        message: `This is a generated notification message for testing pagination and scrolling. Index: ${i}`,
        priority: i % 3 === 0 ? 'HIGH' : i % 2 === 0 ? 'MEDIUM' : 'LOW',
        status: 'READ',
        createdAt: new Date(Date.now() - (i + 1) * 3600000), // Hourly intervals in the past
      },
    });
  }

  console.log('Seed completed successfully.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
