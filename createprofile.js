import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { 
  getAuth, 
  onAuthStateChanged 
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { 
  getFirestore, 
  doc, 
  setDoc, 
  getDoc 
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

const firebaseConfig = {
  // fields are left blank intentionally for security reasons.
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const createProfileBtn = document.getElementById("createProfileBtn");

let currentUser = null;

onAuthStateChanged(auth, (user) => {
  if (!user) {
    window.location.href = "login.html";
    return;
  }
  currentUser = user;
});

createProfileBtn.addEventListener("click", async () => {

  if (!currentUser) {
    alert("You must be logged in");
    return;
  }

  const name = document.getElementById("userName").value.trim();
  const instagram = document.getElementById("instagramLinkInput").value.trim();
  const bio = document.getElementById("bioInput").value.trim();
  const q1 = document.getElementById("q1Answer").value.trim();
  const q1Hint = document.getElementById("q1Hint").value.trim();
  const q2 = document.getElementById("q2Answer").value.trim();
  const q3 = document.getElementById("q3Answer").value.trim();
  const dobDay = document.getElementById("dobDay").value.trim();
  const dobMonth = document.getElementById("dobMonth").value.trim();
  const number = document.getElementById("userzanginumber").value.trim();

  if (!name || !instagram || !bio || !q1 || !q2 || !q3 || !dobDay || !dobMonth || !q1Hint || !number) {
    alert("Please fill all profile details");
    return;
  }

  try {
    const userRef = doc(db, "users", currentUser.uid);

    const snap = await getDoc(userRef);
    if (snap.exists()) {
      alert("Profile already exists");
      return;
    }

    await setDoc(userRef, {
      name,
      number,
      instagram,
      bio,
      quiz: {
        q1,
        q1Hint,
        favouriteNumber: q2,
        age: q3,
        dob: {
          day: dobDay,
          month: dobMonth
        }
      },
      createdAt: new Date()
    });

    window.location.href = "quiz.html";

  } catch (err) {
    console.error(err);
    alert("Failed to save profile");
  }
});
