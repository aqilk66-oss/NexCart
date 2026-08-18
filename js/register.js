import { auth, db } from "./firebase.js";

import {
    createUserWithEmailAndPassword
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-auth.js";

import {
    doc,
    setDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";


const registerForm = document.getElementById("registerForm");
const message = document.getElementById("message");


registerForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;


    try {

        // ========================================
        // 1. CREATE AUTHENTICATION USER
        // ========================================

        const userCredential =
            await createUserWithEmailAndPassword(
                auth,
                email,
                password
            );

        const user = userCredential.user;

        console.log("User created!");
        console.log("UID:", user.uid);
        console.log("Email:", user.email);


        // ========================================
        // 2. CREATE FIRESTORE USER DOCUMENT
        // ========================================

        await setDoc(
            doc(db, "users", user.uid),
            {
                name: name,
                email: email,
                phone: "",
                role: "customer",
                createdAt: serverTimestamp()
            }
        );


        console.log("Firestore user document created!");


        // ========================================
        // 3. SUCCESS MESSAGE
        // ========================================

        message.textContent =
            "Account created successfully!";


    } catch (error) {

        console.error("Registration error:", error);

        message.textContent =
            error.message;

    }

});