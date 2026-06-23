import { NextApiRequest, NextApiResponse } from 'next';
import prisma from '../../lib/prisma';
import { getCardFromDeckCard } from '../../lib/cardUtils';
import { compareDecks, validateDeckIds } from '../../lib/compareUtils';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  const { deckIds } = req.body;

  // Validate deck IDs
  const validation = validateDeckIds(deckIds);
  if (!validation.isValid) {
    return res.status(400).json({
      message: 'Invalid deck IDs',
      errors: validation.errors,
    });
  }

  try {
    // Fetch all decks with full data
    const decks = await prisma.deck.findMany({
      where: {
        id: {
          in: deckIds,
        },
      },
      select: {
        id: true,
        title: true,
        description: true,
        pilotRank: true,
        buildPoints: true,
        totalCards: true,
        views: true,
        likes: true,
        createdAt: true,
        updatedAt: true,
        user: {
          select: {
            id: true,
            name: true,
            image: true,
          },
        },
        deckCards: {
          select: {
            id: true,
            cardType: true,
            cardId: true,
            cardNumber: true,
            quantity: true,
            weapon: {
              select: {
                cardName: true,
                buildPoint: true,
              },
            },
            attack: {
              select: {
                cardName: true,
                cost: true,
              },
            },
            subSystem: {
              select: {
                cardName: true,
                cost: true,
              },
            },
            skill: {
              select: {
                cardName: true,
                cost: true,
              },
            },
            terrain: {
              select: {
                cardName: true,
              },
            },
          },
        },
      },
    });

    // Check if all decks were found
    if (decks.length !== deckIds.length) {
      const foundIds = decks.map((d) => d.id);
      const missingIds = deckIds.filter((id: string) => !foundIds.includes(id));
      return res.status(404).json({
        message: 'Some decks not found',
        missingIds,
      });
    }

    // Format deck cards with full information
    const formattedDecks = decks.map((deck) => ({
      ...deck,
      deckCards: deck.deckCards.map((deckCard) => {
        const card = getCardFromDeckCard(deckCard);
        
        // Get card name from the appropriate relation
        let cardName = '';
        let cost = 0;
        
        if (deckCard.cardType === 'weapon' && deckCard.weapon) {
          cardName = deckCard.weapon.cardName;
          cost = deckCard.weapon.buildPoint || 0;
        } else if (deckCard.cardType === 'attack' && deckCard.attack) {
          cardName = deckCard.attack.cardName;
          cost = deckCard.attack.cost || 0;
        } else if (deckCard.cardType === 'sub_system' && deckCard.subSystem) {
          cardName = deckCard.subSystem.cardName;
          cost = deckCard.subSystem.cost || 0;
        } else if (deckCard.cardType === 'skill' && deckCard.skill) {
          cardName = deckCard.skill.cardName;
          cost = deckCard.skill.cost || 0;
        } else if (deckCard.cardType === 'terrain' && deckCard.terrain) {
          cardName = deckCard.terrain.cardName;
          cost = 0;
        }

        return {
          id: deckCard.id,
          cardType: deckCard.cardType,
          cardNumber: deckCard.cardNumber,
          cardName,
          quantity: deckCard.quantity,
          cost,
          buildPoint: cost,
        };
      }),
    }));

    // Perform comparison
    const comparison = compareDecks(formattedDecks as any);

    return res.status(200).json(comparison);
  } catch (error) {
    console.error('Error comparing decks:', error);
    return res.status(500).json({ message: 'Failed to compare decks' });
  }
}
