import React, { useState } from "react";
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import axios from "axios";
import { useNavigate } from "react-router-dom";

// --- 1. FIREBASE CONFIG ---
// (Replace these with your actual keys from the Firebase Console)
const firebaseConfig = {
  apiKey: "AIzaSyCNLcQOMEgERLt74DKOE4rtDafDieYsWZU",
  authDomain: "gestion-etudiant-11cbc.firebaseapp.com",
  projectId: "gestion-etudiant-11cbc",
  storageBucket: "gestion-etudiant-11cbc.firebasestorage.app",
  messagingSenderId: "786353018766",
  appId: "1:786353018766:web:994dd886c8fda31c2db6df",
  measurementId: "G-3RBBV0G7SS"
};
// Initialize Firebase once
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const provider = new GoogleAuthProvider();

export default function Login() {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError("");

    try {
      // A. Login with Google (Frontend)
      const result = await signInWithPopup(auth, provider);
      const firebaseToken = await result.user.getIdToken();

      // B. Send Token to Laravel (Backend)
      // Note: Ensure your Laravel server is running on port 8000
      const response = await axios.post("http://localhost:8000/api/login", {
        firebase_token: firebaseToken,
      });

      // C. Success! Save the Laravel Token
      // We store it in localStorage so it survives a page refresh
      localStorage.setItem("ACCESS_TOKEN", response.data.token);
      localStorage.setItem("USER_NAME", response.data.user.name);

      // D. Redirect to Dashboard
      navigate("/students");

    } catch (err) {
      console.error(err);
      setError("Login Failed. Check console for details.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100">
      <div className="w-full max-w-md rounded-lg bg-white p-8 shadow-md">
        <h2 className="mb-6 text-center text-3xl font-bold text-gray-800">
          Admin Portal
        </h2>
        
        <p className="mb-6 text-center text-gray-500">
          Sign in to manage student records
        </p>

        {error && (
          <div className="mb-4 rounded bg-red-100 p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <button
          onClick={handleGoogleLogin}
          disabled={loading}
          className="flex w-full items-center justify-center rounded-md bg-blue-600 px-4 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? (
            "Signing in..."
          ) : (
            <>
              {/* Simple Google Icon SVG */}
              <svg className="mr-2 h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12.545 10.239v3.821h5.445c-.712 2.315-2.647 3.972-5.445 3.972-3.332 0-6.033-2.701-6.033-6.032s2.701-6.032 6.033-6.032c1.498 0 2.866.549 3.921 1.453l2.814-2.814C17.503 2.988 15.139 2 12.545 2 7.021 2 2.543 6.477 2.543 12s4.478 10 10.002 10c8.396 0 10.249-7.85 9.426-11.748l-9.426-.013z" />
              </svg>
              Sign in with Google
            </>
          )}
        </button>
      </div>
    </div>
  );
}