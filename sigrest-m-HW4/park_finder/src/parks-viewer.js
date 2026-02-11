import { getDatabase, ref, onValue, update, increment } from "https://www.gstatic.com/firebasejs/10.10.0/firebase-database.js";
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.10.0/firebase-app.js';

const firebaseConfig = {
  apiKey: "AIzaSyBIOh-zyg5DFn8U6ZVeCi-pvM_I1oRiHnM",
  authDomain: "nys-parks-2e52c.firebaseapp.com",
  projectId: "nys-parks-2e52c",
  storageBucket: "nys-parks-2e52c.firebasestorage.app",
  messagingSenderId: "1095542751088",
  appId: "1:1095542751088:web:9d6866224d1749c38e99b5"
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

const loadFavorites = () => {
  const tableBody = document.querySelector("#favoritesTableBody");
  const parksRef = ref(db, 'parks');

  onValue(parksRef, (snapshot) => {
    tableBody.innerHTML = "";
    snapshot.forEach(childSnapshot => {
      const park = childSnapshot.val();
      const parkId = childSnapshot.key;
      const row = document.createElement("tr");

      row.innerHTML = `
        <td>${parkId}</td>
        <td>${park.title || "Unknown"}</td>
        <td>${park.likes || 0}</td>
      `;
      tableBody.appendChild(row);
    });
  });
};

const updateLikes = (parkId, parkName, incrementValue) => {
  const parkRef = ref(db, 'parks/' + parkId);
  update(parkRef, {
    title: parkName,
    likes: increment(incrementValue)
  });
};

loadFavorites();

export { db, updateLikes };