'use client';
import { useState, useEffect, useMemo } from 'react';
import { FiSearch, FiPhone, FiMail, FiX, FiSend, FiCheck } from 'react-icons/fi';

export default function StudentDirectory() {
  // --- Data State ---
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // --- UI State ---
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState('All');
  const [isComposeOpen, setIsComposeOpen] = useState(false);

  // --- Mail Logic State ---
  const [mailTarget, setMailTarget] = useState('all'); 
  const [selectedTargetValue, setSelectedTargetValue] = useState('');
  const [mailSubject, setMailSubject] = useState('');
  const [mailBody, setMailBody] = useState('');
  const [sending, setSending] = useState(false);

  // --- Constants ---
  const categories = ['All', 'Employ', 'Admin', 'IT Admin', 'Teacher', 'Student', 'Intern', 'Guest'];

  // 1. Fetch Data
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const res = await fetch(`https://edigitalindian.com/api/get-users.php?search=${search}&status=approved`);
        const json = await res.json();
        setUsers(json.success ? json.data : []);
      } catch (error) {
        console.error("Failed to fetch", error);
      } finally {
        setLoading(false);
      }
    };
    const timer = setTimeout(fetchData, 300);
    return () => clearTimeout(timer);
  }, [search]);

  // 2. Extract Unique Courses
  const uniqueCourses = useMemo(() => {
    const courses = users.map(u => u.course_name).filter(Boolean); 
    return [...new Set(courses)]; 
  }, [users]);

  // 3. Calculate Recipients
  const getRecipients = () => {
    let targetUsers = [];
    if (mailTarget === 'all') {
      targetUsers = users;
    } else if (mailTarget === 'category') {
      targetUsers = users.filter(u => u.user_type?.toLowerCase() === selectedTargetValue.toLowerCase());
    } else if (mailTarget === 'course') {
      targetUsers = users.filter(u => u.course_name === selectedTargetValue);
    }
    return targetUsers.map(u => u.email).filter(email => email && email.includes('@'));
  };

  // 4. Send Mail Function
  const handleSendMail = async () => {
    const recipients = getRecipients();
    if (recipients.length === 0) {
      alert("No valid email recipients found.");
      return;
    }
    if (!mailSubject || !mailBody) {
      alert("Please fill in subject and message.");
      return;
    }
        console.log("recipients",recipients)

    setSending(true);
    try {
      const res = await fetch('https://edigitalindian.com/api/send-email.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ recipients, subject: mailSubject, message: mailBody }),
      });
      const result = await res.json();
      if (result.success) {
        alert(`Sent to ${recipients.length} people!`);
        setIsComposeOpen(false);
        setMailSubject('');
        setMailBody('');
      } else {
        alert('Error: ' + result.message);
      }
    } catch (err) {
      alert('Failed to send.');
    } finally {
      setSending(false);
    }
  };

  return (
    <main className="min-h-screen bg-white pb-24 font-sans relative">
      
      {/* --- Sticky Header & Filters --- */}
      <div className="sticky top-0 z-20 bg-white/95 backdrop-blur-xl border-b border-gray-100">
        <div className="px-5 pt-4 pb-2">
          <div className="relative">
            <FiSearch className="absolute left-4 top-3.5 text-gray-400" />
            <input 
              type="text"
              placeholder="Search..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-gray-50 text-gray-900 rounded-xl py-3 pl-12 pr-4 text-sm focus:outline-none focus:ring-1 focus:ring-gray-200 transition-all placeholder:text-gray-400"
            />
          </div>
        </div>
        <div className="flex overflow-x-auto px-5 pb-3 pt-1 gap-2 no-scrollbar">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveFilter(cat)}
              className={`whitespace-nowrap px-4 py-2 rounded-full text-xs font-medium tracking-wide transition-all duration-300 ${
                activeFilter === cat ? 'bg-black text-white shadow-lg' : 'bg-gray-50 text-gray-500'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* --- User List Content --- */}
      <div className="px-5 py-6 space-y-8">
        {loading ? (
          <div className="flex justify-center pt-20"><div className="w-6 h-6 border-2 border-gray-100 border-t-black rounded-full animate-spin"></div></div>
        ) : (
          categories.filter(cat => cat !== 'All').filter(cat => activeFilter === 'All' || activeFilter === cat).map((category) => {
            const categoryUsers = users.filter(u => u.user_type?.toLowerCase() === category.toLowerCase());
            if (categoryUsers.length === 0) return null;
            return (
              <div key={category} className="animate-fade-in-up">
                <h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4 ml-1">{category}</h2>
                <div className="grid grid-cols-1 gap-3">
                  {categoryUsers.map((user) => (
                    <div key={user.id} className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex flex-col gap-3">
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="text-base font-medium text-gray-900 leading-tight">{user.full_name}</h3>
                          <p className="text-xs text-gray-400 mt-1">{user.course_name || user.college}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 pt-2 border-t border-gray-50 mt-1">
                        {user.phone && <a href={`tel:${user.phone}`} className="flex-1 flex items-center justify-center gap-2 py-2 rounded-lg bg-gray-50 text-gray-600 hover:bg-black hover:text-white transition-all text-xs font-medium"><FiPhone size={14}/><span>Call</span></a>}
                        {user.email && <a href={`mailto:${user.email}`} className="flex-1 flex items-center justify-center gap-2 py-2 rounded-lg bg-gray-50 text-gray-600 hover:bg-black hover:text-white transition-all text-xs font-medium"><FiMail size={14}/><span>{user.email}</span></a>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* --- FLOATING ACTION BUTTON --- */}
      <button 
        onClick={() => setIsComposeOpen(true)}
        className="fixed bottom-6 right-6 bg-black text-white p-4 rounded-full shadow-2xl hover:scale-105 transition-transform z-30 flex items-center gap-2"
      >
        <FiMail size={24} />
      </button>

      {/* --- COMPOSE MAIL DRAWER (FIXED SCROLLING) --- */}
      {isComposeOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-0 sm:p-4">
          
          {/* Modal Container: Max Height ensures it never goes off screen */}
          <div className="bg-white w-full max-w-lg rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden flex flex-col animate-slide-up max-h-[85vh]">
            
            {/* 1. Header (Sticky) */}
            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-white shrink-0">
              <h2 className="text-lg font-light tracking-tight text-gray-900">New Message</h2>
              <button onClick={() => setIsComposeOpen(false)} className="p-2 bg-gray-100 rounded-full hover:bg-gray-200 transition-colors">
                <FiX size={18} className="text-gray-600"/>
              </button>
            </div>

            {/* 2. Body (Scrollable) */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              
              {/* To Whom? */}
              <div className="space-y-3">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">To Whom?</label>
                <div className="flex flex-wrap gap-2">
                  {[
                    { id: 'all', label: 'Everyone' },
                    { id: 'category', label: 'By Category' },
                    { id: 'course', label: 'By Course' }
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      onClick={() => { setMailTarget(opt.id); setSelectedTargetValue(''); }}
                      className={`px-4 py-2 rounded-xl text-sm font-medium border transition-all ${
                        mailTarget === opt.id ? 'bg-black text-white border-black' : 'bg-white text-gray-600 border-gray-200'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                {/* Sub-Selection: Category */}
                {mailTarget === 'category' && (
                  <div className="mt-4 p-4 bg-gray-50 rounded-xl animate-fade-in">
                    <p className="text-xs text-gray-500 mb-2">Select Category:</p>
                    <div className="flex flex-wrap gap-2">
                      {categories.filter(c => c !== 'All').map(cat => (
                        <button
                          key={cat}
                          onClick={() => setSelectedTargetValue(cat)}
                          className={`px-3 py-1.5 text-xs rounded-lg border transition-colors ${
                            selectedTargetValue === cat ? 'bg-black text-white border-black' : 'bg-white border-gray-200 text-gray-600'
                          }`}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Sub-Selection: Course (SCROLL FIX APPLIED HERE) */}
                {mailTarget === 'course' && (
                  <div className="mt-4 p-4 bg-gray-50 rounded-xl animate-fade-in border border-gray-100">
                    <p className="text-xs text-gray-500 mb-2">Select Course:</p>
                    <div className="flex flex-wrap gap-2 max-h-40 overflow-y-auto">
                      {uniqueCourses.map(course => (
                        <button
                          key={course}
                          onClick={() => setSelectedTargetValue(course)}
                          className={`px-3 py-1.5 text-xs rounded-lg border transition-colors mb-1 ${
                            selectedTargetValue === course ? 'bg-black text-white border-black' : 'bg-white border-gray-200 text-gray-600'
                          }`}
                        >
                          {course}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                
                {/* Recipient Count */}
                <div className="flex items-center gap-2 mt-2">
                   <FiCheck className="text-green-500" />
                   <p className="text-sm text-gray-500">
                     Targeting <strong className="text-gray-900">{getRecipients().length}</strong> users
                   </p>
                </div>
              </div>

              {/* Message Content */}
              <div className="space-y-4 pt-4 border-t border-gray-50">
                <input 
                  type="text" 
                  placeholder="Subject"
                  value={mailSubject}
                  onChange={e => setMailSubject(e.target.value)}
                  className="w-full text-lg font-medium placeholder:text-gray-300 border-b border-gray-100 py-2 focus:outline-none focus:border-black transition-colors"
                />
                <textarea 
                  placeholder="Type your message here..."
                  value={mailBody}
                  onChange={e => setMailBody(e.target.value)}
                  className="w-full h-32 text-sm leading-relaxed text-gray-600 placeholder:text-gray-300 resize-none focus:outline-none"
                ></textarea>
              </div>
            </div>

            {/* 3. Footer (Sticky) */}
            <div className="p-6 border-t border-gray-50 bg-white shrink-0">
              <button 
                onClick={handleSendMail}
                disabled={sending || getRecipients().length === 0}
                className="w-full py-4 bg-black text-white rounded-xl font-medium tracking-wide hover:bg-gray-900 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex justify-center items-center gap-2"
              >
                {sending ? 'Sending...' : <><FiSend /> Send Message</>}
              </button>
            </div>

          </div>
        </div>
      )}

      <style jsx global>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        @keyframes slide-up { from { transform: translateY(100%); } to { transform: translateY(0); } }
        .animate-slide-up { animation: slide-up 0.3s cubic-bezier(0.16, 1, 0.3, 1); }
      `}</style>
    </main>
  );
}