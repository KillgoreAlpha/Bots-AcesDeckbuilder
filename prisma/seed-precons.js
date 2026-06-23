const { PrismaClient } = require('@prisma/client');
const path = require('path');
const fs = require('fs');

const prisma = new PrismaClient();

const PRECONS_DIR = path.join(__dirname, '..', 'public', 'precons');

async function resolveCard(cardNumber, cardType) {
  let record = null;
  switch (cardType) {
    case 'weapon':
      record = await prisma.weapon.findUnique({ where: { cardNumber }, select: { id: true } });
      break;
    case 'attack':
      record = await prisma.attack.findUnique({ where: { cardNumber }, select: { id: true } });
      break;
    case 'sub_system':
      record = await prisma.subSystem.findUnique({ where: { cardNumber }, select: { id: true } });
      break;
    case 'skill':
      record = await prisma.skill.findUnique({ where: { cardNumber }, select: { id: true } });
      break;
    case 'terrain':
      record = await prisma.terrain.findUnique({ where: { cardNumber }, select: { id: true } });
      break;
    case 'extra':
      record = await prisma.extra.findUnique({ where: { cardNumber }, select: { id: true } });
      break;
    default:
      console.warn(`  Unknown cardType "${cardType}" for ${cardNumber} — skipping`);
      return null;
  }
  if (!record) {
    console.warn(`  Card not found: ${cardType} ${cardNumber} — skipping`);
    return null;
  }
  return { cardId: record.id, cardType, cardNumber };
}

async function importDeck(admin, deckData, filename) {
  const { title, description, pilotRank, buildPoints, isPublic, isLegal, coverImage, weaponSystems, cards } = deckData;

  if (!title || !Array.isArray(cards)) {
    console.warn(`  Skipping ${filename}: missing title or cards array`);
    return;
  }

  const existing = await prisma.deck.findFirst({
    where: { title, userId: admin.id },
    select: { id: true },
  });

  if (existing) {
    console.log(`  Already exists: "${title}" — skipping`);
    return;
  }

  const resolved = (
    await Promise.all(
      cards.map((c) =>
        resolveCard(c.cardNumber, c.cardType).then((r) => (r ? { ...r, quantity: c.quantity ?? 1 } : null))
      )
    )
  ).filter(Boolean);

  const totalCards = resolved.reduce((s, c) => s + c.quantity, 0);

  await prisma.deck.create({
    data: {
      title,
      description: description || '',
      userId: admin.id,
      pilotRank: pilotRank ?? 1,
      buildPoints: buildPoints ?? 0,
      totalBuildPoints: buildPoints ?? 0,
      totalCards,
      isLegal: isLegal !== undefined ? isLegal : true,
      isPublic: isPublic !== undefined ? isPublic : true,
      coverImage: coverImage || null,
      weaponSystems: weaponSystems ? JSON.stringify(weaponSystems) : JSON.stringify([]),
      deckCards: {
        create: resolved.map((c) => ({
          cardType: c.cardType,
          cardId: c.cardId,
          cardNumber: c.cardNumber,
          quantity: c.quantity,
        })),
      },
    },
  });

  console.log(`  Imported: "${title}" (${resolved.length} card entries, ${totalCards} total)`);
}

async function main() {
  if (!fs.existsSync(PRECONS_DIR)) {
    console.log('No precons directory found — skipping');
    return;
  }

  const files = fs.readdirSync(PRECONS_DIR).filter((f) => f.endsWith('.json'));

  if (files.length === 0) {
    console.log('No precon JSON files found — skipping');
    return;
  }

  const admin = await prisma.user.findUnique({ where: { name: 'CBG-Admin' }, select: { id: true } });
  if (!admin) {
    console.log('CBG-Admin user not found — skipping precon import');
    return;
  }

  console.log(`Importing ${files.length} precon deck(s)...`);

  for (const file of files) {
    const filepath = path.join(PRECONS_DIR, file);
    let deckData;
    try {
      deckData = JSON.parse(fs.readFileSync(filepath, 'utf8'));
    } catch (err) {
      console.warn(`  Failed to parse ${file}: ${err.message}`);
      continue;
    }
    await importDeck(admin, deckData, file);
  }

  console.log('Precon import complete');
}

main()
  .catch((e) => {
    console.error('Error during precon import:', e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
