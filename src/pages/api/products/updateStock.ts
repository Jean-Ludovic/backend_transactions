import { NextApiRequest, NextApiResponse } from 'next';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'PATCH') {
    return res.status(405).json({ message: 'Méthode non autorisée' });
  }

  try {
    const { productId } = req.body;

    if (!productId) {
      return res.status(400).json({ message: 'ID du produit requis' });
    }

    const wooCommerceApiUrl = `https://artur.art/wp-json/wc/v3/products/${productId}`;
    const CONSUMER_KEY = process.env.NEXT_PUBLIC_WC_CONSUMER_KEY;
    const CONSUMER_SECRET = process.env.NEXT_PUBLIC_WC_CONSUMER_SECRET;

    const response = await fetch(`${wooCommerceApiUrl}?consumer_key=${consumerKey}&consumer_secret=${consumerSecret}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ stock_quantity: 0 }) // Mettre à jour le stock
    });

    if (!response.ok) {
      throw new Error('Erreur lors de la mise à jour du produit dans WooCommerce');
    }

    res.status(200).json({ message: 'Stock mis à jour avec succès', productId });
  } catch (error) {
    console.error('Erreur API WooCommerce:', error);
    res.status(500).json({ message: 'Erreur interne du serveur' });
  }
}
