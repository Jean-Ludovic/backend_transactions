//import { initializeApp } from 'firebase/app';
//import { getFirestore } from 'firebase/firestore';


//const firebaseConfig = {
//    apiKey: process.env.apiKey,
  //  authDomain: process.env.authDomain,
   // projectId: process.env.projectId,
    //storageBucket: process.env.storageBucket,
    //messagingSenderId: process.env.messagingSenderId,
    //appId: process.env.appId
//};

//const app = initializeApp(firebaseConfig);
//const db = getFirestore(app);

//export { db };
// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getDatabase, connectDatabaseEmulator } from "firebase/database";
import { getAnalytics } from "firebase/analytics";

// 📌 Configuration Firebase (ONLINE et EMULATEUR LOCAL)
const firebaseConfig = {
  apiKey: "AIzaSyDcsvpLwMKzxP-6Wad5ykX9AwtBzc7OVnw",
  authDomain: "teststage-26956.firebaseapp.com",
  databaseURL: "https://teststage-26956-default-rtdb.firebaseio.com",
  projectId: "teststage-26956",
  storageBucket: "teststage-26956.firebasestorage.app",
  messagingSenderId: "210784692533",
  appId: "1:210784692533:web:6ca767aa6dc4d4e13a447c",
  measurementId: "G-QN0QZJS7EH"
};

// 🔥 Initialisation de Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);

// 🔥 Initialisation de Realtime Database
const database = getDatabase(app);

// ✅ Activer l'émulateur si on est en LOCAL
if (window.location.hostname === "localhost") {
  console.log("⚡ Connexion à l'émulateur Firebase Realtime Database...");
  connectDatabaseEmulator(database, "localhost", 9000);
}

export { app, analytics, database };
