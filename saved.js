import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import {
  getFirestore,
  collection,
  getDocs,
  doc,
  getDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp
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

let audioCtx;

function initSound() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
}

document.body.addEventListener("click", initSound, { once: true });

function playTone(freq, duration = 150) {
  if (!audioCtx) return;

  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();

  osc.frequency.value = freq;
  osc.type = "sine";

  osc.connect(gain);
  gain.connect(audioCtx.destination);

  osc.start();

  gain.gain.setValueAtTime(0.3, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(
    0.001,
    audioCtx.currentTime + duration / 1000
  );

  osc.stop(audioCtx.currentTime + duration / 1000);
}

function playCorrect() {
  playTone(600, 120);
  setTimeout(() => playTone(900, 120), 120);
}

function playWrong() {
  playTone(200, 300);
}

function playUnlock() {
  playTone(500, 100);
  setTimeout(() => playTone(700, 100), 100);
  setTimeout(() => playTone(1000, 150), 200);
}

function playSwitch() {
  playTone(400, 100);
}

let saved = [];
let i = 0;
let correctCount = 0;
let current = null;

const nameEl = document.getElementById("quizUserName");
const bioEl = document.getElementById("aboutText");
const instaEl = document.getElementById("instagramId");
const saveBtn = document.getElementById("saveProfileBtn");
const sendBtn = document.getElementById("sendMessageBtn");
const hintEl = document.getElementById("ikykyHint");

const ageInput = document.getElementById("ageAnswer");
const favInput = document.getElementById("favNoAnswer");
const dobInput = document.getElementById("dobAnswer");
const ikykInput = document.getElementById("ikykyAnswer");

const ageBtn = document.getElementById("ageCheckBtn");
const favBtn = document.getElementById("favNoCheckBtn");
const dobBtn = document.getElementById("dobCheckBtn");
const ikykBtn = document.getElementById("ikykyCheckBtn");

function formatLastSeen(ts) {
  if (!ts) return "Last seen: --";

  const date = ts.toDate ? ts.toDate() : new Date(ts);
  const dd = String(date.getDate()).padStart(2, "0");
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const yy = String(date.getFullYear()).slice(-2);

  return `Last seen: ${dd}-${mm}-${yy}`;
}

onAuthStateChanged(auth, async user => {
  if (!user) return location.href = "login.html";

  await updateDoc(doc(db, "users", user.uid), {
    lastSeen: serverTimestamp()
  });

  const snap = await getDocs(collection(db, "users", user.uid, "savedProfiles"));

  if (snap.empty) {
    nameEl.innerText = "No saved profiles yet";
    document.body.style.filter = "blur(2px)";
    return;
  }

  saved = [];

  for (const d of snap.docs) {
    const p = await getDoc(doc(db, "users", d.id));
    if (p.exists()) {
      saved.push({ uid: d.id, ...p.data() });
    }
  }

  show(0);
});

function show(x) {
  if (!saved.length) return;

  playSwitch();

  i = (x + saved.length) % saved.length;
  current = saved[i];
  correctCount = 0;
  sendBtn.disabled = true;

  ageBtn.innerText = "Check Answer";
  favBtn.innerText = "Check Answer";
  dobBtn.innerText = "Check Answer";
  ikykBtn.innerText = "Check Answer";

  nameEl.innerHTML = `
    ${current.name || "Unknown"}
    <span style="float:right;font-size:12px;opacity:.7">
      ${formatLastSeen(current.lastSeen)}
    </span>
  `;

  bioEl.innerText = current.bio || "";

  instaEl.innerText = "@instagram";
  instaEl.onclick = () =>
    current.instagram?.startsWith("http")
      ? window.open(current.instagram, "_blank")
      : alert("Instagram not available");

  saveBtn.style.opacity = "1";

  setupIKYK();
}
let saveAudioCtx;

function initSaveSound() {
  if (!saveAudioCtx) {
    saveAudioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
}

function playSaveSound() {
  initSaveSound();

  const osc1 = saveAudioCtx.createOscillator();
  const gain = saveAudioCtx.createGain();

  osc1.type = "triangle";
  osc1.frequency.setValueAtTime(700, saveAudioCtx.currentTime);
  osc1.frequency.exponentialRampToValueAtTime(
    1200,
    saveAudioCtx.currentTime + 0.15
  );

  osc1.connect(gain);
  gain.connect(saveAudioCtx.destination);

  gain.gain.setValueAtTime(0.25, saveAudioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(
    0.001,
    saveAudioCtx.currentTime + 0.2
  );

  osc1.start();
  osc1.stop(saveAudioCtx.currentTime + 0.2);
}


saveBtn.onclick = async () => {
  const u = auth.currentUser;
  if (!u || !current) return;
  playSaveSound();


  await deleteDoc(doc(db, "users", u.uid, "savedProfiles", current.uid));

  saved.splice(i, 1);

  if (!saved.length) {
    nameEl.innerText = "No saved profiles left";
    bioEl.innerText = "";
    return;
  }

  show(i);
};

function check(isCorrect, btn) {
  if (isCorrect) {
    btn.innerText = "✅ Correct!";
    playCorrect();
    correctCount++;
  } else {
    btn.innerText = "❌ Wrong";
    playWrong();
  }

  if (correctCount === 4) {
    sendBtn.disabled = false;
    sendBtn.innerText = "🎉 Congratulations! Send Message Now";
    playUnlock();
    celebrate();
  }
}
function celebrate() {
  for (let i = 0; i < 50; i++) {
    const confetti = document.createElement("div");

    confetti.style.position = "fixed";
    confetti.style.width = "8px";
    confetti.style.height = "8px";
    confetti.style.borderRadius = "50%";
    confetti.style.background =
      ["#00ff88", "#ffeb3b", "#ff1744", "#2979ff", "#ff9100"][
        Math.floor(Math.random() * 5)
      ];
    confetti.style.left = Math.random() * 100 + "vw";
    confetti.style.top = "-10px";
    confetti.style.zIndex = "9999";
    confetti.style.transition = "all 2s ease-out";

    document.body.appendChild(confetti);

    setTimeout(() => {
      confetti.style.top = "100vh";
      confetti.style.transform = "rotate(720deg)";
      confetti.style.opacity = "0";
    }, 10);

    setTimeout(() => {
      confetti.remove();
    }, 2000);
  }
}


ageBtn.onclick = () => {
  const correct = Number(current.quiz?.age);
  const userVal = Number(ageInput.value.trim());
  check(correct === userVal, ageBtn);
};

favBtn.onclick = () => {
  const correct = String(current.quiz?.favouriteNumber || "").trim();
  const userVal = String(favInput.value || "").trim();
  check(correct === userVal, favBtn);
};

dobBtn.onclick = () => {
  const input = dobInput.value.trim().replace(/\s+/g, "");
  const correct = `${current.quiz?.dob?.day}/${current.quiz?.dob?.month}`;
  check(input === correct, dobBtn);
};

function setupIKYK() {
  if (!current.quiz?.q1) {
    hintEl.innerText = "";
    return;
  }

  const answer = current.quiz.q1.trim().toUpperCase();
  const hintText = current.quiz.q1Hint || "";
  const clean = answer.replace(/\s+/g, "");
  const length = clean.length;

  let masked = "";
  let firstShown = false;

  for (let char of answer) {
    if (char === " ") {
      masked += "  ";
    } else if (!firstShown) {
      masked += char + " ";
      firstShown = true;
    } else {
      masked += "_ ";
    }
  }

  hintEl.innerHTML = `
    ${hintText ? "<b>" + hintText + "</b><br>" : ""}
    <small>Answer has ${length} Alphabets</small><br>
    <span style="letter-spacing:3px;font-weight:bold">
      ${masked.trim()}
    </span>
  `;

  ikykInput.placeholder = "_".repeat(length);
}

ikykBtn.onclick = () => {
  const correct = current.quiz?.q1?.trim().toLowerCase();
  const userVal = ikykInput.value.trim().toLowerCase();
  check(correct === userVal, ikykBtn);
};

document.getElementById("nextProfileBtn").onclick = () => show(i + 1);
document.getElementById("prevProfileBtn").onclick = () => show(i - 1);

sendBtn.onclick = async () => {
  const u = auth.currentUser;
  if (!u || !current) return;

  await updateDoc(doc(db, "users", u.uid), {
    status: "matched",
    matchedWith: current.uid
  });

  await updateDoc(doc(db, "users", current.uid), {
    status: "matched",
    matchedWith: u.uid
  });

  location.href = "chat.html";
};
const originalCheck_saveFile = check;

// override check() safely
check = async function(isCorrect, btn) {

  if (isCorrect) {
    btn.innerText = "✅ Correct!";
    playCorrect();
    correctCount++;
  } else {
    btn.innerText = "❌ Wrong";
    playWrong();
  }

  // 🎉 when all answers correct → reveal Zangi number
  if (correctCount === 4 && current?.uid) {

    playUnlock();
    celebrate();

    sendBtn.disabled = true;
    sendBtn.innerText = "🔎 Revealing Zangi Number...";

    try {
      const snap = await getDoc(doc(db, "users", current.uid));

      if (!snap.exists()) {
        sendBtn.innerText = "Number not found ❌";
        return;
      }

      const zangiNumber = snap.data().number;

      if (!zangiNumber) {
        sendBtn.innerText = "Number not available ❌";
        return;
      }

      // 🎉 SUCCESS — NUMBER REVEALED
      sendBtn.disabled = false;
      sendBtn.innerText = "📞 Zangi: " + zangiNumber;

    } catch (err) {
      console.error("Error fetching Zangi:", err);
      sendBtn.innerText = "Error loading number ❌";
    }
  }
};


sendBtn.onclick = () => {
  // do nothing now — button only shows Zangi number
};