import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import {
getFirestore,
collection,
doc,
getDocs,
updateDoc,
setDoc,
getDoc,
onSnapshot,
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

function playTone(freq, duration) {
initSound();

const oscillator = audioCtx.createOscillator();
const gainNode = audioCtx.createGain();

oscillator.type = "sine";
oscillator.frequency.value = freq;

oscillator.connect(gainNode);
gainNode.connect(audioCtx.destination);

gainNode.gain.setValueAtTime(0.25, audioCtx.currentTime);
gainNode.gain.exponentialRampToValueAtTime(
0.001,
audioCtx.currentTime + duration
);

oscillator.start();
oscillator.stop(audioCtx.currentTime + duration);
}

function soundCorrect() { playTone(850, 0.2); }
function soundWrong() { playTone(200, 0.3); }
function soundUnlock() {
playTone(600, 0.15);
setTimeout(() => playTone(1000, 0.2), 150);
}
function soundSwitch() { playTone(500, 0.12); }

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

setTimeout(() => confetti.remove(), 2000);
}
}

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

let profiles = [];
let index = 0;
let correctCount = 0;
let current = null;
let isMatched = false;

onAuthStateChanged(auth, async user => {
if (!user) {
location.href = "login.html";
return;
}

await setDoc(doc(db, "users", user.uid), {
lastSeen: serverTimestamp()
}, { merge: true });

listenMatchState(user.uid);
loadProfiles(user.uid);
});

function listenMatchState(uid) {
onSnapshot(doc(db, "users", uid), snap => {
if (!snap.exists()) return;

const data = snap.data();

if (data.status === "matched") {
isMatched = true;
lockQuizUI();
} else {
isMatched = false;
unlockQuizUI();
}
});
}

function lockQuizUI() {
nameEl.innerText = "🎉 Congratulations! You are now matched!";
bioEl.innerText =
"Quizzes are locked now.\nTo unlock new people quiz unmatch the previous one.";

document.querySelectorAll("button").forEach(btn => {
if (btn.id !== "nextProfileBtn" && btn.id !== "prevProfileBtn") {
btn.disabled = true;
}
});

document.querySelectorAll("input").forEach(inp => {
inp.disabled = true;
});
}

function unlockQuizUI() {
document.querySelectorAll("button").forEach(btn => {
btn.disabled = false;
});
document.querySelectorAll("input").forEach(inp => {
inp.disabled = false;
});
}

function formatLastSeen(ts) {
if (!ts) return "Last seen: --";
const date = ts.toDate ? ts.toDate() : new Date(ts);
const dd = String(date.getDate()).padStart(2, "0");
const mm = String(date.getMonth() + 1).padStart(2, "0");
const yy = String(date.getFullYear()).slice(-2);
return `Last Online on: ${dd}-${mm}-${yy}`;
}

async function loadProfiles(myUid) {
const snap = await getDocs(collection(db, "users"));

profiles = snap.docs
.filter(d =>
d.id !== myUid &&
d.data().status !== "matched"
)
.map(d => ({ uid: d.id, ...d.data() }));

if (!profiles.length) {
nameEl.innerText = "No profiles available";
return;
}

show(0);
}

function show(i) {
if (isMatched) return;

index = (i + profiles.length) % profiles.length;
current = profiles[index];
correctCount = 0;
sendBtn.disabled = true;
sendBtn.innerText = "Send Message (Locked 🔒)";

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

bioEl.innerText = current.bio || "No bio";

instaEl.innerText = "@instagram";
instaEl.onclick = () =>
current.instagram?.startsWith("http")
? window.open(current.instagram, "_blank")
: alert("Instagram link not available");

setupIKYK();
soundSwitch();
}

saveBtn.onclick = async () => {
const u = auth.currentUser;
if (!u || !current) return;

playSaveSound();

await setDoc(doc(db, "users", u.uid, "savedProfiles", current.uid), {
savedAt: serverTimestamp()
});

saveBtn.style.opacity = "1";
};

function check(isCorrect, btn) {
if (isMatched) return;

if (isCorrect) {
btn.innerText = "✅ Correct!";
soundCorrect();
correctCount++;
} else {
btn.innerText = "❌ Wrong";
soundWrong();
}

if (correctCount === 4) {
sendBtn.disabled = false;
sendBtn.innerText = "🎉 Congratulations! Send Message Now";
soundUnlock();
celebrate();
}
}

ageBtn.onclick = () =>
check(
Number(current.quiz?.age) === Number(ageInput.value.trim()),
ageBtn
);

favBtn.onclick = () =>
check(
String(current.quiz?.favouriteNumber || "").trim() ===
String(favInput.value || "").trim(),
favBtn
);

dobBtn.onclick = () => {
const correct = `${current.quiz?.dob?.day}/${current.quiz?.dob?.month}`;
check(
dobInput.value.trim().replace(/\s+/g, "") === correct,
dobBtn
);
};

ikykBtn.onclick = () =>
check(
current.quiz?.q1?.trim().toLowerCase() ===
ikykInput.value.trim().toLowerCase(),
ikykBtn
);

sendBtn.onclick = async () => {
if (sendBtn.disabled || !current) return;

const u = auth.currentUser;
if (!u) return;

try {
await setDoc(doc(db, "users", u.uid), {
status: "matched",
matchedWith: current.uid
}, { merge: true });

await setDoc(doc(db, "users", current.uid), {
status: "matched",
matchedWith: u.uid
}, { merge: true });

window.location.href = "chat.html";

} catch (err) {
console.error("Match error:", err);
alert("Something went wrong.");
}
};

document.getElementById("nextProfileBtn").onclick =
() => show(index + 1);

document.getElementById("prevProfileBtn").onclick =
() => show(index - 1);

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
if (char === " ") masked += "  ";
else if (!firstShown) {
masked += char + " ";
firstShown = true;
} else masked += "_ ";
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
const originalCheckFunction = check;

// override check()
check = async function(isCorrect, btn) {

  if (isMatched) return;

  // run original answer logic first
  if (isCorrect) {
    btn.innerText = "✅ Correct!";
    soundCorrect();
    correctCount++;
  } else {
    btn.innerText = "❌ Wrong";
    soundWrong();
  }

  // ⭐ when all answers correct → reveal Zangi number
  if (correctCount === 4 && current?.uid) {

    soundUnlock();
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