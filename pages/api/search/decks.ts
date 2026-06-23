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
    pilotRank,
    minBuildPoints,
    maxBuildPoints,
    userId,
    tags,
    sortBy = 'recent',
    sortOrder = 'desc',
    page = '1',
    limit = '20',
    isPublic,
  } = req.query;

  const pageNum = parseInt(page as string, 10);
  const limitNum = parseInt(limit as string, 10);
  const skip = (pageNum - 1) * limitNum;
  const searchQuery = (q as string).trim();

  try {
    // Build WHERE clause
    const whereClause: any = {
      AND: [
        { user: { id: { not: '' } } },
      ],
    };

    // Always exclude hidden decks from public search
    whereClause.AND.push({ isHidden: false });

    // Public filter
    if (isPublic === 'true') {
      whereClause.AND.push({ isPublic: true });
    } else if (isPublic === 'false') {
      whereClause.AND.push({ isPublic: false });
    }

    // Text search (title or description)
    if (searchQuery) {
      whereClause.AND.push({
        OR: [
          { title: { contains: searchQuery } },
          { description: { contains: searchQuery } },
        ],
      });
    }

    // Pilot rank filter
    if (pilotRank) {
      const rankNum = parseInt(pilotRank as string, 10);
      whereClause.AND.push({ pilotRank: rankNum });
    }

    // Build points range filter
    if (minBuildPoints || maxBuildPoints) {
      const bpFilter: any = {};
      if (minBuildPoints) {
        bpFilter.gte = parseInt(minBuildPoints as string, 10);
      }
      if (maxBuildPoints) {
        bpFilter.lte = parseInt(maxBuildPoints as string, 10);
      }
      whereClause.AND.push({ buildPoints: bpFilter });
    }

    // User filter
    if (userId) {
      whereClause.AND.push({ userId: userId as string });
    }

    // Tags filter
    if (tags) {
      const tagIds = (tags as string).split(',').map((id) => parseInt(id, 10));
      whereClause.AND.push({
        deckTags: {
          some: {
            tagId: {
              in: tagIds,
            },
          },
        },
      });
    }

    // Determine sort field
    let orderBy: any = {};
    switch (sortBy) {
      case 'popular':
        orderBy = { likes: sortOrder };
        break;
      case 'views':
        orderBy = { views: sortOrder };
        break;
      case 'name':
        orderBy = { title: sortOrder };
        break;
      case 'buildPoints':
        orderBy = { buildPoints: sortOrder };
        break;
      case 'recent':
      default:
        orderBy = { createdAt: sortOrder };
        break;
    }

    // Get total count for pagination
    const totalCount = await prisma.deck.count({
      where: whereClause,
    });

    // Fetch decks
    const decks = await prisma.deck.findMany({
      where: whereClause,
      select: {
        id: true,
        title: true,
        description: true,
        pilotRank: true,
        buildPoints: true,
        views: true,
        likes: true,
        totalCards: true,
        coverImage: true,
        isPublic: true,
        createdAt: true,
        updatedAt: true,
        user: {
          select: {
            id: true,
            name: true,
            image: true,
          },
        },
        deckTags: {
          select: {
            tag: {
              select: {
                id: true,
                tagName: true,
              },
            },
          },
        },
        _count: {
          select: {
            deckComments: true,
          },
        },
      },
      orderBy,
      skip,
      take: limitNum,
    });

    // Format response
    const formattedDecks = decks.map((deck) => ({
      id: deck.id,
      title: deck.title,
      description: deck.description,
      pilotRank: deck.pilotRank,
      buildPoints: deck.buildPoints,
      views: deck.views,
      likes: deck.likes,
      totalCards: deck.totalCards,
      coverImage: deck.coverImage,
      isPublic: deck.isPublic,
      createdAt: deck.createdAt,
      updatedAt: deck.updatedAt,
      user: deck.user,
      tags: deck.deckTags.map((dt) => dt.tag),
      commentCount: deck._count.deckComments,
    }));

    const totalPages = Math.ceil(totalCount / limitNum);

    return res.status(200).json({
      decks: formattedDecks,
      pagination: {
        currentPage: pageNum,
        totalPages,
        totalCount,
        limit: limitNum,
        hasMore: pageNum < totalPages,
      },
      filters: {
        q: searchQuery,
        pilotRank: pilotRank ? parseInt(pilotRank as string, 10) : null,
        minBuildPoints: minBuildPoints ? parseInt(minBuildPoints as string, 10) : null,
        maxBuildPoints: maxBuildPoints ? parseInt(maxBuildPoints as string, 10) : null,
        userId: userId || null,
        tags: tags ? (tags as string).split(',').map((id) => parseInt(id, 10)) : [],
        sortBy,
        sortOrder,
      },
    });
  } catch (error) {
    console.error('Error searching decks:', error);
    return res.status(500).json({ message: 'Failed to search decks' });
  }
}
