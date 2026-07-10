import { NextApiRequest, NextApiResponse } from 'next';
import prisma from '../../../lib/prisma';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  const {
    q = '',
    cardType,
    attribute,
    minCost,
    maxCost,
    rank,
    timing,
    type,
    sortBy = 'name',
    sortOrder = 'asc',
    page = '1',
    limit = '50',
    // Weapon-specific
    weaponAttribute,
    weaponType,
    weaponMinRange,
    weaponMaxRange,
    weaponMinDamage,
    weaponMaxDamage,
    weaponMinDurDmg,
    weaponMaxDurDmg,
    weaponHasLimitedAmmo,
    weaponHasDurability,
    // Sub-system-specific
    subSystemType,
    subSystemArmorStack,
    subSystemUptime,
    subSystemHasDurability,
    subSystemPhase,
    // Attack-specific
    attackType,
    attackRank,
    attackWeaponType,
    attackAttribute,
    attackPhase,
    attackMinDamage,
    attackMaxDamage,
    attackMinDurDmg,
    attackMaxDurDmg,
    // Skill-specific
    skillRank,
    skillPhase,
    skillManeuver,
  } = req.query;

  const pageNum = parseInt(page as string, 10);
  const limitNum = parseInt(limit as string, 10);
  const skip = (pageNum - 1) * limitNum;
  const searchQuery = (q as string).trim();

  // Parsed numeric filter values
  const wMinRange = weaponMinRange ? parseInt(weaponMinRange as string, 10) : null;
  const wMaxRange = weaponMaxRange ? parseInt(weaponMaxRange as string, 10) : null;
  const wMinDamage = weaponMinDamage ? parseInt(weaponMinDamage as string, 10) : null;
  const wMaxDamage = weaponMaxDamage ? parseInt(weaponMaxDamage as string, 10) : null;
  const wMinDurDmg = weaponMinDurDmg ? parseInt(weaponMinDurDmg as string, 10) : null;
  const wMaxDurDmg = weaponMaxDurDmg ? parseInt(weaponMaxDurDmg as string, 10) : null;
  const aMinDamage = attackMinDamage ? parseInt(attackMinDamage as string, 10) : null;
  const aMaxDamage = attackMaxDamage ? parseInt(attackMaxDamage as string, 10) : null;
  const aMinDurDmg = attackMinDurDmg ? parseInt(attackMinDurDmg as string, 10) : null;
  const aMaxDurDmg = attackMaxDurDmg ? parseInt(attackMaxDurDmg as string, 10) : null;
  const ssArmorStack = subSystemArmorStack ? parseInt(subSystemArmorStack as string, 10) : null;

  const hasWeaponRangeFilter = wMinRange !== null || wMaxRange !== null;

  try {
    let results: any[] = [];
    let totalCount = 0;

    const buildTextSearch = (fields: string[]) => {
      if (!searchQuery) return {};
      return {
        OR: fields.map((field) => ({
          [field]: { contains: searchQuery },
        })),
      };
    };

    const buildCostFilter = (costField: string) => {
      if (!minCost && !maxCost) return {};
      const filter: any = {};
      if (minCost) filter.gte = parseInt(minCost as string, 10);
      if (maxCost) filter.lte = parseInt(maxCost as string, 10);
      return { [costField]: filter };
    };

    const getSortField = (ct: string) => {
      switch (sortBy) {
        case 'cost':
          return ct === 'weapon' ? 'buildPoint' : 'cost';
        case 'popularity':
          return 'cardNumber';
        case 'cardNumber':
          return 'cardNumber';
        case 'name':
        default:
          return 'cardName';
      }
    };

    const cardTypes = cardType ? [cardType] : ['weapon', 'attack', 'sub_system', 'skill', 'terrain', 'extra'];
    const isSingleType = cardTypes.length === 1;
    const deferPagination = isSingleType && (
      sortBy === 'cardNumber' ||
      (cardType === 'weapon' && hasWeaponRangeFilter)
    );
    // Multi-type search merges each type's results, then globally sorts and
    // paginates the merged set (below). When the requested sort field is the
    // one each per-type query already orders by ('name'/'cost' -> cardName/
    // cost via getSortField), any row in the true global page must be in its
    // own type's top `skip + limit` -- so bounding each type's fetch there
    // (instead of fetching every matching row) is safe and cuts DB transfer
    // roughly proportional to total match count. 'popularity' and
    // 'cardNumber' re-sort by a field the DB query doesn't order by, so they
    // stay unbounded (deferPagination already does this for single-type).
    const canBoundMultiType = !isSingleType && (sortBy === 'name' || sortBy === 'cost');
    const paginationArgs: { skip?: number; take?: number } = (!deferPagination && isSingleType)
      ? { skip, take: limitNum }
      : canBoundMultiType
      ? { take: skip + limitNum }
      : {};

    async function fetchType(cardTypeName: string | string[]): Promise<{ typeResults: any[]; typeCount: number }> {
      let typeResults: any[] = [];
      let typeCount = 0;

      switch (cardTypeName) {
        case 'weapon': {
          const where: any = {
            ...buildTextSearch(['cardName', 'effectKeyword']),
          };

          // Attribute filter (new weaponAttribute param takes priority)
          const attrFilter = (weaponAttribute as string) || (attribute as string) || null;
          if (attrFilter) {
            if (attrFilter === 'None') {
              where.OR = [{ attribute: null }, { attribute: '' }];
            } else {
              where.attribute = attrFilter;
            }
          }

          // Weapon type filter
          if (weaponType) {
            switch (weaponType as string) {
              case 'Ranged':
                where.type = 'Ranged';
                where.AND = [...(where.AND || []),
                  { OR: [{ additionalType: null }, { additionalType: { notIn: ['Bit', 'Funnel', 'Ammo'] } }] }
                ];
                break;
              case 'Melee':
                where.type = 'Melee';
                where.AND = [...(where.AND || []),
                  { OR: [{ additionalType: null }, { additionalType: { not: 'Funnel' } }] }
                ];
                break;
              case 'Bit':
                where.additionalType = 'Bit';
                break;
              case 'Funnel':
                where.additionalType = 'Funnel';
                break;
              case 'Shield':
                where.type = 'Shield';
                break;
              case 'Ammo':
                where.additionalType = 'Ammo';
                break;
            }
          }

          // Damage filters (DB-level, Int fields)
          if (wMinDamage !== null || wMaxDamage !== null) {
            const dmgFilter: any = {};
            if (wMinDamage !== null) dmgFilter.gte = wMinDamage;
            if (wMaxDamage !== null) dmgFilter.lte = wMaxDamage;
            where.damage = dmgFilter;
          }

          if (wMinDurDmg !== null || wMaxDurDmg !== null) {
            const ddFilter: any = {};
            if (wMinDurDmg !== null) ddFilter.gte = wMinDurDmg;
            if (wMaxDurDmg !== null) ddFilter.lte = wMaxDurDmg;
            where.durabilityDamage = ddFilter;
          }

          if (weaponHasLimitedAmmo === 'true') {
            where.effectKeyword = { contains: 'Limited Ammunition' };
          }

          if (weaponHasDurability === 'true') {
            where.AND = [...(where.AND || []), { durability: { gt: 0 } }];
          }

          if (minCost || maxCost) {
            Object.assign(where, buildCostFilter('buildPoint'));
          }

          typeCount = await prisma.weapon.count({ where });

          typeResults = await prisma.weapon.findMany({
            where,
            select: {
              id: true,
              cardNumber: true,
              cardName: true,
              buildPoint: true,
              attribute: true,
              type: true,
              additionalType: true,
              minRange: true,
              maxRange: true,
              damage: true,
              durability: true,
              durabilityDamage: true,
              effectKeyword: true,
            },
            orderBy: { [getSortField('weapon')]: sortOrder },
            ...paginationArgs,
          });

          // In-memory range filter (maxRange is String in DB)
          if (hasWeaponRangeFilter) {
            typeResults = typeResults.filter((card) => {
              const rangeVal = card.maxRange !== null && card.maxRange !== undefined
                ? parseInt(card.maxRange, 10)
                : null;
              if (wMinRange !== null && (rangeVal === null || isNaN(rangeVal) || rangeVal < wMinRange)) return false;
              if (wMaxRange !== null && (rangeVal === null || isNaN(rangeVal) || rangeVal > wMaxRange)) return false;
              return true;
            });
            typeCount = typeResults.length;
          }

          typeResults = typeResults.map((card) => ({
            ...card,
            cardType: 'weapon',
            cost: card.buildPoint,
          }));
          break;
        }

        case 'attack': {
          const where: any = {
            ...buildTextSearch(['cardName', 'effect']),
          };

          // Use attackAttribute if provided, else fall back to generic attribute
          const aAttr = (attackAttribute as string) || (attribute as string) || null;
          if (aAttr) {
            where.attribute = aAttr;
          }

          // attackType (Ace Special Attack, Special Attack, etc.)
          if (attackType) {
            where.attackType = attackType as string;
          }

          // attackRank
          if (attackRank) {
            where.rank = attackRank as string;
          } else if (rank) {
            where.rank = rank as string;
          }

          // attackWeaponType maps to type1
          if (attackWeaponType) {
            where.type1 = attackWeaponType as string;
          }

          // attackPhase maps to timing
          if (attackPhase) {
            where.timing = attackPhase as string;
          } else if (timing) {
            where.timing = timing as string;
          }

          // Damage filters
          if (aMinDamage !== null || aMaxDamage !== null) {
            const dmgFilter: any = {};
            if (aMinDamage !== null) dmgFilter.gte = aMinDamage;
            if (aMaxDamage !== null) dmgFilter.lte = aMaxDamage;
            where.primaryDamage = dmgFilter;
          }

          if (aMinDurDmg !== null || aMaxDurDmg !== null) {
            const ddFilter: any = {};
            if (aMinDurDmg !== null) ddFilter.gte = aMinDurDmg;
            if (aMaxDurDmg !== null) ddFilter.lte = aMaxDurDmg;
            where.durabilityDamage = ddFilter;
          }

          if (minCost || maxCost) {
            Object.assign(where, buildCostFilter('cost'));
          }

          typeCount = await prisma.attack.count({ where });

          typeResults = await prisma.attack.findMany({
            where,
            select: {
              id: true,
              cardNumber: true,
              cardName: true,
              cost: true,
              baseWeapon: true,
              attribute: true,
              type1: true,
              type2: true,
              minRange: true,
              maxRange: true,
              primaryDamage: true,
              secondaryDamage: true,
              durabilityDamage: true,
              attackType: true,
              timing: true,
              rank: true,
              effect: true,
            },
            orderBy: { [getSortField('attack')]: sortOrder },
            ...paginationArgs,
          });

          typeResults = typeResults.map((card) => ({
            ...card,
            cardType: 'attack',
          }));
          break;
        }

        case 'sub_system': {
          const where: any = {
            ...buildTextSearch(['cardName', 'effect']),
          };

          // subSystemType takes priority over generic type
          const ssType = (subSystemType as string) || null;
          if (ssType) {
            if (ssType === 'Armor Stack') {
              if (ssArmorStack !== null) {
                where.type = `Armor Stack ${ssArmorStack}`;
              } else {
                where.type = { startsWith: 'Armor Stack' };
              }
            } else if (ssType === 'Psycho') {
              where.AND = [...(where.AND || []), {
                OR: [
                  { effect: { contains: 'Psycho' } },
                  { requirement: { contains: 'Psycho' } },
                ],
              }];
            } else {
              where.type = ssType;
            }
          } else if (type) {
            where.type = type as string;
          }

          if (subSystemUptime) {
            where.uptime = subSystemUptime as string;
          }

          if (subSystemHasDurability === 'true') {
            where.AND = [...(where.AND || []), { durability: { gt: 0 } }];
          }

          if (subSystemPhase === 'true') {
            where.AND = [...(where.AND || []), {
              OR: [
                { effect: { contains: 'Any:' } },
                { effect: { contains: 'End:' } },
                { effect: { contains: 'Movement:' } },
                { effect: { contains: 'Standby:' } },
                { effect: { contains: 'Action:' } },
              ],
            }];
          }

          if (minCost || maxCost) {
            Object.assign(where, buildCostFilter('cost'));
          }

          typeCount = await prisma.subSystem.count({ where });

          typeResults = await prisma.subSystem.findMany({
            where,
            select: {
              id: true,
              cardNumber: true,
              cardName: true,
              cost: true,
              type: true,
              modifier: true,
              durability: true,
              requirement: true,
              uptime: true,
              effect: true,
            },
            orderBy: { [getSortField('sub_system')]: sortOrder },
            ...paginationArgs,
          });

          typeResults = typeResults.map((card) => ({
            ...card,
            cardType: 'sub_system',
          }));
          break;
        }

        case 'skill': {
          const where: any = {
            ...buildTextSearch(['cardName', 'effect']),
          };

          // skillRank takes priority over generic rank
          if (skillRank) {
            where.rank = skillRank as string;
          } else if (rank) {
            where.rank = rank as string;
          }

          // skillPhase maps to timing
          if (skillPhase) {
            where.timing = skillPhase as string;
          } else if (timing) {
            where.timing = timing as string;
          }

          if (skillManeuver === 'true') {
            where.type = 'Skill Maneuver';
          } else if (type) {
            where.type = type as string;
          }

          if (minCost || maxCost) {
            Object.assign(where, buildCostFilter('cost'));
          }

          typeCount = await prisma.skill.count({ where });

          typeResults = await prisma.skill.findMany({
            where,
            select: {
              id: true,
              cardNumber: true,
              cardName: true,
              cost: true,
              rank: true,
              type: true,
              timing: true,
              effect: true,
            },
            orderBy: { [getSortField('skill')]: sortOrder },
            ...paginationArgs,
          });

          typeResults = typeResults.map((card) => ({
            ...card,
            cardType: 'skill',
          }));
          break;
        }

        case 'terrain': {
          const where: any = {
            ...buildTextSearch(['cardName', 'effect']),
          };

          typeCount = await prisma.terrain.count({ where });

          typeResults = await prisma.terrain.findMany({
            where,
            select: {
              id: true,
              cardNumber: true,
              cardName: true,
              tileAllotment: true,
              effect: true,
            },
            orderBy: { [getSortField('terrain')]: sortOrder as 'asc' | 'desc' },
            ...paginationArgs,
          });

          typeResults = typeResults.map((card) => ({
            ...card,
            cardType: 'terrain',
            cost: 0,
          }));
          break;
        }

        case 'extra': {
          const where: any = {
            ...buildTextSearch(['cardName', 'effect']),
          };

          if (type) {
            where.type = type as string;
          }

          if (minCost || maxCost) {
            Object.assign(where, buildCostFilter('cost'));
          }

          typeCount = await prisma.extra.count({ where });

          typeResults = await prisma.extra.findMany({
            where,
            select: {
              id: true,
              cardNumber: true,
              cardName: true,
              type: true,
              deck: true,
              durability: true,
              cost: true,
              doubleSided: true,
              effect: true,
            },
            orderBy: { [getSortField('extra')]: sortOrder },
            ...paginationArgs,
          });

          typeResults = typeResults.map((card) => ({
            ...card,
            cardType: 'extra',
          }));
          break;
        }
      }

      return { typeResults, typeCount };
    }

    const perType = await Promise.all(cardTypes.map(fetchType));
    for (const { typeResults, typeCount } of perType) {
      results.push(...typeResults);
      totalCount += typeCount;
    }

    // Multi-type in-memory sort
    if (!isSingleType) {
      if (sortBy === 'name') {
        results.sort((a, b) => {
          const cmp = (a.cardName || '').localeCompare(b.cardName || '');
          return sortOrder === 'desc' ? -cmp : cmp;
        });
      } else if (sortBy === 'cost') {
        results.sort((a, b) => {
          const cmp = (a.cost ?? 0) - (b.cost ?? 0);
          return sortOrder === 'desc' ? -cmp : cmp;
        });
      }
    }

    // Popularity sort
    if (sortBy === 'popularity') {
      const cardNumbers = results.map((card) => card.cardNumber);
      const statistics = await prisma.cardStatistic.findMany({
        where: { cardNumber: { in: cardNumbers } },
        select: { cardNumber: true, totalDecks: true },
      });
      const statsMap = new Map(statistics.map((stat) => [stat.cardNumber, stat.totalDecks]));
      results = results.map((card) => ({ ...card, totalDecks: statsMap.get(card.cardNumber) || 0 }));
      results.sort((a, b) => sortOrder === 'desc' ? b.totalDecks - a.totalDecks : a.totalDecks - b.totalDecks);
    }

    // Card number natural sort
    if (sortBy === 'cardNumber') {
      const parseCardNumber = (cn: string) => {
        const m = cn.match(/^([A-Z]+)(\d+)(?:-(\d+))?$/);
        if (!m) return null;
        return { prefix: m[1], primary: parseInt(m[2]), secondary: m[3] !== undefined ? parseInt(m[3]) : -1 };
      };
      results.sort((a, b) => {
        const aN = parseCardNumber(a.cardNumber || '');
        const bN = parseCardNumber(b.cardNumber || '');
        if (!aN || !bN) {
          const cmp = (a.cardNumber || '').localeCompare(b.cardNumber || '');
          return sortOrder === 'desc' ? -cmp : cmp;
        }
        if (aN.prefix !== bN.prefix) {
          const cmp = aN.prefix.localeCompare(bN.prefix);
          return sortOrder === 'desc' ? -cmp : cmp;
        }
        if (aN.primary !== bN.primary) {
          const cmp = aN.primary - bN.primary;
          return sortOrder === 'desc' ? -cmp : cmp;
        }
        const cmp = aN.secondary - bN.secondary;
        return sortOrder === 'desc' ? -cmp : cmp;
      });
    }

    // Paginate deferred results
    if (!isSingleType || deferPagination) {
      results = results.slice(skip, skip + limitNum);
    }

    const totalPages = Math.ceil(totalCount / limitNum);

    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).json({
      cards: results,
      pagination: {
        currentPage: pageNum,
        totalPages,
        totalCount,
        limit: limitNum,
        hasMore: pageNum < totalPages,
      },
      filters: {
        q: searchQuery,
        cardType: cardType || 'all',
        attribute: attribute || null,
        minCost: minCost ? parseInt(minCost as string, 10) : null,
        maxCost: maxCost ? parseInt(maxCost as string, 10) : null,
        rank: rank || null,
        timing: timing || null,
        type: type || null,
        sortBy,
        sortOrder,
      },
    });
  } catch (error) {
    console.error('Error searching cards:', error);
    return res.status(500).json({ message: 'Failed to search cards' });
  }
}
