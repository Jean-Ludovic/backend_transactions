# 📌 Documentation : Intégration de WooCommerce avec React

## 📖 Introduction

Ce document décrit l'intégration entre une application **React (Next.js)** et **WooCommerce** pour gérer l'état des stocks des produits. L'objectif est de **mettre à jour un produit comme "Out of Stock"** lorsqu'il est vendu.

---

## 🚀 1. Configuration de WooCommerce API

### 🔹 1.1 Génération des Clés API

1. **Se connecter à WordPress**
2. Aller dans **WooCommerce > Paramètres > Avancé > REST API**
3. Cliquer sur **"Ajouter une clé"**
4. Donner un nom (ex: `React_Sync`), choisir **"Lecture/Écriture"** et **générer les clés**
5. Noter les clés `consumer_key` et `consumer_secret`

### 🔹 1.2 Configuration des Variables d'Environnement (Next.js)

Ajouter ces lignes dans le fichier `.env.local` :

```env
NEXT_PUBLIC_WC_CONSUMER_KEY=ck_xxxxxxxxxxxxxxxxxxxxxxx
NEXT_PUBLIC_WC_CONSUMER_SECRET=cs_xxxxxxxxxxxxxxxxxxxxxxx
```

---

## 2. Correction des Erreurs CORS

### 🔹 2.1 Modifier `functions.php` de WordPress

Ajoutez ce code pour autoriser l'accès API depuis n'importe quel domaine :

```php
function add_cors_http_header(){
    header("Access-Control-Allow-Origin: *");
    header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
    header("Access-Control-Allow-Headers: Authorization, Content-Type");
}
add_action('init', 'add_cors_http_header');
```

Si vous utilisez **Nginx**, ajoutez ceci dans `nginx.conf` :

```nginx
location /wp-json/ {
    add_header 'Access-Control-Allow-Origin' '*';
    add_header 'Access-Control-Allow-Methods' 'GET, POST, OPTIONS, PUT, DELETE';
    add_header 'Access-Control-Allow-Headers' 'Authorization, Content-Type';
}
```

---

## ⚡ 3. Mise à Jour de l'État du Stock (React + Axios)

### 🔹 3.1 Fonction de Mise à Jour WooCommerce

```tsx
const updateWooCommerceStock = async (productId: string) => {
  try {
    const CONSUMER_KEY = process.env.NEXT_PUBLIC_WC_CONSUMER_KEY ?? "";
    const CONSUMER_SECRET = process.env.NEXT_PUBLIC_WC_CONSUMER_SECRET ?? "";

    await axios.put(
      `https://artur.art/wp-json/wc/v3/products/${productId}`,
      { stock_status: "outofstock" },
      {
        auth: { username: CONSUMER_KEY, password: CONSUMER_SECRET },
        headers: { "Content-Type": "application/json" },
      }
    );

    console.log(`✅ Produit ${productId} marqué comme "Out of Stock"`);
  } catch (error) {
    console.error(
      "❌ Erreur mise à jour WooCommerce:",
      error.response?.data || error
    );
  }
};
```

---

## 🎬 4. Interface : Affichage & Animation de Synchronisation

### 🔹 4.1 Ajouter un Bouton de Synchronisation

```tsx
<button
  onClick={syncAllSalesWithWooCommerce}
  className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-700"
>
  Synchroniser les ventes
</button>
```

### 🔹 4.2 Ajouter des Logs Visibles dans l'Interface

```tsx
const [syncLogs, setSyncLogs] = useState<string[]>([]);
const addLog = (message: string) =>
  setSyncLogs((prevLogs) => [...prevLogs, message]);

return (
  <div>
    <h3 className="font-bold">Logs de Synchronisation</h3>
    <ul className="text-sm text-gray-600">
      {syncLogs.map((log, index) => (
        <li key={index}>{log}</li>
      ))}
    </ul>
  </div>
);
```

---

## 🚀 5. Déploiement & Debugging

### 🔹 5.2 Tester la Requête via Postman

Si React ne met pas à jour WooCommerce, tester avec **Postman** :

1. **Méthode** : `PUT`
2. **URL** : `https://artur.art/wp-json/wc/v3/products/12345`
3. **Authentification** : `Basic Auth` → Username = `consumer_key`, Password = `consumer_secret`
4. **Body (JSON)** :

```json
{
  "stock_status": "outofstock"
}
```

---

## ✅ 6. Résumé Final

- 📡 **Connexion API WooCommerce + React**
- 🔓 **Correction des erreurs CORS**
- 🔄 **Mise à jour dynamique du stock avec Axios**
- 🎭 **Animation de synchronisation en temps réel**
- 🚀 **Déploiement et vérification des logs en production**

🔥 **Ton intégration WooCommerce x React est prête !** 🔥

## CE Qu'il restge à faire :

# Autoriser la communication entre wordpress et ce site , pour que la requête passe

# Test et Deploiment de la version s
