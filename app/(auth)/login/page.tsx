
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  Eye, EyeOff, Loader2, ArrowRight, Smartphone, Lock,
  ChevronLeft, User, X
} from 'lucide-react';

interface SavedUser {
  phone: string;
  password: string; // Note: Storing passwords in localStorage is risky for production, using as requested.
  role: string;
  name: string;
  profile_photo?: string;
}

export default function LoginPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [savedAccounts, setSavedAccounts] = useState<SavedUser[]>([]);

  const [formData, setFormData] = useState({
    mobile: '',
    password: '',
    role: 'intern'
  });

  // --- 1. LOAD SAVED ACCOUNTS ON MOUNT ---
  useEffect(() => {
    const saved = localStorage.getItem('remembered_users');
    if (saved) {
      try {
        setSavedAccounts(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse saved users");
      }
    }
  }, []);

  // --- 2. SAVE ACCOUNT HELPER ---
  const saveUserToHistory = (userData: any, password: string) => {
    const newUser: SavedUser = {
      phone: userData.phone,
      password: password,
      role: userData.role,
      name: userData.name,
      profile_photo: userData.profile_photo
    };

    // Remove duplicates (if user already exists, remove old entry)
    const filtered = savedAccounts.filter(u => u.phone !== newUser.phone);
    // Add new user to the top
    const updated = [newUser, ...filtered];

    setSavedAccounts(updated);
    localStorage.setItem('remembered_users', JSON.stringify(updated));
  };

  const removeAccount = (e: React.MouseEvent, phoneToRemove: string) => {
    e.stopPropagation(); // Prevent triggering login
    const updated = savedAccounts.filter(u => u.phone !== phoneToRemove);
    setSavedAccounts(updated);
    localStorage.setItem('remembered_users', JSON.stringify(updated));
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // --- 3. LOGIN LOGIC (Reused for Form & Cards) ---
  const performLogin = async (phone: string, pass: string, role: string) => {
    setIsLoading(true);
    try {
      const response = await fetch('http://localhost/temp/login.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: phone,
          password: pass,
          role: role
        }),
      });

      const result = await response.json();
      console.log("Login Response:", result);

      if (result.success) {
        // Save to Session
        localStorage.setItem('studentUser', JSON.stringify(result.user));
        // Save to History (Remember Me)
        saveUserToHistory(result.user, pass);
        // Redirect
        window.location.href = '/dashboard';
      } else {
        alert(result.message);
        setIsLoading(false);
      }
    } catch (error) {
      console.error("Login Error:", error);
      alert("Could not connect to server.");
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    performLogin(formData.mobile, formData.password, formData.role);
  };

  return (
    <div className="min-h-screen w-full flex bg-white text-slate-900 font-sans selection:bg-slate-900 selection:text-white relative">

      {/* --- NEW HOME BUTTON --- */}
      <Link
        href="/"
        className="absolute top-6 left-6 lg:top-10 lg:left-10 z-50 flex items-center gap-2 px-5 py-2.5 rounded-full bg-slate-50 text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-all duration-300 font-medium text-sm group"
      >
        <ChevronLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
        Back to Home
      </Link>

      {/* FORM CONTAINER */}
      <div className="w-full flex flex-col justify-center items-center p-8  relative z-10">

        <div className="w-full max-w-md space-y-8 m-auto">

          {/* Header */}
          <div className="space-y-2 text-center">

            <h1 className="text-4xl font-light tracking-tight text-slate-900">
              Welcome back
            </h1>
            <p className="text-slate-500 text-lg font-light">
              Enter details or select an account.
            </p>
          </div>

          {/* --- SAVED ACCOUNTS GRID --- */}
          {savedAccounts.length > 0 && (
            <div className="grid grid-cols-1 gap-3 animate-in slide-in-from-bottom-4 fade-in duration-500">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest text-center mb-2">Continue as</p>
              {savedAccounts.map((user) => (
                <div
                  key={user.phone}
                  onClick={() => performLogin(user.phone, user.password, user.role)}
                  className="relative group bg-white border border-slate-200 p-3 rounded-2xl flex items-center gap-4 cursor-pointer hover:border-slate-900 hover:shadow-lg transition-all"
                >
                  {/* Avatar */}
                  <div className="w-12 h-12 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center overflow-hidden shrink-0">
                    {user.profile_photo ? (
                      <img src={user.profile_photo} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <span className="font-bold text-slate-500 text-lg">{user.name.charAt(0)}</span>
                    )}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <h4 className="font-bold text-slate-900 truncate">{user.name}</h4>
                    <p className="text-xs text-slate-500 font-medium uppercase tracking-wide flex items-center gap-2">
                      {user.role} • {user.phone}
                    </p>
                  </div>

                  {/* Arrow Icon (Normal State) */}
                  <div className="mr-2 text-slate-300 group-hover:text-slate-900 transition-colors">
                    {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : <ArrowRight className="h-5 w-5" />}
                  </div>

                  {/* Remove Button (Hover State) */}
                  <button
                    onClick={(e) => removeAccount(e, user.phone)}
                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity shadow-md hover:bg-red-600"
                    title="Remove account"
                  >
                    <X size={12} />
                  </button>
                </div>
              ))}

              <div className="relative flex items-center py-4">
                <div className="flex-grow border-t border-slate-100"></div>
                <span className="flex-shrink-0 mx-4 text-slate-300 text-xs font-bold uppercase tracking-widest">Or login manually</span>
                <div className="flex-grow border-t border-slate-100"></div>
              </div>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-6 pt-2">

            {/* Mobile Input */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 ml-1">Mobile Number</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Smartphone className="h-5 w-5 text-slate-400 group-focus-within:text-slate-900 transition-colors" />
                </div>
                <input
                  type="tel"
                  name="mobile"
                  required
                  pattern="[0-9]{10}"
                  value={formData.mobile}
                  onChange={handleChange}
                  className="w-full pl-12 pr-4 py-4 bg-slate-50 border-0 rounded-xl text-slate-900 placeholder:text-slate-400 focus:ring-2 focus:ring-slate-900 focus:bg-white transition-all duration-300 outline-none"
                  placeholder="98765 43210"
                />
              </div>
            </div>

            {/* Password Input */}
            <div className="space-y-2">
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-slate-400 group-focus-within:text-slate-900 transition-colors" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  required
                  value={formData.password}
                  onChange={handleChange}
                  className="w-full pl-12 pr-12 py-4 bg-slate-50 border-0 rounded-xl text-slate-900 placeholder:text-slate-400 focus:ring-2 focus:ring-slate-900 focus:bg-white transition-all duration-300 outline-none"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-400 hover:text-slate-900 transition-colors"
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>

            {/* Role Selection */}
            <div>
              <label className="text-sm font-medium text-slate-700 ml-1">Select Role</label>
              <div className="relative group">
                <select
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                  className="w-full px-4 py-4 bg-slate-50 border-0 rounded-xl text-slate-900 focus:ring-2 focus:ring-slate-900 focus:bg-white transition-all duration-300 outline-none appearance-none cursor-pointer"
                >
                  <option value="intern">Intern</option>
                  <option value="student">Student</option>
                  <option value="teacher">Teacher</option>
                  <option value="employ">Staff</option>
                  <option value="admin">Admin</option>
                  <option value="it admin">IT. Admin</option>
                  <option value="guest">Guest</option>
                </select>
                {/* Custom dropdown arrow */}
                <div className="absolute inset-y-0 right-0 flex items-center px-4 pointer-events-none text-slate-500">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-slate-900 text-white py-4 rounded-xl font-medium text-lg shadow-lg shadow-slate-900/20 hover:shadow-slate-900/40 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 flex justify-center items-center gap-2 group"
            >
              {isLoading ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <>
                  Sign In
                  <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </form>
        </div>
        <Link href="/register" className=" md:bottom-6 py-9  text-sm font-medium text-slate-500 hover:text-slate-700 transition-colors">Register</Link>

      </div>
    </div>
  );
}