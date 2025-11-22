import React, { useEffect, useState } from "react";
import axios from "axios";
import { Dialog } from "@headlessui/react";

interface Product {
  id: string;
  name: string;
  price: number;
  stock: number;
  category: string;
  status: string;
  image: string;
}

interface Sale {
  id: string;
  article: string;
}

const LOCAL_STORAGE_KEY = "cachedProducts";

const ProductsPage: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortOption, setSortOption] = useState<"price" | "stock">("price");
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  useEffect(() => {
    const loadProducts = async () => {
      setLoading(true);

      // Vérifier si les produits sont en cache (moins de 1 heure)
      const cachedData = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (cachedData) {
        const parsedData = JSON.parse(cachedData);
        const now = new Date().getTime();
        if (now - parsedData.timestamp < 60 * 60 * 1000) {
          console.log("✅ Chargement des produits depuis LocalStorage");
          setProducts(parsedData.products);
          setLoading(false);
          return;
        }
      }

      try {
        console.log("⏳ Récupération des produits depuis WooCommerce...");
        const response = await axios.get("/api/products/sync");
        if (response.data.firebaseUpdates) {
          const productList = Object.keys(response.data.firebaseUpdates).map((key) => ({
            id: key,
            name: response.data.firebaseUpdates[key].name,
            price: parseFloat(response.data.firebaseUpdates[key].price) || 0,
            stock: response.data.firebaseUpdates[key].stock || 0,
            category: response.data.firebaseUpdates[key].category || "Inconnu",
            status: response.data.firebaseUpdates[key].status || "draft",
            image: response.data.firebaseUpdates[key].image || "https://via.placeholder.com/100",
          }));

          setProducts(productList);
          localStorage.setItem(
            LOCAL_STORAGE_KEY,
            JSON.stringify({ timestamp: new Date().getTime(), products: productList })
          );
        }
      } catch (error) {
        console.error("❌ Erreur lors de la récupération des produits :", error);
      } finally {
        setLoading(false);
      }
    };

    const loadSales = async () => {
      try {
        console.log("⏳ Récupération des ventes...");
        const response = await axios.get("/api/sales");
        setSales(response.data);
      } catch (error) {
        console.error("❌ Erreur lors de la récupération des ventes :", error);
      }
    };

    loadProducts();
    loadSales();
  }, []);

  // 🔍 Vérifier si un produit a été vendu
  const isSold = (productName: string) => {
    return sales.some((sale) => sale.article === productName);
  };

  // 🔥 Mise à jour du stock WooCommerce après une vente
  const updateWooCommerceStock = async (productId: string) => {
    try {
      const CONSUMER_KEY = process.env.NEXT_PUBLIC_WC_CONSUMER_KEY;
      const CONSUMER_SECRET = process.env.NEXT_PUBLIC_WC_CONSUMER_SECRET;

      await axios.put(
        `https://artur.art/wp-json/wc/v3/products/${productId}?consumer_key=${CONSUMER_KEY}&consumer_secret=${CONSUMER_SECRET}`,
        {
          stock_quantity: 0,
          stock_status: "outofstock",
          manage_stock: true,
        }
      );

      console.log(`✅ WooCommerce: Produit ${productId} mis à jour`);

      // 🔄 Mettre à jour localement l'état du produit
      setProducts((prevProducts) =>
        prevProducts.map((product) =>
          product.id === productId ? { ...product, stock: 0 } : product
        )
      );
    } catch (error) {
      console.error("❌ Erreur lors de la mise à jour WooCommerce:", error);
    }
  };
  // 🔥 Mettre à jour tous les produits vendus dans WooCommerce
  const syncAllSalesWithWooCommerce = async () => {
    try {
      console.log("⏳ Synchronisation des ventes avec WooCommerce...");
  
      // Vérifier si la liste des produits est chargée
      if (!products || products.length === 0) {
        console.warn("⚠️ Aucun produit disponible pour la synchronisation.");
        return;
      }
  
      // Trouver les produits vendus
      const soldProducts = products.filter((product) => isSold(product.name));
  
      if (soldProducts.length === 0) {
        console.log("✅ Aucun produit vendu à synchroniser.");
        return;
      }
  
      console.log(`🔄 ${soldProducts.length} produits vendus à synchroniser...`);
  
      // Exécuter toutes les mises à jour en parallèle pour éviter les blocages
      const updatePromises = soldProducts.map(async (product) => {
        try {
          console.log(`🛒 Mise à jour de "${product.name}" (ID: ${product.id})...`);
          await updateWooCommerceStock(product.id);
          console.log(`✅ Produit "${product.name}" synchronisé.`);
        } catch (error) {
          console.error(`❌ Erreur sur "${product.name}" :`, error.response?.data || error.message);
        }
      });
  
      // Attendre que toutes les mises à jour soient terminées
      await Promise.all(updatePromises);
  
      console.log("🎉 Toutes les ventes ont été synchronisées avec WooCommerce !");
    } catch (error) {
      console.error("🚨 Erreur générale lors de la synchronisation :", error);
    }
  };
  
  // 🔍 Appliquer la recherche
  const filteredProducts = products.filter((product) =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase())
  );
  const soldProducts = products.filter((product) => {
    const sold = isSold(product.name);
    console.log(`🔍 Vérification de "${product.name}" : ${sold ? "✅ Vendu" : "❌ Pas vendu"}`);
    return sold;
  });
  
  return (
    <div className="container mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">Liste des Produits</h1>

      {loading ? (
        <p className="text-gray-600">Chargement des produits...</p>
      ) : (
        <>
          {/* 🔍 Barre de recherche */}
          <input
            type="text"
            placeholder="Rechercher un produit..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="border p-2 w-full mb-4"
          />

          {/* ⏬ Options de tri */}
          <div className="mb-4">
            <label className="mr-2">Trier par :</label>
            <select
              onChange={(e) => setSortOption(e.target.value as "price" | "stock")}
              className="border p-2"
            >
              <option value="price">Prix (décroissant)</option>
              <option value="stock">Stock (décroissant)</option>
            </select>
          </div>

          {/* 📋 Tableau des Produits */}
          <div className="overflow-x-auto">
            <table className="min-w-full bg-white border border-gray-200">
              <thead className="bg-gray-100">
                <tr>
                  <th className="px-4 py-2 border">Image</th>
                  <th className="px-4 py-2 border">Nom</th>
                  <th className="px-4 py-2 border">Prix</th>
                  <th className="px-4 py-2 border">Stock</th>
                  <th className="px-4 py-2 border">Catégorie</th>
                  <th className="px-4 py-2 border">Statut</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.length > 0 ? (
                  filteredProducts.map((product) => (
                    <tr key={product.id} className="border-b hover:bg-gray-50">
                      <td className="px-4 py-2 border">
                        <img
                          src={product.image}
                          alt={product.name}
                          className="w-16 h-16 object-cover rounded cursor-pointer"
                          onClick={() => setSelectedImage(product.image)}
                        />
                      </td>
                      <td className="px-4 py-2 border">{product.name}</td>
                      <td className="px-4 py-2 border">{product.price} €</td>
                      <td className="px-4 py-2 border">
                        {isSold(product.name) ? (
                          <>
                            <span className="text-red-600 font-bold">Out of Stock</span>
                          {/* 🔄 Bouton pour synchroniser toutes les ventes */}
                          <button
  onClick={syncAllSalesWithWooCommerce}
  className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-700"
>
  Synchroniser les ventes
</button>


                          </>
                        ) : (
                          <span className="text-green-600 font-bold">In Stock</span>
                        )}
                      </td>
                      <td className="px-4 py-2 border">{product.category}</td>
                      <td className="px-4 py-2 border">{product.status === "publish" ? "Publié" : "Brouillon"}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="text-center py-4 text-gray-500">
                      Aucun produit trouvé
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* 🖼 Popup d'image agrandie */}
      <Dialog open={!!selectedImage} onClose={() => setSelectedImage(null)} className="fixed inset-0 z-10 flex items-center justify-center">
        <div className="bg-black bg-opacity-80 fixed inset-0" onClick={() => setSelectedImage(null)}></div>
        <Dialog.Panel className="relative bg-white p-4 rounded-lg shadow-lg">
          <img src={selectedImage || ""} alt="Agrandie" className="max-w-full max-h-[80vh] mx-auto rounded-lg" />
        </Dialog.Panel>
      </Dialog>
    </div>
  );
};

export default ProductsPage;
