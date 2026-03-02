"use client";
import React, { useEffect, useState } from 'react';
import Link from 'next/link';

export default function Dashboard() {
  const [userData, setUserData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    
    const storedUser = localStorage.getItem('user');
    
    if (storedUser) {
      setUserData(JSON.parse(storedUser));
    } else {

      window.location.href = '/login';
    }
    setIsLoading(false);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('user');
    window.location.href = '/login';
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <p className="text-slate-500 font-medium">Loading Dashboard...</p>
      </div>
    );
  }

  if (!userData) return null; // Redirecting

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800">
      
      {/* Navbar */}
      <header className="bg-indigo-600 text-white shadow-md">
        <div className="max-w-6xl mx-auto px-4 md:px-6 py-4 flex justify-between items-center">
          <h1 className="text-xl md:text-2xl font-extrabold tracking-wide">Student Portal</h1>
          <button 
            onClick={handleLogout}
            className="bg-indigo-800 hover:bg-indigo-900 text-white px-4 py-2 rounded-lg text-sm font-bold transition-colors shadow-inner"
          >
            Logout
          </button>
        </div>
      </header>

      {/* Main Dashboard Content */}
      <main className="max-w-6xl mx-auto px-4 md:px-6 py-8 md:py-12">
        
        <div className="mb-8">
          <h2 className="text-2xl md:text-3xl font-black text-slate-800">Welcome, {userData.name.split(' ')[0]}! 👋</h2>
          <p className="text-slate-500 mt-1 font-medium">Here is your profile overview and registered details.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Profile Card (Left Side) */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 md:p-8 md:col-span-1 flex flex-col items-center text-center">
            <div className="w-24 h-24 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center text-3xl font-black mb-4 border-4 border-white shadow-md uppercase">
              {userData.name.charAt(0)}
            </div>
            <h3 className="text-xl font-bold text-slate-800">{userData.name}</h3>
            <span className="inline-block mt-2 px-3 py-1 bg-indigo-50 text-indigo-700 text-xs font-bold rounded-full uppercase tracking-wider border border-indigo-100">
              {userData.role}
            </span>
            
            <div className="w-full h-px bg-slate-100 my-6"></div>

            <div className="w-full flex flex-col gap-3 text-left">
              <div className="flex items-center gap-3 text-slate-600 text-sm">
                <span className="bg-slate-100 p-2 rounded-lg">📞</span>
                <span className="font-medium">{userData.phone}</span>
              </div>
              <div className="flex items-center gap-3 text-slate-600 text-sm">
                <span className="bg-slate-100 p-2 rounded-lg">✉️</span>
                <span className="font-medium truncate">{userData.email || 'N/A'}</span>
              </div>
            </div>
          </div>

          {/* Details Card (Right Side) */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 md:p-8 md:col-span-2 flex flex-col justify-center">
            <h3 className="text-lg font-bold text-slate-800 mb-6 border-b border-slate-100 pb-4">Registration Details</h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Course Enrolled</p>
                <p className="text-base font-bold text-slate-800">{userData.course || 'Not Assigned'}</p>
              </div>

              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">User ID</p>
                <p className="text-base font-bold text-slate-800">#{userData.id}</p>
              </div>

              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Account Status</p>
                <div className="flex items-center mt-1">
                  <div className="w-2.5 h-2.5 rounded-full bg-green-500 mr-2"></div>
                  <p className="text-base font-bold text-green-700 uppercase tracking-wide">Approved</p>
                </div>
              </div>

              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Role Type</p>
                <p className="text-base font-bold text-slate-800 capitalize">{userData.role}</p>
              </div>

            </div>
          </div>

        </div>
      </main>
    </div>
  );
}