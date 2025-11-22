// pages/api/products/webhook.ts
import { NextApiRequest, NextApiResponse } from "next";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { method } = req;
  if (method !== "POST") {
    return res.status(405).json({ error: `Méthode ${method} non autorisée` });
  }

  const { id, name, stock_quantity, price, categories, status, images } = req.body;
  if (!id) {
    return res.status(400).json({ error: "ID produit requis" });
  }

  try {
    // 🔥 Mise à jour du produit existant dans Firebase
    await fetch(`https://transactions-man-default-rtdb.firebaseio.com/Products/${id}.json`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: name || "",
        price: price || 0,
        stock: stock_quantity || 0,
        category: categories?.map(cat => cat.name).join(", ") || "",
        status: status || "",
        image: images?.[0]?.src || ""
      }),
    });

    return res.status(200).json({ message: "Produit synchronisé avec Firebase" });
  } catch (error) {
    console.error("🔥 Erreur lors de la mise à jour de Firebase:", error);
    return res.status(500).json({ error: "Erreur serveur lors de la mise à jour du produit" });
  }
}
