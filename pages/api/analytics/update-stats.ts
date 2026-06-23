import { NextApiRequest, NextApiResponse } from 'next';
import prisma from '../../../lib/prisma';

/**
 * Background job to update card statistics
 * This endpoint should be called periodically (e.g., via cron job)
 * to recalculate statistics for all cards based on current deck data.
 * 
 * Security: Add authorization header check in production
 * Example: if (req.headers.authorization !== `Bearer ${process.env.CRON_SECRET}`) return 401
 */
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  const cronSecret = process.env.CRON_SECRET;
  if (!cronSecret || req.headers.authorization !== `Bearer ${cronSecret}`) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  try {
    const startTime = Date.now();
    let updatedCount = 0;
    let createdCount = 0;

    // Get all deck cards grouped by card number and type
    const deckCards = await prisma.deckCard.findMany({
      where: {
        deck: {
          isPublic: true, // Only count public decks
          isHidden: false,
        },
      },
      select: {
        cardNumber: true,
        cardType: true,
        deckId: true,
      },
    });

    // Group by card number and type
    const cardStats: {
      [key: string]: {
        cardType: string;
        deckIds: Set<string>;
        totalCopies: number;
      };
    } = {};

    deckCards.forEach((dc) => {
      const key = dc.cardNumber;
      if (!key) return; // skip terrain cards saved with empty cardNumber
      if (!cardStats[key]) {
        cardStats[key] = {
          cardType: dc.cardType,
          deckIds: new Set(),
          totalCopies: 0,
        };
      }
      cardStats[key].deckIds.add(dc.deckId);
      cardStats[key].totalCopies++;
    });

    // Update or create statistics for each card
    for (const [cardNumber, stats] of Object.entries(cardStats)) {
      const totalDecks = stats.deckIds.size;
      const avgCopiesPerDeck = stats.totalCopies / totalDecks;

      const existingStat = await prisma.cardStatistic.findUnique({
        where: {
          cardType_cardNumber: {
            cardType: stats.cardType,
            cardNumber,
          },
        },
      });

      if (existingStat) {
        await prisma.cardStatistic.update({
          where: {
            cardType_cardNumber: {
              cardType: stats.cardType,
              cardNumber,
            },
          },
          data: {
            totalDecks,
            totalCopies: stats.totalCopies,
            avgCopiesPerDeck,
          },
        });
        updatedCount++;
      } else {
        await prisma.cardStatistic.create({
          data: {
            cardNumber,
            cardType: stats.cardType,
            totalDecks,
            totalCopies: stats.totalCopies,
            avgCopiesPerDeck,
          },
        });
        createdCount++;
      }
    }

    // Clean up statistics for cards no longer in any decks
    const allCardNumbers = Object.keys(cardStats);
    const deletedResult = await prisma.cardStatistic.deleteMany({
      where: {
        cardNumber: {
          notIn: allCardNumbers,
        },
      },
    });

    const duration = Date.now() - startTime;

    return res.status(200).json({
      success: true,
      message: 'Card statistics updated successfully',
      stats: {
        created: createdCount,
        updated: updatedCount,
        deleted: deletedResult.count,
        total: createdCount + updatedCount,
        duration: `${duration}ms`,
      },
    });
  } catch (error) {
    console.error('Statistics update error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to update statistics',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
}
