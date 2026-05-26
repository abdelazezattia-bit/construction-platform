import { PrismaClient } from '@prisma/client';

import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const hashedPassword =
    await bcrypt.hash('admin123', 10);

  await prisma.user.create({
    data: {
      fullName: 'System Administrator',

      email: 'admin@construction.com',

      password: hashedPassword,

      role: 'ADMIN',

      isActive: true,

      department: 'Management',

      jobTitle: 'System Admin',
    },
  });

  console.log(
    'Admin user created successfully',
  );
}

main()
  .catch((e) => {
    console.error(e);

    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });