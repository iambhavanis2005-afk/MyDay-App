
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";
import {
    getFirestore,
    doc,
    setDoc
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

import {
    getAuth,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    sendPasswordResetEmail,
    updateProfile,
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";

const firebaseConfig = {
    apiKey: "AIzaSyDrl6rFWhTgsLS7ZYU_ThH0C7idT7NVl1M",
    authDomain: "myday-43a44.firebaseapp.com",
    projectId: "myday-43a44",
    storageBucket: "myday-43a44.firebasestorage.app",
    messagingSenderId: "509750723096",
    appId: "1:509750723096:web:65951e692c7075e92b796d"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

window.showLogin = function () {
    document.getElementById("signupForm").classList.add("hidden");
    document.getElementById("loginForm").classList.remove("hidden");
};

window.showSignup = function () {
    document.getElementById("loginForm").classList.add("hidden");
    document.getElementById("signupForm").classList.remove("hidden");
};

window.signUp = async function () {
    const name = document.getElementById("signupName").value.trim();
    const username = document.getElementById("signupUsername").value.trim();
    const email = document.getElementById("signupEmail").value.trim();
    const password = document.getElementById("signupPassword").value;

    const message = document.getElementById("authMessage");

    if (!name || !username || !email || !password) {
        message.textContent = "Please fill all fields.";
        return;
    }

    try {
        const result = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(result.user, { displayName: name });

await setDoc(doc(db, "users", result.user.uid), {
    name: name,
    username: username,
    email: email,
    createdAt: new Date()
});
        message.textContent = "Account created successfully!";
    } catch (error) {
        message.textContent = error.message;
    }
};

window.logIn = async function () {
    const email = document.getElementById("loginEmail").value.trim();
    const password = document.getElementById("loginPassword").value;
    const message = document.getElementById("authMessage");

    try {
        await signInWithEmailAndPassword(auth, email, password);
        message.textContent = "Login successful!";
    } catch (error) {
        message.textContent = error.message;
    }
};

window.resetPassword = async function () {
    const email = document.getElementById("loginEmail").value.trim();

    if (!email) {
        document.getElementById("authMessage").textContent =
            "Enter your email first.";
        return;
    }

    try {
        await sendPasswordResetEmail(auth, email);
        document.getElementById("authMessage").textContent =
            "Password reset email sent!";
    } catch (error) {
        document.getElementById("authMessage").textContent = error.message;
    }
};
onAuthStateChanged(auth, (user) => {
    if (user) {
    console.log("Logged in UID:", user.uid);
}
    const appSections = document.querySelectorAll(
        "body > header, body > nav, body > main, body > footer"
    );

    document.getElementById("authContainer")
        .classList.toggle("hidden", !!user);

    appSections.forEach(section => {
        section.classList.toggle("hidden", !user && section.tagName !== "HEADER");
    });
});
window.logOut = async function () {
    await auth.signOut();
};