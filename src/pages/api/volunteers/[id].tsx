import { NextApiRequest, NextApiResponse } from 'next';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { method } = req;
  const { id } = req.query; // ✅ Récupération de l'ID du bénévole

  switch (method) {
    case 'GET':
      // 📌 Récupérer un seul bénévole
      try {
        // ❌ Ancienne URL Firebase hébergée
        // const response = await fetch(`https://transactions-man-default-rtdb.firebaseio.com/Volunteers/${id}.json`);

        // ✅ Nouvelle URL vers Firebase Emulator local
        const response = await fetch(`http://127.0.0.1:9000/Volunteers/${id}.json?ns=teststage-26956`);

        const data = await response.json();
        if (!data) {
          return res.status(404).json({ error: "Volunteer not found" });
        }

        res.status(200).json({ id, ...data });
      } catch (error) {
        console.error("🔥 Erreur lors de la récupération du bénévole:", error);
        res.status(500).json({ error: 'Failed to fetch volunteer' });
      }
      break;

    case 'PATCH':
      // 📌 Mettre à jour un bénévole
      try {
        const updatedVolunteer = req.body;

        // ❌ Ancienne URL Firebase hébergée
         const response = await fetch(`https://transactions-man-default-rtdb.firebaseio.com/Volunteers/${id}.json`, {

        // ✅ Nouvelle URL vers Firebase Emulator local
        //const response = await fetch(`http://127.0.0.1:9000/Volunteers/${id}.json?ns=teststage-26956`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(updatedVolunteer),
        });

        const data = await response.json();
        res.status(200).json({ id, ...data });
      } catch (error) {
        console.error("🔥 Erreur lors de la mise à jour du bénévole:", error);
        res.status(500).json({ error: 'Failed to update volunteer' });
      }
      break;

    case 'DELETE':
      // 📌 Supprimer un bénévole
      try {
        // ❌ Ancienne URL Firebase hébergée
         await fetch(`https://transactions-man-default-rtdb.firebaseio.com/Volunteers/${id}.json`, {

        // ✅ Nouvelle URL vers Firebase Emulator local
        //await fetch(`http://127.0.0.1:9000/Volunteers/${id}.json?ns=teststage-26956`, {
          method: 'DELETE',
        });

        res.status(204).end();
      } catch (error) {
        console.error("🔥 Erreur lors de la suppression du bénévole:", error);
        res.status(500).json({ error: 'Failed to delete volunteer' });
      }
      break;

    default:
      res.setHeader('Allow', ['GET', 'PATCH', 'DELETE']);
      res.status(405).end(`Method ${method} Not Allowed`);
  }
}
