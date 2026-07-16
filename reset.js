import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { 
  getAuth, 
  sendPasswordResetEmail 
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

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

const resetForm = document.getElementById("resetForm");
const emailInput = document.getElementById("email");

resetForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const email = emailInput.value.trim();

  sendPasswordResetEmail(auth, email)
    .then(() => {
      alert("Password reset link is sending it may take a while! Please  be patient and check your email also spam folder inside it.");

      window.location.href = "login.html";
    })
    .catch((error) => {
      console.error(error.code, error.message);

      if (error.code === "auth/user-not-found") {
        alert("No account found with this email.");
      } else {
        alert("Something went wrong. Try again later.");
      }
    });
});
