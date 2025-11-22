import { log } from 'console';
import { NextApiRequest, NextApiResponse } from 'next';

// ✅ Fonction pour mettre à jour un artiste ou un volontaire
async function updatePerson(type: 'Artists' | 'Volunteers', id: string, data: any) {
  // ❌ Ancienne URL Firebase hébergée
   const url = `https://transactions-man-default-rtdb.firebaseio.com/${type}/${id}.json`;

  // ✅ Nouvelle URL vers Firebase Emulator local
  //const url = `http://127.0.0.1:9000/${type}/${id}.json?ns=teststage-26956`;

  try {
    const currentDataResponse = await fetch(url);
    const currentData = await currentDataResponse.json();

    const newItemSold = parseInt(currentData.item_sold || 0) + 1;
    const newOwedAmount = parseFloat(currentData.owed_amount || 0) + (type === 'Volunteers' ? parseFloat(data.price) * 0.10 : parseFloat(data.price) * 0.55);
    const roundedOwedAmount = Math.round(newOwedAmount * 100) / 100;
    const newTotalRevenue = parseFloat(currentData.total_revenue || 0) + parseFloat(data.price);

    const updateResponse = await fetch(url, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        item_sold: newItemSold,
        owed_amount: roundedOwedAmount,
        total_revenue: newTotalRevenue,
      }),
    });

    return await updateResponse.json();
  } catch (error: unknown) {
    if (error instanceof Error) {
      console.error(`🔥 Erreur lors de la mise à jour de ${type.slice(0, -1)}:`, error.message);
    } else {
      console.error(`🔥 Erreur lors de la mise à jour de ${type.slice(0, -1)}:`, 'Erreur inconnue');
    }
    throw new Error(`Failed to update ${type.slice(0, -1)}`);
  }
}

// ✅ Gestion de l'API pour les ventes
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { method } = req;

  switch (method) {
    case 'GET':
      // 📌 Récupérer toutes les ventes
      try {
        // ❌ Ancienne URL Firebase hébergée
        // const response = await fetch('https://transactions-man-default-rtdb.firebaseio.com/Sales.json');

        // ✅ Nouvelle URL vers Firebase Emulator local
        const response = await fetch('http://127.0.0.1:9000/Sales.json?ns=teststage-26956');
        const data = await response.json();

        const sales = Object.entries(data || {}).map(([key, value]: [string, any]) => ({
          id: key,
          ...value,
        }));

        res.status(200).json(sales);
      } catch (error) {
        console.error("🔥 Erreur lors de la récupération des ventes:", error);
        res.status(500).json({ error: 'Failed to fetch sales' });
      }
      break;

    case 'POST':
      const { price, volunteer_id, artist_id } = req.body;

      try {
        const newSale = req.body;

        // ❌ Ancienne URL Firebase hébergée
        // const saleResponse = await fetch('https://transactions-man-default-rtdb.firebaseio.com/Sales.json', {

        // ✅ Nouvelle URL vers Firebase Emulator local
        const saleResponse = await fetch('http://127.0.0.1:9000/Sales.json?ns=teststage-26956', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(newSale),
        });

        const saleData = await saleResponse.json();

        // 📌 Mettre à jour les revenus des volontaires et des artistes
        await updatePerson('Volunteers', volunteer_id, { price: parseFloat(price) });
        await updatePerson('Artists', artist_id, { price: parseFloat(price) });

        res.status(201).json({ id: saleData.name, ...newSale });
      } catch (error: unknown) {
        console.error("🔥 Erreur lors de l'ajout d'une vente:", error);
        res.status(500).json({ error: 'Failed to create sale' });
      }
      break;

    default:
      res.setHeader('Allow', ['GET', 'POST']);
      res.status(405).end(`Method ${method} Not Allowed`);
  }
}
