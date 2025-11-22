import { NextApiRequest, NextApiResponse } from 'next';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { method } = req;
  const { id } = req.query; // ✅ Récupération de l'ID de l'artiste

  switch (method) {
    case 'GET':
      // 📌 Récupérer un seul artiste
      try {
        // ❌ Ancienne URL Firebase hébergée
         const response = await fetch(`https://transactions-man-default-rtdb.firebaseio.com/Artists/${id}.json`);

        // ✅ Nouvelle URL vers Firebase Emulator local
        //const response = await fetch(`http://127.0.0.1:9000/Artists/${id}.json?ns=teststage-26956`);

        const data = await response.json();
        if (!data) {
          return res.status(404).json({ error: "Artist not found" });
        }

        res.status(200).json({ id, ...data });
      } catch (error) {
        console.error("🔥 Erreur lors de la récupération de l'artiste:", error);
        res.status(500).json({ error: 'Failed to fetch artist' });
      }
      break;

    case 'PATCH':
      // 📌 Mettre à jour un artiste
      try {
        const updatedArtist = req.body;

        // ❌ Ancienne URL Firebase hébergée
        // const response = await fetch(`https://transactions-man-default-rtdb.firebaseio.com/Artists/${id}.json`, {

        // ✅ Nouvelle URL vers Firebase Emulator local
        const response = await fetch(`http://127.0.0.1:9000/Artists/${id}.json?ns=teststage-26956`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(updatedArtist),
        });

        const data = await response.json();
        res.status(200).json({ id, ...data });
      } catch (error) {
        console.error("🔥 Erreur lors de la mise à jour de l'artiste:", error);
        res.status(500).json({ error: 'Failed to update artist' });
      }
      break;

    case 'DELETE':
      // 📌 Supprimer un artiste
      try {
        // ❌ Ancienne URL Firebase hébergée
        // await fetch(`https://transactions-man-default-rtdb.firebaseio.com/Artists/${id}.json`, {

        // ✅ Nouvelle URL vers Firebase Emulator local
        await fetch(`http://127.0.0.1:9000/Artists/${id}.json?ns=teststage-26956`, {
          method: 'DELETE',
        });

        res.status(204).end();
      } catch (error) {
        console.error("🔥 Erreur lors de la suppression de l'artiste:", error);
        res.status(500).json({ error: 'Failed to delete artist' });
      }
      break;

    default:
      res.setHeader('Allow', ['GET', 'PATCH', 'DELETE']);
      res.status(405).end(`Method ${method} Not Allowed`);
  }
}
