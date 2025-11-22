import { NextApiRequest, NextApiResponse } from 'next';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { method } = req;

  switch (method) {
    case 'GET':
      // 📌 Récupérer tous les artistes depuis Firebase Emulator en local
      try {
        // ❌ Ancienne URL Firebase hébergée
         const response = await fetch('https://transactions-man-default-rtdb.firebaseio.com/Artists.json');

        // ✅ Nouvelle URL vers Firebase Emulator local
        //const response = await fetch('http://127.0.0.1:9000/Artists.json?ns=teststage-26956');
        const data = await response.json();

        const artists = Object.entries(data || {}).map(([key, value]: [string, any]) => ({
          id: key,
          ...value
        }));
        res.status(200).json(artists);
      } catch (error) {
        console.error("🔥 Erreur lors de la récupération des artistes:", error);
        res.status(500).json({ error: 'Failed to fetch artists' });
      }
      break;

    case 'POST':
      // 📌 Ajouter un artiste dans Firebase Emulator en local
      try {
        const newArtist = req.body;

        // ❌ Ancienne URL Firebase hébergée
         const response = await fetch('https://transactions-man-default-rtdb.firebaseio.com/Artists.json', {

        // ✅ Nouvelle URL vers Firebase Emulator local
        //--------------A SUPPRIMER -----------
        //const response = await fetch('http://127.0.0.1:9000/Artists.json?ns=teststage-26956', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(newArtist),
        });

        const data = await response.json();
        res.status(201).json({ id: data.name, ...newArtist });
      } catch (error) {
        console.error("🔥 Erreur lors de l'ajout d'un artiste:", error);
        res.status(500).json({ error: 'Failed to create artist' });
      }
      break;

    default:
      res.setHeader('Allow', ['GET', 'POST']);
      res.status(405).end(`Method ${method} Not Allowed`);
  }
}
