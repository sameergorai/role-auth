'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { 
  ArrowRight, Loader2, ChevronLeft, Mail, Key, Lock, CheckCircle 
} from 'lucide-react';
import { toast } from 'react-toastify';

export default function ForgotPassword() {
  const [step, setStep] = useState<1 | 2 | 3>(1); // 1: Phone, 2: OTP, 3: New Password
  const [isLoading, setIsLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    phone: '',
    otp: '',
    newPassword: '',
    confirmPassword: ''
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // --- STEP 1: SEND OTP ---
  const handleSendOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const res = await fetch('https://edigitalindian.com/api/forgot-password.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'send_otp', phone: formData.phone })
      });
      const data = await res.json();
      console.log("data", data);
      if (data.success) {
        alert(data.message);
        setStep(2);
      } else {
        alert(data.message);
      }
    } catch (err) { toast.error("Server connection failed"); }
    setIsLoading(false);
  };

  // --- STEP 2: VERIFY OTP ---
  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
    console.log("formData.phone ",formData.phone )
    console.log("formData.otp ",formData.otp )

      const res = await fetch('https://edigitalindian.com/api/forgot-password.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'verify_otp', phone: formData.phone, otp: formData.otp })
      });
      const data = await res.json();
      console.log("data", data);
      
      if (data.success) {
        toast.success("OTP Verified");
        setStep(3);
      } else {
        toast.error(data.message);
      }
    } catch (err) { toast.error("Server connection failed"); }
    setIsLoading(false);
  };

  // --- STEP 3: RESET PASSWORD ---
  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.newPassword !== formData.confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }
    
    setIsLoading(true);
    try {
      const res = await fetch('https://edigitalindian.com/api/forgot-password.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          action: 'reset_password', 
          phone: formData.phone, 
          otp: formData.otp, // Send OTP again for double security
          new_password: formData.newPassword 
        })
      });
      const data = await res.json();
      
      if (data.success) {
        toast.success("Password Reset Successfully!");
        // Redirect to login after 2 seconds
        setTimeout(() => window.location.href = '/login', 2000);
      } else {
        toast.error(data.message);
      }
    } catch (err) { toast.error("Server connection failed"); }
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen w-full flex bg-white text-slate-900 font-sans relative">
      
      <Link 
        href="/login" 
        className="absolute top-6 left-6 lg:top-10 lg:left-10 z-50 flex items-center gap-2 px-5 py-2.5 rounded-full bg-slate-50 text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-all font-medium text-sm group"
      >
        <ChevronLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
        Back to Login
      </Link>

      <div className="w-full flex flex-col justify-center items-center p-8 lg:p-24">
        <div className="w-full max-w-md space-y-8">
          
          <div className="text-center space-y-2">
            <Image src="/logo.png" alt="Logo" width='180' height='20' className="m-auto" priority />
            <h1 className="text-3xl font-light tracking-tight text-slate-900">
              {step === 1 && "Forgot Password?"}
              {step === 2 && "Enter OTP"}
              {step === 3 && "Reset Password"}
            </h1>
            <p className="text-slate-500 text-sm font-light">
              {step === 1 && "Enter your registered phone number to receive a reset code."}
              {step === 2 && `We sent a 6-digit code to the email linked with ${formData.phone}.`}
              {step === 3 && "Create a secure new password for your account."}
            </p>
          </div>

          {/* --- STEP 1 FORM --- */}
          {step === 1 && (
            <form onSubmit={handleSendOTP} className="space-y-6 pt-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 ml-1">Phone Number</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                     <Mail className="h-5 w-5 text-slate-400 group-focus-within:text-slate-900" />
                  </div>
                  <input
                    name="phone"
                    required
                    value={formData.phone}
                    onChange={handleChange}
                    className="w-full pl-12 pr-4 py-4 bg-slate-50 border-0 rounded-xl text-slate-900 focus:ring-2 focus:ring-slate-900 focus:bg-white transition-all outline-none"
                    placeholder="Enter registered mobile"
                  />
                </div>
              </div>
              <button disabled={isLoading} className="w-full bg-slate-900 text-white py-4 rounded-xl font-medium shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all flex justify-center items-center gap-2">
                {isLoading ? <Loader2 className="animate-spin" /> : <>Send OTP <ArrowRight className="h-5 w-5" /></>}
              </button>
            </form>
          )}

          {/* --- STEP 2 FORM --- */}
          {step === 2 && (
            <form onSubmit={handleVerifyOTP} className="space-y-6 pt-4 animate-in slide-in-from-right-8 duration-300">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 ml-1">One Time Password (OTP)</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                     <Key className="h-5 w-5 text-slate-400 group-focus-within:text-slate-900" />
                  </div>
                  <input
                    name="otp"
                    required
                    maxLength={6}
                    value={formData.otp}
                    onChange={handleChange}
                    className="w-full pl-12 pr-4 py-4 bg-slate-50 border-0 rounded-xl text-slate-900 focus:ring-2 focus:ring-slate-900 focus:bg-white transition-all outline-none tracking-widest font-mono text-lg"
                    placeholder="123456"
                  />
                </div>
              </div>
              <button disabled={isLoading} className="w-full bg-slate-900 text-white py-4 rounded-xl font-medium shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all flex justify-center items-center gap-2">
                {isLoading ? <Loader2 className="animate-spin" /> : "Verify Code"}
              </button>
              <button type="button" onClick={() => setStep(1)} className="w-full text-xs font-bold text-slate-400 uppercase tracking-widest hover:text-slate-600">Change Phone Number</button>
            </form>
          )}

          {/* --- STEP 3 FORM --- */}
          {step === 3 && (
            <form onSubmit={handleResetPassword} className="space-y-6 pt-4 animate-in slide-in-from-right-8 duration-300">
              <div className="space-y-4">
                <div className="relative group">
                   <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none"><Lock className="h-5 w-5 text-slate-400" /></div>
                   <input
                     type="password"
                     name="newPassword"
                     required
                     value={formData.newPassword}
                     onChange={handleChange}
                     className="w-full pl-12 pr-4 py-4 bg-slate-50 border-0 rounded-xl text-slate-900 focus:ring-2 focus:ring-slate-900 focus:bg-white transition-all outline-none"
                     placeholder="New Password"
                   />
                </div>
                <div className="relative group">
                   <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none"><Lock className="h-5 w-5 text-slate-400" /></div>
                   <input
                     type="password"
                     name="confirmPassword"
                     required
                     value={formData.confirmPassword}
                     onChange={handleChange}
                     className="w-full pl-12 pr-4 py-4 bg-slate-50 border-0 rounded-xl text-slate-900 focus:ring-2 focus:ring-slate-900 focus:bg-white transition-all outline-none"
                     placeholder="Confirm Password"
                   />
                </div>
              </div>
              <button disabled={isLoading} className="w-full bg-emerald-600 text-white py-4 rounded-xl font-medium shadow-lg hover:bg-emerald-700 transition-all flex justify-center items-center gap-2">
                {isLoading ? <Loader2 className="animate-spin" /> : <><CheckCircle className="h-5 w-5" /> Update Password</>}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}