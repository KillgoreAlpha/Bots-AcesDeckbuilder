const { PrismaClient } = require('@prisma/client');
const path = require('path');
const fs   = require('fs');

const prisma = new PrismaClient();

// Run `node scripts/database-to-json.js` to regenerate this file from database.xlsx
const SEEDS_PATH = path.join(__dirname, 'seeds.json');

async function main() {
  console.log('Starting database seed...');

  if (!fs.existsSync(SEEDS_PATH)) {
    console.error(`Seeds file not found: ${SEEDS_PATH}`);
    console.error('Run: node scripts/database-to-json.js');
    process.exit(1);
  }

  const seeds = JSON.parse(fs.readFileSync(SEEDS_PATH, 'utf8'));

  // ── Remove stale records not present in seeds ─────────────────────────────
  console.log('\nCleaning up stale records...');
  const cleanup = [
    { model: prisma.weapon,    key: 'weapons',    cardType: 'weapon',     table: 'Weapon' },
    { model: prisma.attack,    key: 'attacks',    cardType: 'attack',     table: 'Attack' },
    { model: prisma.subSystem, key: 'subSystems', cardType: 'sub_system', table: 'SubSystem' },
    { model: prisma.skill,     key: 'skills',     cardType: 'skill',      table: 'Skill' },
    { model: prisma.terrain,   key: 'terrain',    cardType: 'terrain',    table: 'Terrain' },
    { model: prisma.extra,     key: 'extras',     cardType: 'extra',      table: 'Extra' },
  ];
  for (const { model, key, cardType, table } of cleanup) {
    const seedNumbers = new Set(seeds[key].map(c => c.cardNumber));
    const existing = await model.findMany({ select: { id: true, cardNumber: true } });
    const staleRecords = existing.filter(r => !seedNumbers.has(r.cardNumber));
    const staleIds = staleRecords.map(r => r.id);
    if (staleIds.length > 0) {
      const staleNumbers = staleRecords.map(r => r.cardNumber);
      // Delete dependent join records by cardType+cardId (the actual FK columns)
      await prisma.supportUnitLoadoutCard.deleteMany({ where: { cardId: { in: staleIds }, cardType } });
      await prisma.deckCard.deleteMany({ where: { cardId: { in: staleIds }, cardType } });
      await prisma.userCollection.deleteMany({ where: { cardId: { in: staleIds }, cardType } });
      // Use raw SQL to delete the stale card records. With relationMode="prisma" there are
      // no actual DB FK constraints — Prisma enforces them at the application level and
      // incorrectly flags violations when other card types share the same numeric cardId.
      const placeholders = staleIds.map(() => '?').join(', ');
      await prisma.$executeRawUnsafe(`DELETE FROM \`${table}\` WHERE \`id\` IN (${placeholders})`, ...staleIds);
      console.log(`  Removed ${staleIds.length} stale ${key}: ${staleNumbers.join(', ')}`);
    }
  }

  // ── Weapons ──────────────────────────────────────────────────────────────
  console.log('\nSeeding Weapons...');
  let weaponCount = 0;
  for (const w of seeds.weapons) {
    try {
      await prisma.weapon.upsert({
        where: { cardNumber: w.cardNumber },
        update: {
          cardName:         w.cardName,
          buildPoint:       w.buildPoint,
          attribute:        w.attribute,
          type:             w.type,
          minRange:         w.minRange,
          maxRange:         w.maxRange,
          additionalType:   w.additionalType,
          baseWeapon:       w.baseWeapon,
          class1:           w.class1,
          class2:           w.class2,
          class3:           w.class3,
          additionalClass:  w.additionalClass,
          modifier:         w.modifier,
          damage:           w.damage,
          durability:       w.durability,
          durabilityDamage: w.durabilityDamage,
          effectKeyword:    w.effectKeyword,
          defaultQty:       w.defaultQty ?? null,
        },
        create: {
          cardNumber:       w.cardNumber,
          cardName:         w.cardName,
          buildPoint:       w.buildPoint,
          attribute:        w.attribute,
          type:             w.type,
          minRange:         w.minRange,
          maxRange:         w.maxRange,
          additionalType:   w.additionalType,
          baseWeapon:       w.baseWeapon,
          class1:           w.class1,
          class2:           w.class2,
          class3:           w.class3,
          additionalClass:  w.additionalClass,
          modifier:         w.modifier,
          damage:           w.damage,
          durability:       w.durability,
          durabilityDamage: w.durabilityDamage,
          effectKeyword:    w.effectKeyword,
          defaultQty:       w.defaultQty ?? null,
        },
      });
      weaponCount++;
    } catch (error) {
      console.error(`  Error seeding weapon ${w.cardNumber}:`, error.message);
    }
  }
  console.log(`  Seeded ${weaponCount} weapons`);

  // ── Attacks ───────────────────────────────────────────────────────────────
  console.log('\nSeeding Attacks...');
  let attackCount = 0;
  for (const a of seeds.attacks) {
    try {
      await prisma.attack.upsert({
        where: { cardNumber: a.cardNumber },
        update: {
          cardName:         a.cardName,
          cost:             a.cost,
          baseWeapon:       a.baseWeapon,
          attribute:        a.attribute,
          type1:            a.type1,
          type2:            a.type2,
          minRange:         a.minRange,
          maxRange:         a.maxRange,
          primaryDamage:    a.primaryDamage,
          secondaryDamage:  a.secondaryDamage,
          modifier:         a.modifier,
          attackType:       a.attackType,
          durabilityDamage: a.durabilityDamage,
          timing:           a.timing,
          rank:             a.rank,
          effect:           a.effect,
        },
        create: {
          cardNumber:       a.cardNumber,
          cardName:         a.cardName,
          cost:             a.cost,
          baseWeapon:       a.baseWeapon,
          attribute:        a.attribute,
          type1:            a.type1,
          type2:            a.type2,
          minRange:         a.minRange,
          maxRange:         a.maxRange,
          primaryDamage:    a.primaryDamage,
          secondaryDamage:  a.secondaryDamage,
          modifier:         a.modifier,
          attackType:       a.attackType,
          durabilityDamage: a.durabilityDamage,
          timing:           a.timing,
          rank:             a.rank,
          effect:           a.effect,
        },
      });
      attackCount++;
    } catch (error) {
      console.error(`  Error seeding attack ${a.cardNumber}:`, error.message);
    }
  }
  console.log(`  Seeded ${attackCount} attacks`);

  // ── Sub-Systems ───────────────────────────────────────────────────────────
  console.log('\nSeeding Sub-Systems...');
  let subSystemCount = 0;
  for (const s of seeds.subSystems) {
    try {
      await prisma.subSystem.upsert({
        where: { cardNumber: s.cardNumber },
        update: {
          cardName:    s.cardName,
          cost:        s.cost,
          type:        s.type,
          modifier:    s.modifier,
          durability:  s.durability,
          requirement: s.requirement,
          uptime:      s.uptime,
          effect:      s.effect,
          grantAmmo:    s.grantAmmo ?? null,
          grantAmmoQty: s.grantAmmoQty ?? null,
        },
        create: {
          cardNumber:  s.cardNumber,
          cardName:    s.cardName,
          cost:        s.cost,
          type:        s.type,
          modifier:    s.modifier,
          durability:  s.durability,
          requirement: s.requirement,
          uptime:      s.uptime,
          effect:      s.effect,
          grantAmmo:    s.grantAmmo ?? null,
          grantAmmoQty: s.grantAmmoQty ?? null,
        },
      });
      subSystemCount++;
    } catch (error) {
      console.error(`  Error seeding sub-system ${s.cardNumber}:`, error.message);
    }
  }
  console.log(`  Seeded ${subSystemCount} sub-systems`);

  // ── Skills ────────────────────────────────────────────────────────────────
  console.log('\nSeeding Skills...');
  let skillCount = 0;
  for (const sk of seeds.skills) {
    try {
      await prisma.skill.upsert({
        where: { cardNumber: sk.cardNumber },
        update: {
          cardName: sk.cardName,
          cost:     sk.cost,
          rank:     sk.rank,
          type:     sk.type,
          timing:   sk.timing,
          effect:   sk.effect,
        },
        create: {
          cardNumber: sk.cardNumber,
          cardName:   sk.cardName,
          cost:       sk.cost,
          rank:       sk.rank,
          type:       sk.type,
          timing:     sk.timing,
          effect:     sk.effect,
        },
      });
      skillCount++;
    } catch (error) {
      console.error(`  Error seeding skill ${sk.cardNumber}:`, error.message);
    }
  }
  console.log(`  Seeded ${skillCount} skills`);

  // ── Terrain ───────────────────────────────────────────────────────────────
  console.log('\nSeeding Terrain...');
  let terrainCount = 0;
  for (const t of seeds.terrain) {
    try {
      await prisma.terrain.upsert({
        where: { cardNumber: t.cardNumber },
        update: {
          cardName:      t.cardName,
          tileAllotment: t.tileAllotment,
          effect:        t.effect,
        },
        create: {
          cardNumber:    t.cardNumber,
          cardName:      t.cardName,
          tileAllotment: t.tileAllotment,
          effect:        t.effect,
        },
      });
      terrainCount++;
    } catch (error) {
      console.error(`  Error seeding terrain ${t.cardNumber}:`, error.message);
    }
  }
  console.log(`  Seeded ${terrainCount} terrain cards`);

  // ── Extras ────────────────────────────────────────────────────────────────
  console.log('\nSeeding Extras...');
  let extrasCount = 0;
  for (const e of seeds.extras) {
    try {
      await prisma.extra.upsert({
        where: { cardNumber: e.cardNumber },
        update: {
          cardName:    e.cardName,
          type:        e.type,
          deck:        e.deck,
          durability:  e.durability,
          cost:        e.cost,
          doubleSided: e.doubleSided,
          effect:      e.effect,
        },
        create: {
          cardNumber:  e.cardNumber,
          cardName:    e.cardName,
          type:        e.type,
          deck:        e.deck,
          durability:  e.durability,
          cost:        e.cost,
          doubleSided: e.doubleSided,
          effect:      e.effect,
        },
      });
      extrasCount++;
    } catch (error) {
      console.error(`  Error seeding extra ${e.cardNumber}:`, error.message);
    }
  }
  console.log(`  Seeded ${extrasCount} extras`);

  const total = weaponCount + attackCount + subSystemCount + skillCount + terrainCount + extrasCount;
  console.log(`\nDone! Total cards seeded: ${total}`);
}

main()
  .catch(e => {
    console.error('Error during seeding:', e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
