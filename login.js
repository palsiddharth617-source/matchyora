import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import {
  getAuth,
  signInWithEmailAndPassword
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import {
  getFirestore,
  doc,
  getDoc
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

const loginForm = document.getElementById("loginForm");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");

loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const email = emailInput.value.trim();
  const password = passwordInput.value.trim();

  try {
    const userCredential = await signInWithEmailAndPassword(
      auth,
      email,
      password
    );

    const user = userCredential.user;
    console.log("Logged in:", user.uid);

    const userDocRef = doc(db, "users", user.uid);
    const userDocSnap = await getDoc(userDocRef);

    setTimeout(() => {
      if (userDocSnap.exists()) {
        window.location.href = "quiz.html";
      } else {
        window.location.href = "createprofile.html";
      }
    }, 800);

  } catch (error) {
    console.error(error.message);
    alert("Invalid email or password");
  }
});

