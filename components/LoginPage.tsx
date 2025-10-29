import React, { useState } from 'react';
import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { auth } from '../services/firebase';
import { Icon } from './Icon';

export const LoginPage: React.FC = () => {
  const [error, setError] = useState<string | null>(null);

  const handleGoogleSignIn = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (error: any) {
      console.error("Authentication error:", error);
      setError("Failed to sign in. Please try again.");
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F7F4] flex flex-col items-center justify-center p-4">
      <main className="w-full max-w-sm mx-auto text-center">
        <div className="bg-gradient-to-br from-cyan-400 to-teal-500 p-6 rounded-2xl shadow-lg mb-8">
            <div className="flex items-center justify-center gap-3">
                <Icon type="wardrobe" className="w-12 h-12 text-white"/>
                <h1 className="text-5xl font-extrabold text-white tracking-tight">
                    TrialBooth
                </h1>
            </div>
            <p className="mt-3 text-cyan-50">
                Welcome to the future of shopping.
            </p>
        </div>
        
        <div className="bg-white p-8 rounded-2xl shadow-lg shadow-cyan-500/10 border border-gray-200/80">
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Sign In</h2>
            <p className="text-gray-600 mb-6">Access your virtual try-on studio.</p>
            
            <button
              onClick={handleGoogleSignIn}
              className="w-full py-3 px-4 bg-white border border-gray-300 text-gray-700 font-semibold rounded-lg shadow-sm hover:bg-gray-50 transition-all duration-200 flex items-center justify-center gap-3"
            >
              <svg className="w-5 h-5" viewBox="0 0 48 48">
                <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
                <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
                <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
                <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
                <path fill="none" d="M0 0h48v48H0z"></path>
              </svg>
              <span>Sign in with Google</span>
            </button>
            {error && <p className="text-red-600 text-sm text-center mt-4">{error}</p>}
        </div>
      </main>
    </div>
  );
};
