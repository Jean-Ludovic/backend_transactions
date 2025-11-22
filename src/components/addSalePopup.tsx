import React, { useEffect, useState } from "react";
import { Dialog } from "@headlessui/react";
import { useForm } from "react-hook-form";
import axios from "axios";

interface SaleFormValues {
  article: string;
  comment: string;
  payment_method: string;
  pick_up: boolean;
  price: string;
  volunteer_id: string;
  artist_id: string;
  completed_payment: boolean;
  item: string;
  amount: string;
}

interface Product {
  id: string;
  name: string;
  price: string;
}

interface Artist {
  id: string;
  name: string;
}

interface Volunteer {
  id: string;
  name: string;
}

interface AddSalePopupProps {
  isOpen: boolean;
  onClose: () => void;
  onAddSale: (sale: SaleFormValues) => void;
  onProductSold: (productId: string) => void; // ✅ Nouvelle prop pour notifier ProductsPage
}

const LOCAL_STORAGE_KEY = "cachedProducts"; // Clé de stockage local

const AddSalePopup: React.FC<AddSalePopupProps> = ({ isOpen, onClose, onAddSale, onProductSold }) => {
  const { register, handleSubmit, setValue, watch, reset, formState: { errors } } = useForm<SaleFormValues>();
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [artists, setArtists] = useState<Artist[]>([]);
  const [volunteers, setVolunteers] = useState<Volunteer[]>([]);

  useEffect(() => {
    const loadProducts = async () => {
      // 📌 Vérifie si les produits sont en cache (moins de 1 heure)
      const cachedData = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (cachedData) {
        const parsedData = JSON.parse(cachedData);
        const now = new Date().getTime();
        if (now - parsedData.timestamp < 60 * 60 * 1000) { // Cache valide 1 heure
          console.log("✅ Chargement des produits depuis LocalStorage");
          setProducts(parsedData.products);
          setFilteredProducts(parsedData.products);
          return;
        }
      }

      // 📌 Si pas de cache récent, récupérer les produits de WooCommerce
      try {
        console.log("⏳ Récupération des produits depuis WooCommerce...");
        const response = await axios.get("/api/products/sync");
        if (response.data.firebaseUpdates) {
          const productList = Object.keys(response.data.firebaseUpdates).map((key) => ({
            id: key,
            name: response.data.firebaseUpdates[key].name || "Sans nom",
            price: response.data.firebaseUpdates[key].price || "0",
          }));

          setProducts(productList);
          setFilteredProducts(productList);
          localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify({ timestamp: new Date().getTime(), products: productList }));
        }
      } catch (error) {
        console.error("Erreur lors de la récupération des produits:", error);
      }
    };

    loadProducts();
  }, []);

  useEffect(() => {
    const fetchArtistsAndVolunteers = async () => {
      try {
        const [artistsRes, volunteersRes] = await Promise.all([
          axios.get("/api/artists"),
          axios.get("/api/volunteers"),
        ]);

        setArtists(artistsRes.data);
        setVolunteers(volunteersRes.data);
      } catch (error) {
        console.error("Erreur lors de la récupération des artistes et bénévoles:", error);
      }
    };

    fetchArtistsAndVolunteers();
  }, []);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchTerm(value);
    setValue("article", value);
  
    if (value.trim() === "") {
      setFilteredProducts(products);
    } else {
      setFilteredProducts(
        products.filter((product) =>
          product.name.toLowerCase().includes(value.toLowerCase())
        )
      );
    }
  };
  
  const handleProductSelect = (product: Product) => {
    setValue("article", product.name);
    setValue("price", product.price);
    setSearchTerm(product.name);
    setFilteredProducts([]);
  };

  const onSubmit = async (data: SaleFormValues) => {
    try {
      await onAddSale(data);

      if (data.article) {
        const product = products.find((p) => p.name === data.article);
        if (product) {
          await updateStockAfterSale(product.id);
          onProductSold(product.id); // ✅ Notifier la page produit
        }
      }

      reset();
      onClose();
    } catch (error) {
      console.error("Erreur lors de l'ajout de la vente:", error);
    }
  };

  const updateStockAfterSale = async (productId: string) => {
    try {
      await axios.patch(`https://teststage-26956-default-rtdb.firebaseio.com/Products/${productId}.json`, {
        stock: 1, // ✅ Marque comme "Sold"
      });

      console.log(`✅ Produit ${productId} vendu → Stock mis à jour.`);
    } catch (error) {
      console.error("❌ Erreur lors de la mise à jour du stock:", error);
    }
  };

  return (
    <Dialog open={isOpen} onClose={onClose} className="fixed inset-0 z-10 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen">
        <Dialog.Panel className="w-full max-w-md p-6 bg-gray-100 rounded-lg shadow">
          <Dialog.Title className="text-lg font-bold text-black">Ajouter une vente</Dialog.Title>
          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="mt-4">
              {/* Sélection du produit */}
              <label className="block relative">
                <span className="text-gray-700">Article:</span>
                <input
                  type="text"
                  {...register("article", { required: "Un produit est requis" })}
                  className="mt-1 block w-full rounded-md text-black border-gray-300 shadow-sm"
                  value={searchTerm}
                  onChange={handleSearchChange}
                />
                {filteredProducts.length > 0 && (
                  <div className="absolute z-10 w-full bg-white border rounded shadow mt-2 max-h-60 overflow-y-auto">
                    {filteredProducts.map((product) => (
                      <div
                        key={product.id}
                        className="p-2 hover:bg-gray-100 cursor-pointer flex justify-between"
                        onClick={() => handleProductSelect(product)}
                      >
                        <span>{product.name}</span>
                        <span className="text-sm font-bold">{product.price} €</span>
                      </div>
                    ))}
                  </div>
                )}
              </label>

              {/* Champ Prix */}
              <label className="block mt-2">
                <span className="text-gray-700">Prix:</span>
                <input
                  type="text"
                  {...register("price", { required: "Le prix est requis" })}
                  className="mt-1 block w-full rounded-md text-black border-gray-300 shadow-sm"
                  readOnly
                />
              </label>

              {/* Champ Commentaire */}
              <label className="block mt-2">
                <span className="text-gray-700">Commentaire:</span>
                <textarea
                  {...register("comment")}
                  className="mt-1 block w-full rounded-md text-black border-gray-300 shadow-sm"
                />
              </label>

              {/* Champ Méthode de Paiement */}
              <label className="block mt-2">
                <span className="text-gray-700">Méthode de Paiement:</span>
                <select
                  {...register("payment_method", { required: "La méthode de paiement est requise" })}
                  className="mt-1 block w-full rounded-md text-black border-gray-300 shadow-sm"
                >
                  <option value="">Sélectionnez une méthode</option>
                  <option value="cash">Espèces</option>
                  <option value="card">Carte</option>
                  <option value="transfer">Virement</option>
                </select>
              </label>

              {/* Champ Retrait */}
              <label className="block mt-2">
                <span className="text-gray-700">Retrait:</span>
                <input
                  type="checkbox"
                  {...register("pick_up")}
                  className="mt-1 block"
                />
              </label>

              {/* Champ Artiste */}
              <label className="block mt-2">
                <span className="text-gray-700">Artiste:</span>
                <select
                  {...register("artist_id", { required: "L'artiste est requis" })}
                  className="mt-1 block w-full rounded-md text-black border-gray-300 shadow-sm"
                >
                  <option value="">Sélectionnez un artiste</option>
                  {artists.map((artist) => (
                    <option key={artist.id} value={artist.id}>
                      {artist.name}
                    </option>
                  ))}
                </select>
              </label>

              {/* Champ Bénévole */}
              <label className="block mt-2">
                <span className="text-gray-700">Bénévole:</span>
                <select
                  {...register("volunteer_id", { required: "Le bénévole est requis" })}
                  className="mt-1 block w-full rounded-md text-black border-gray-300 shadow-sm"
                >
                  <option value="">Sélectionnez un bénévole</option>
                  {volunteers.map((volunteer) => (
                    <option key={volunteer.id} value={volunteer.id}>
                      {volunteer.name}
                    </option>
                  ))}
                </select>
              </label>

              {/* Champ Paiement Complété */}
              <label className="block mt-2">
                <span className="text-gray-700">Paiement Complété:</span>
                <input
                  type="checkbox"
                  {...register("completed_payment")}
                  className="mt-1 block"
                />
              </label>
            </div>

            <div className="mt-6 flex justify-end">
              <button type="button" onClick={onClose} className="mr-2 px-4 py-2 text-gray-700 border rounded">
                Annuler
              </button>
              <button type="submit" className="px-4 py-2 text-white bg-blue-600 rounded hover:bg-blue-700">
                Ajouter
              </button>
            </div>
          </form>
        </Dialog.Panel>
      </div>
    </Dialog>
  );
};

export default AddSalePopup;