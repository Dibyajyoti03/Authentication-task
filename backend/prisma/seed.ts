import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  await prisma.task.deleteMany();
  await prisma.user.deleteMany();

  const adminPasswordHash = await bcrypt.hash('admin123', 10);
  const admin = await prisma.user.create({
    data: {
      email: 'admin@example.com',
      name: 'System Admin',
      passwordHash: adminPasswordHash,
      role: 'ADMIN',
    },
  });

  const userPasswordHash = await bcrypt.hash('user123', 10);
  const user = await prisma.user.create({
    data: {
      email: 'user@example.com',
      name: 'Regular User',
      passwordHash: userPasswordHash,
      role: 'USER',
    },
  });

  await prisma.task.create({
    data: {
      title: 'Complete Project Assignment',
      description: 'Implement backend APIs and the React dashboard frontend.',
      status: 'IN_PROGRESS',
      priority: 'HIGH',
      userId: user.id,
    },
  });

  await prisma.task.create({
    data: {
      title: 'Write Documentation',
      description: 'Create a comprehensive README with setup instructions and scalability notes.',
      status: 'PENDING',
      priority: 'MEDIUM',
      userId: user.id,
    },
  });

  await prisma.task.create({
    data: {
      title: 'Review Code Quality',
      description: 'Check structure, formatting, error handling and security practices.',
      status: 'COMPLETED',
      priority: 'LOW',
      userId: user.id,
    },
  });

  await prisma.task.create({
    data: {
      title: 'Monitor Server Uptime',
      description: 'Ensure backend server runs smoothly with no memory leaks.',
      status: 'IN_PROGRESS',
      priority: 'HIGH',
      userId: admin.id,
    },
  });

  console.log('Seeding completed successfully!');
  console.log(`Admin account: admin@example.com / admin123`);
  console.log(`User account:  user@example.com / user123`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
