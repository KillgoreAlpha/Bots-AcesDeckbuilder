const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  const password = process.env.ADMIN_SECRET;
  if (!password) {
    console.log('ADMIN_SECRET not set — skipping CBG-Admin creation');
    return;
  }

  const existing = await prisma.user.findUnique({ where: { name: 'CBG-Admin' }, select: { id: true } });
  if (existing) {
    console.log('CBG-Admin already exists — skipping');
    return;
  }

  const hashed = await bcrypt.hash(password, 12);
  await prisma.user.create({
    data: {
      name: 'CBG-Admin',
      email: 'killgorealpha@protonmail.com',
      password: hashed,
      isAdmin: true,
    },
  });
  console.log('CBG-Admin user created');
}

main()
  .catch(e => {
    console.error('Error seeding admin user:', e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
