import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import {
  getAuth,
  onAuthStateChanged,
  signOut,
  deleteUser
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import {
  getFirestore,
  doc,
  getDoc,
  updateDoc,
  deleteDoc
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyC2HBvM0Te0hQsHY23Pl-BuIwTnV_xP0ws",
  authDomain: "matchyora.firebaseapp.com",
  projectId: "matchyora",
  storageBucket: "matchyora.firebasestorage.app",
  messagingSenderId: "461050543675",
  appId: "1:461050543675:web:293bfaf797d2fc9e8aa61e"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const changeProfileBtn = document.getElementById("changeProfileBtn");
const logoutBtn = document.getElementById("logoutBtn");
const deleteAccountBtn = document.getElementById("deleteaccountBtn");

onAuthStateChanged(auth, async (user) => {
  if (!user) {
    window.location.replace("login.html");
    return;
  }

  try {
    const userRef = doc(db, "users", user.uid);
    const snap = await getDoc(userRef);

    if (!snap.exists()) {
      window.location.replace("createprofile.html");
      return;
    }

    const data = snap.data();

    document.getElementById("userName").value = data.name || "";
    document.getElementById("instagramLinkInput").value = data.instagram || "";
    document.getElementById("bioInput").value = data.bio || "";

    document.getElementById("q1Answer").value = data.quiz?.q1 || "";
    document.getElementById("q1Hint").value = data.quiz?.q1Hint || "";
    document.getElementById("q2Answer").value = data.quiz?.favouriteNumber || "";
    document.getElementById("q3Answer").value = data.quiz?.age || "";
    document.getElementById("dobDay").value = data.quiz?.dob?.day || "";
    document.getElementById("dobMonth").value = data.quiz?.dob?.month || "";
    document.getElementById("userzanginumber").value = data.number || "";

  } catch (err) {
    console.error("Failed to load profile", err);
    alert("Error loading profile");
  }
});

changeProfileBtn.addEventListener("click", async () => {
  const user = auth.currentUser;
  if (!user) return;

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

  if (!name || !instagram || !bio || !q1 || !q1Hint || !q2 || !q3 || !dobDay || !dobMonth || !number) {
    alert("Please fill all fields");
    return;
  }

  try {
    await updateDoc(doc(db, "users", user.uid), {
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
      updatedAt: new Date()
    });

    alert("Profile updated successfully ✅");

  } catch (err) {
    console.error(err);
    alert("Failed to update profile");
  }
});

logoutBtn.addEventListener("click", async () => {
  await signOut(auth);
  window.location.replace("login.html");
});

deleteAccountBtn.addEventListener("click", async () => {
  const user = auth.currentUser;
  if (!user) return;

  const confirmDelete = confirm(
    "This will permanently delete your account and profile. Continue?"
  );

  if (!confirmDelete) return;

  try {
    await deleteDoc(doc(db, "users", user.uid));
    await deleteUser(user);

    alert("Account deleted successfully");
    window.location.replace("signup.html");

  } catch (err) {
    console.error(err);
    alert("Re-login required to delete account");
  }
});
