import { NextApiRequest, NextApiResponse } from 'next';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { method } = req;

  switch (method) {
    case 'GET':
      // 📌 Récupérer tous les bénévoles
      try {
        // ❌ Ancienne URL Firebase hébergée
         const response = await fetch('https://transactions-man-default-rtdb.firebaseio.com/Volunteers.json');

        // ✅ Nouvelle URL vers Firebase Emulator local
        //const response = await fetch('http://127.0.0.1:9000/Volunteers.json?ns=teststage-26956');

        const data = await response.json();
        if (!data) {
          return res.status(200).json([]); // Retourne une liste vide si aucun bénévole
        }

        const volunteers = Object.entries(data).map(([key, value]: [string, any]) => ({
          id: key,
          ...value,
        }));

        res.status(200).json(volunteers);
      } catch (error) {
        console.error("🔥 Erreur lors de la récupération des bénévoles:", error);
        res.status(500).json({ error: 'Failed to fetch volunteers' });
      }
      break;

    case 'POST':
      // 📌 Ajouter un bénévole
      try {
        const newVolunteer = req.body;

        // ❌ Ancienne URL Firebase hébergée
         const response = await fetch('https://transactions-man-default-rtdb.firebaseio.com/Volunteers.json', {

        // ✅ Nouvelle URL vers Firebase Emulator local
        //const response = await fetch('http://127.0.0.1:9000/Volunteers.json?ns=teststage-26956', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(newVolunteer),
        });

        const data = await response.json();
        res.status(201).json({ id: data.name, ...newVolunteer });
      } catch (error) {
        console.error("🔥 Erreur lors de l'ajout d'un bénévole:", error);
        res.status(500).json({ error: 'Failed to create volunteer' });
      }
      break;

    default:
      res.setHeader('Allow', ['GET', 'POST']);
      res.status(405).end(`Method ${method} Not Allowed`);
  }
}
