import { NextApiRequest, NextApiResponse } from "next";

const WOOCOMMERCE_URL = "https://artur.art/wp-json/wc/v3/products";
const CONSUMER_KEY = process.env.NEXT_PUBLIC_WC_CONSUMER_KEY;
const CONSUMER_SECRET = process.env.NEXT_PUBLIC_WC_CONSUMER_SECRET;
//const FIREBASE_URL = "https://teststage-26956-default-rtdb.firebaseio.com/Products.json";
const FIREBASE_URL = "https://transactions-man-default-rtdb.firebaseio.com/Products.json";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: `Méthode ${req.method} non autorisée` });
  }

  try {
    // 🔥 Récupérer TOUS les produits depuis WooCommerce (100 max par page)
    let allProducts = [];
    let page = 1;
    let hasMore = true;

    while (hasMore) {
      const response = await fetch(`${WOOCOMMERCE_URL}?consumer_key=${CONSUMER_KEY}&consumer_secret=${CONSUMER_SECRET}&per_page=100&page=${page}`);
      const products = await response.json();

      if (!Array.isArray(products)) {
        return res.status(500).json({ error: "Erreur lors de la récupération des produits WooCommerce" });
      }

      allProducts = [...allProducts, ...products];

      if (products.length < 100) {
        hasMore = false;
      } else {
        page++;
      }
    }

    console.log(`✅ ${allProducts.length} produits récupérés de WooCommerce`);

    // 🔥 Vérifier quels produits existent déjà dans Firebase
    const firebaseResponse = await fetch(FIREBASE_URL);
    const firebaseData = await firebaseResponse.json() || {};

    const firebaseUpdates = {};

    allProducts.forEach((product) => {
      firebaseUpdates[product.id] = {
        name: product.name || "",
        price: product.price || 0,
        stock: product.stock_quantity || 0,
        category: product.categories?.map(cat => cat.name).join(", ") || "",
        status: product.status || "",
        image: product.images?.[0]?.src || "",
      };
    });

    // 🔥 Mettre à jour Firebase avec les NOUVEAUX produits + mises à jour
    await fetch(FIREBASE_URL, {
      method: "PUT", // Utiliser PUT pour insérer ET mettre à jour
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...firebaseData, ...firebaseUpdates }),
    });

    return res.status(200).json({ message: "Produits synchronisés avec WooCommerce", firebaseUpdates });

  } catch (error) {
    console.error("🔥 Erreur WooCommerce → Firebase:", error);
    return res.status(500).json({ error: "Erreur serveur lors de la synchronisation des produits" });
  }
}
