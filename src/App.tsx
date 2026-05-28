/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, FormEvent } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Menu,
  Bell,
  Heart,
  RefreshCw,
  Plus,
  Moon,
  Ruler,
  FileText,
  ChevronRight,
  ArrowRight,
  ArrowLeft,
  Lock,
  Instagram,
  Check,
  Baby,
  Bookmark,
  MessageCircle,
  TrendingUp,
  Share2,
  Calendar,
  LockKeyhole,
  BriefcaseMedical,
  Sparkles,
  Award,
  CircleCheck,
  EyeOff,
  User,
  Coffee,
  Trash2,
  Play,
  Pause,
  AlertCircle,
  Wifi,
  WifiOff
} from "lucide-react";

import { AppScreen, BabyInfo, ActivityLog, CommunityPost, SanctuarySettings } from './types';
import { INITIAL_AFFIRMATIONS, INITIAL_ACTIVITIES, INITIAL_POSTS, INITIAL_SANCTUARY_SETTINGS } from './data';
import { api } from './lib/api';
import { offlineSync, offlineQueue } from './lib/offline';

export default function App() {
  // Navigation & Core States
  const [currentScreen, setCurrentScreen] = useState<AppScreen>(AppScreen.WELCOME);
  const [previousScreen, setPreviousScreen] = useState<AppScreen>(AppScreen.WELCOME);
  const [isPremium, setIsPremium] = useState<boolean>(false);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [authLoading, setAuthLoading] = useState<boolean>(false);
  const [authMode, setAuthMode] = useState<'login'|'register'>('register');
  const [authError, setAuthError] = useState<string>('');
  const [isOnline, setIsOnline] = useState<boolean>(navigator.onLine);
  const [syncingOffline, setSyncingOffline] = useState<boolean>(false);
  const [showNotification, setShowNotification] = useState<{ message: string; type: "success" | "info" } | null>(null);

  // User & Baby Profiles
  const [babyInfo, setBabyInfo] = useState<BabyInfo>({
    name: "Leo",
    birthDate: "2026-01-26",
    weight: "14.2"
  });

  // Security credentials state (Simulated)
  const [authEmail, setAuthEmail] = useState<string>("");
  const [authPassword, setAuthPassword] = useState<string>("");

  // Sanctuary & Serenity Settings
  const [settings, setSettings] = useState<SanctuarySettings>(INITIAL_SANCTUARY_SETTINGS);

  // Dynamic States
  const [affirmationIndex, setAffirmationIndex] = useState<number>(0);
  const [activities, setActivities] = useState<ActivityLog[]>(INITIAL_ACTIVITIES);
  const [communityPosts, setCommunityPosts] = useState<CommunityPost[]>(INITIAL_POSTS);

  // Tracker Values
  const [sleepSeconds, setSleepSeconds] = useState<number>(165); // Initialize at 02:45
  const [isSleepTracking, setIsSleepTracking] = useState<boolean>(false);
  const [feedingMethod, setFeedingMethod] = useState<"Breast" | "Formula" | "Mixed">("Breast");
  const [feedingAmount, setFeedingAmount] = useState<number>(120);
  const [formulaBrand, setFormulaBrand] = useState<string>("Organic A2 Whole Milk");
  const [showFormulaDropdown, setShowFormulaDropdown] = useState<boolean>(false);
  const [extraFormulaNotes, setExtraFormulaNotes] = useState<string>("Hydrolyzed");

  // Community Tab States
  const [communityCategory, setCommunityCategory] = useState<string>("All");

  // Device view configuration
  const [useDeviceFrame, setUseDeviceFrame] = useState<boolean>(true);

  // Auto-login on app load
  useEffect(() => {
    if (api.isLoggedIn()) {
      setIsAuthenticated(true);
      setCurrentScreen(AppScreen.HOME);
      loadUserData();
    }

    // Initialize offline detection
    offlineSync.init(api);
    offlineSync.onStatusChange((online: boolean) => {
      setIsOnline(online);
      if (online) {
        setSyncingOffline(true);
        offlineQueue.syncAll(api).then(() => {
          setSyncingOffline(false);
          triggerToast(`Synced ${offlineQueue.getAll().length === 0 ? 'all data' : 'offline changes'}`, 'success');
        });
      }
    });
  }, []);

  // Load user and baby data from API
  const loadUserData = async () => {
    try {
      const babies = await api.getBabies();
      if (babies && babies.length > 0) {
        setBabyInfo({ name: babies[0].name, birthDate: babies[0].dateOfBirth || '', weight: babies[0].weightLbs ? String(babies[0].weightLbs) : '' });
      }
    } catch (err) { console.error('Failed to load babies:', err); }
  };

  // Timer effect for sleeping tracker
  useEffect(() => {
    let interval: any = null;
    if (isSleepTracking) {
      interval = setInterval(() => {
        setSleepSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [isSleepTracking]);

  // Helper: Format timer seconds to MM:SS or HH:MM:SS
  const formatTime = (totalSecs: number) => {
    const hrs = Math.floor(totalSecs / 3600);
    const mins = Math.floor((totalSecs % 3600) / 60);
    const secs = totalSecs % 60;
    
    const pad = (num: number) => String(num).padStart(2, "0");
    if (hrs > 0) {
      return `${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
    }
    return `${pad(mins)}:${pad(secs)}`;
  };

  // Temporary Toast Helper
  const triggerToast = (message: string, type: "success" | "info" = "success") => {
    setShowNotification({ message, type });
    setTimeout(() => {
      setShowNotification(null);
    }, 4000);
  };

  // Nav helper with transition history
  const navigateTo = (screen: AppScreen) => {
    setPreviousScreen(currentScreen);
    setCurrentScreen(screen);
  };

  // Rotation of Affirmation
  const cycleAffirmation = () => {
    setAffirmationIndex((prev) => (prev + 1) % INITIAL_AFFIRMATIONS.length);
    triggerToast("Affirmation refreshed", "info");
  };

  // Log feed session action
  const logFeedSession = () => {
    const timestamp = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    const descriptionText = feedingMethod === "Formula" 
      ? `Bottle feeding • ${feedingAmount}ml using ${formulaBrand} (${extraFormulaNotes})`
      : feedingMethod === "Breast"
      ? `Breast milk feeding • ${feedingAmount}ml • Direct latch`
      : `Mixed feeding • ${feedingAmount}ml • Quick latch`;

    const newLog: ActivityLog = {
      id: `act-${Date.now()}`,
      time: timestamp,
      title: "Bottle feeding completed",
      description: descriptionText,
      type: "feeding"
    };

    setActivities([newLog, ...activities]);
    triggerToast("Feeding session logged successfully");
    navigateTo(AppScreen.HOME);
  };

  // Toggle sleep tracking safely
  const toggleSleepTracking = (overrideState?: boolean) => {
    const setTracking = overrideState !== undefined ? overrideState : !isSleepTracking;
    setIsSleepTracking(setTracking);
    
    if (!setTracking && isSleepTracking) {
      // Resting stopped, log it
      const timestamp = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      const durationStr = formatTime(sleepSeconds);
      const newLog: ActivityLog = {
        id: `act-${Date.now()}`,
        time: timestamp,
        title: "Sleep interval finished",
        description: `Duration: ${durationStr} • Slipped into restorative deep sleep.`,
        type: "sleep"
      };
      setActivities([newLog, ...activities]);
      triggerToast(`Rest session logged duration: ${durationStr}`);
    } else if (setTracking && !isSleepTracking) {
      triggerToast("Sleep timer started.", "info");
    }
  };

  // Logout
  const handleLogout = async () => {
    await api.logout();
    setIsAuthenticated(false);
    setAuthEmail('');
    setAuthPassword('');
    setAuthError('');
    setBabyInfo({ name: 'Leo', birthDate: '2026-01-26', weight: '14.2' });
    triggerToast('Logged out');
    navigateTo(AppScreen.WELCOME);
  };
  const handleOnboardingSubmit = async () => {
    if (!babyInfo.name.trim()) {
      triggerToast("Please state your baby's name", "info");
      return;
    }
    setAuthLoading(true);
    try {
      await api.createBaby({
        name: babyInfo.name,
        dateOfBirth: babyInfo.birthDate ? new Date(babyInfo.birthDate) : null,
        weightLbs: babyInfo.weight ? parseFloat(babyInfo.weight) : null,
      });
      triggerToast(`Welcome to Velora, mother of Baby ${babyInfo.name}! 🌿`);
      navigateTo(AppScreen.HOME);
    } catch (err: any) {
      triggerToast(err.message || "Failed to save baby info", "info");
    } finally {
      setAuthLoading(false);
    }
  };

  // Account creation / login handling
  const handleCreateAccount = async (e: FormEvent) => {
    e.preventDefault();
    if (!authEmail.trim() || !authPassword.trim()) {
      setAuthError("Please enter email and password");
      return;
    }
    setAuthLoading(true);
    setAuthError('');
    try {
      if (authMode === 'login') {
        await api.login(authEmail.trim().toLowerCase(), authPassword);
        setIsAuthenticated(true);
        triggerToast("Welcome back 🌿");
        await loadUserData();
        navigateTo(AppScreen.HOME);
      } else {
        if (authPassword.length < 8) { setAuthError("Password must be at least 8 characters"); setAuthLoading(false); return; }
        if (!/\d/.test(authPassword)) { setAuthError("Password must contain at least one number"); setAuthLoading(false); return; }
        await api.register(authEmail.trim().toLowerCase(), authPassword);
        setIsAuthenticated(true);
        triggerToast("Welcome to Velora! 🌿");
        navigateTo(AppScreen.ONBOARDING);
      }
    } catch (err: any) {
      setAuthError(err.message || "Authentication failed");
    } finally {
      setAuthLoading(false);
    }
  };

  // Quick action tile logger
  const handleQuickLog = (logType: "diaper" | "weight" | "notes") => {
    const timestamp = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    let log: ActivityLog;

    if (logType === "diaper") {
      log = {
        id: `act-${Date.now()}`,
        time: timestamp,
        title: "Diaper change",
        description: "Dry and clean • Applied soothing organic lotion",
        type: "diaper"
      };
    } else if (logType === "weight") {
      log = {
        id: `act-${Date.now()}`,
        time: timestamp,
        title: `Weight verified • ${babyInfo.weight} lbs`,
        description: "Substantial development • Right on track",
        type: "weight"
      };
    } else {
      log = {
        id: `act-${Date.now()}`,
        time: timestamp,
        title: "Personal Journal Entry",
        description: "Baby slept beautifully. Practiced breathing exercises during afternoon lull.",
        type: "notes"
      };
    }

    setActivities([log, ...activities]);
    triggerToast(`Boutique logged: ${log.title}`);
  };

  // Follow/Like Post Micro-interactions
  const toggleLikePost = (postId: string) => {
    setCommunityPosts(
      communityPosts.map((post) => {
        if (post.id === postId) {
          const isLikedNow = !post.isLikedByUser;
          return {
            ...post,
            isLikedByUser: isLikedNow,
            likes: isLikedNow ? post.likes + 1 : post.likes - 1
          };
        }
        return post;
      })
    );
  };

  const toggleBookmarkPost = (postId: string) => {
    setCommunityPosts(
      communityPosts.map((post) => {
        if (post.id === postId) {
          const isBookmarkedNow = !post.isBookmarkedByUser;
          triggerToast(isBookmarkedNow ? "Post bookmarked to Sanctuary Archive" : "Post removed from Sanctuary", "info");
          return {
            ...post,
            isBookmarkedByUser: isBookmarkedNow
          };
        }
        return post;
      })
    );
  };

  // Formula Tags Selection
  const FORMULA_TAGS = ["Hydrolyzed", "Goat Milk", "Lactose-Free", "A2 Organic", "Grass-fed"];

  // Colors based on serenade settings
  const themeAccentColor = settings.gentleMode ? "text-rose-700/80" : "text-[#735858]";
  const themeBgColor = settings.gentleMode ? "bg-[#faf5f2]" : "bg-[#fcf8f7]";
  const themeCardBorder = settings.gentleMode ? "border-rose-200/30" : "border-amber-300/20";

  return (
    <div className={`min-h-screen text-slate-800 ${themeBgColor} transition-colors duration-700 py-1 flex flex-col items-center justify-center font-sans relative`}>
      
      {/* Background Ambience Bloom Lights */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none -z-10 bg-radial-[at_top_right] from-rose-200/20 via-transparent to-transparent"></div>
      <div className="absolute bottom-0 right-0 w-full h-full overflow-hidden pointer-events-none -z-10 bg-radial-[at_bottom_left] from-amber-100/10 via-transparent to-transparent"></div>

      {/* Frame view Option Controls */}
      <div className="hidden lg:flex gap-4 mb-2 z-10 text-xs font-medium uppercase tracking-wider text-slate-400 absolute top-4 left-6">
        <button 
          onClick={() => setUseDeviceFrame(true)} 
          className={`px-3 py-1.5 rounded-full transition-all ${useDeviceFrame ? "bg-stone-800 text-stone-100 shadow-md" : "hover:text-stone-700"}`}
        >
          iOS Device Preview
        </button>
        <button 
          onClick={() => setUseDeviceFrame(false)} 
          className={`px-3 py-1.5 rounded-full transition-all ${!useDeviceFrame ? "bg-stone-800 text-stone-100 shadow-md" : "hover:text-stone-700"}`}
        >
          Fluid Fullscreen
        </button>
      </div>

      {/* Notification Toast */}
      {showNotification && (
        <div id="toast-notification" className="fixed top-6 right-6 z-50 glass-card px-5 py-4 rounded-xl flex items-center gap-3 border-l-4 border-l-rose-400 max-w-sm shadow-[0_12px_36px_rgba(184,181,195,0.2)] animate-bounce font-sans text-xs font-semibold text-stone-800">
          {showNotification.type === "success" ? (
            <Sparkles className="w-5 h-5 text-rose-500 shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 text-stone-500 shrink-0" />
          )}
          <span>{showNotification.message}</span>
        </div>
      )}

      {/* Primary Simulator Frame */}
      <div className={`w-full transition-all duration-700 ${useDeviceFrame ? "max-w-[410px] h-[850px] rounded-[50px] border-[12px] border-stone-800 bg-stone-100 shadow-[0_24px_80px_rgba(0,0,0,0.18)] relative overflow-hidden flex flex-col" : "max-w-6xl min-h-[95vh] rounded-3xl border border-stone-200/50 my-4 shadow-[0_12px_48px_rgba(0,0,0,0.03)] overflow-hidden flex flex-col bg-white"}`}>
        
        {/* iOS Top Status Bar (Only if Device Frame is used) */}
        {useDeviceFrame && (
          <div className="bg-white/20 backdrop-blur-md h-12 w-full flex justify-between items-center px-8 text-black z-40 select-none relative shrink-0 text-xs font-semibold font-sans">
            <span>9:41</span>
            {/* Elegant iPhone Notch */}
            <div className="absolute left-1/2 -translate-x-1/2 top-0 h-[22px] w-[140px] bg-stone-800 rounded-b-2xl"></div>
            <div className="flex items-center gap-1.5">
              <span>▊▊▊</span>
              <span>WiFi</span>
              <span>🔋</span>
            </div>
          </div>
        )}

        {/* Global Floating Action Header */}
        {currentScreen !== AppScreen.WELCOME && currentScreen !== AppScreen.SIGNUP && currentScreen !== AppScreen.ONBOARDING && (
          <header id="main-navigation-header" className="bg-white/40 sticky top-0 backdrop-blur-xl border-b border-rose-100/10 h-16 shrink-0 flex items-center justify-between px-6 z-40 shadow-sm transition-all duration-300">
            <div className="flex items-center gap-3">
              {currentScreen === AppScreen.SANCTUARY || previousScreen === AppScreen.TRACKER ? (
                <button 
                  onClick={() => navigateTo(AppScreen.HOME)} 
                  className="w-10 h-10 flex items-center justify-center rounded-full bg-white/40 border border-stone-200/30 text-stone-700 hover:bg-stone-50 active:scale-95 transition-all outline-none"
                  aria-label="Back to dashboard"
                >
                  <ArrowLeft className="w-4 h-4 text-stone-700" />
                </button>
              ) : (
                <button 
                  onClick={() => navigateTo(AppScreen.SANCTUARY)}
                  className="w-10 h-10 flex items-center justify-center rounded-full bg-white/40 border border-stone-200/30 text-stone-700 hover:bg-stone-50 active:scale-95 transition-all outline-none"
                  aria-label="Sanctuary Settings"
                >
                  <Menu className="w-4 h-4 text-stone-700" />
                </button>
              )}
              <h1 className="font-serif text-lg font-bold tracking-widest text-[#735858] uppercase select-none cursor-pointer" onClick={() => navigateTo(AppScreen.HOME)}>
                Velora
              </h1>
            </div>

            <div className="flex items-center gap-3">
              {!isOnline && (
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-700">
                  <WifiOff className="w-3.5 h-3.5" />
                  <span className="font-sans text-[9px] font-bold uppercase tracking-widest">Offline</span>
                </div>
              )}
              {syncingOffline && (
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700">
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span className="font-sans text-[9px] font-bold uppercase tracking-widest">Syncing</span>
                </div>
              )}
              {isPremium && (
                <span className="bg-stone-800 text-[#e1bebe] font-sans text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full border border-[#fedada]/20 select-none">
                  Serene Member
                </span>
              )}
              <button 
                onClick={() => {
                  navigateTo(AppScreen.PREMIUM);
                  triggerToast("Exploring premium plans", "info");
                }}
                className={`w-10 h-10 flex items-center justify-center rounded-full transition-all relative ${isPremium ? "text-rose-500 bg-rose-50 border border-rose-100" : "text-stone-700 bg-white/50 border border-stone-200/30 hover:bg-white"}`}
                aria-label="Notifications / Subscriptions"
              >
                <Bell className="w-4 h-4" />
                {!isPremium && <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-rose-500 rounded-full border border-stone-100 animate-pulse"></span>}
              </button>
            </div>
          </header>
        )}

        {/* Dynamic Canvas Container */}
        <div className="flex-grow overflow-y-auto no-scrollbar pb-24 relative select-none">
          <AnimatePresence mode="wait">
            
            {/* SCREEN 1: WELCOME SCREEN */}
            {currentScreen === AppScreen.WELCOME && (
              <motion.div 
                key="welcome-pane"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.4 }}
                className="min-h-full flex flex-col justify-between items-center bg-stone-50 relative pb-12"
              >
                {/* Immersive Cover Image */}
                <div className="w-full h-[52%] relative overflow-hidden shadow-md">
                  <img 
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuCb2OSxAQIuJvCbTv_z4MBv1uwxFpCWvOo3nrjXoKZTS4EPktPIVomKa-Nj_hLDlgosl9XnKAuhaGxmetb1BVubho_-h9D0MwC1Hjl_IkQ7wYc3DzMr2haU-3Ti5xCEsyf2HibTKOe7WX3GrDpnV8ZLxdyua6jq6L45whn1GEGVmQ49zTKrfkKH6lnN9q3ljfRmBX0BumPBAZXiKKdNCF3g6RZIGde1uT4xvmCw4iqO4jsxSMHZscZal2rLfSt_G5syiwgjqFnj_8U"
                    alt="Boutique Motherhood Imagery" 
                    className="w-full h-full object-cover select-none pointer-events-none"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-stone-50 via-stone-50/10 to-transparent"></div>
                  
                  {/* Circular decorative brand tag */}
                  <div className="absolute top-6 left-6 z-10 bg-white/40 backdrop-blur-md w-10 h-10 rounded-full flex items-center justify-center border border-white/20 shadow-sm cursor-pointer" onClick={() => navigateTo(AppScreen.PREMIUM)}>
                    <Sparkles className="w-4 h-4 text-[#735858]" />
                  </div>
                </div>

                {/* Editorial Typography */}
                <div className="px-8 text-center max-w-sm mt-4 flex flex-col gap-3">
                  <h2 className="font-serif text-3xl font-bold text-stone-800 leading-tight">
                    Welcome to Parenting
                  </h2>
                  <p className="font-sans text-stone-500 text-xs md:text-sm leading-relaxed">
                    Expert pediatric advice and a luxury support community for your delicate journey through motherhood. Designed for the discerning parent.
                  </p>
                </div>

                {/* Call-to-action button */}
                <div className="w-full px-8 mt-5">
                  <button 
                    onClick={() => navigateTo(isAuthenticated ? AppScreen.HOME : AppScreen.SIGNUP)}
                    className="w-full bg-[#5f5d69] hover:bg-[#5f5d69]/90 text-white font-sans text-xs font-semibold uppercase tracking-[0.15em] py-4 rounded-full shadow-[0_8px_24px_rgba(95,93,105,0.25)] flex justify-center items-center gap-2 active:scale-95 transition-all outline-none"
                  >
                    <span>Get Started</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <p className="text-[10px] text-center text-stone-400 mt-4 leading-normal select-none uppercase tracking-widest font-sans">
                    MÈRE • MODERN LUXURY SANCTUARY
                  </p>
                </div>
              </motion.div>
            )}

            {/* SCREEN 2: SIGN UP / SECURE ACCESS */}
            {currentScreen === AppScreen.SIGNUP && (
              <motion.div 
                key="signup-pane"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="min-h-full flex flex-col justify-between p-8 bg-[#fdfbf7]"
              >
                <div className="w-full">
                  {/* Back arrow */}
                  <button 
                    onClick={() => navigateTo(AppScreen.WELCOME)}
                    className="w-10 h-10 rounded-full bg-white border border-stone-200/50 flex items-center justify-center hover:bg-stone-50 active:scale-95 transition-all outline-none"
                    aria-label="Back button"
                  >
                    <ArrowLeft className="w-4 h-4 text-stone-600" />
                  </button>
                </div>

                {/* Header Copy */}
                <div className="text-center md:text-left mt-6 flex flex-col gap-2">
                  <h2 className="font-serif text-2xl font-semibold text-stone-800 leading-tight mt-1">
                    {authMode === 'login' ? 'Welcome back' : 'Create your safe space'}
                  </h2>
                  <p className="font-sans text-stone-500 text-xs md:text-sm leading-relaxed">
                    {authMode === 'login' ? 'Sign in to your Velora account.' : 'Join our intimate community of modern mothers.'}
                  </p>
                </div>

                {/* Sign In / Create Account Toggle */}
                <div className="flex bg-stone-100 rounded-full p-1 mt-4 gap-1">
                  {(['login','register'] as const).map(m => (
                    <button key={m} type="button" onClick={() => { setAuthMode(m); setAuthError(''); }}
                      className={`flex-1 py-2.5 rounded-full font-sans text-xs font-bold uppercase tracking-widest transition-all outline-none ${authMode === m ? 'bg-[#735858] text-white shadow-sm' : 'text-stone-500 hover:text-stone-700'}`}>
                      {m === 'login' ? 'Sign In' : 'Create Account'}
                    </button>
                  ))}
                </div>

                {authError && (
                  <div className="mt-2 px-4 py-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 font-sans text-xs font-semibold">
                    {authError}
                  </div>
                )}

                {/* Form Elements */}
                <form onSubmit={handleCreateAccount} className="my-8 flex flex-col gap-4">
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] uppercase font-bold tracking-widest text-[#735858] pl-4" htmlFor="signup-email">
                      Email Address
                    </label>
                    <input 
                      id="signup-email"
                      type="email" 
                      placeholder="e.g. mama@domain.com"
                      value={authEmail}
                      onChange={(e) => setAuthEmail(e.target.value)}
                      className="w-full bg-white border border-stone-200/60 rounded-full px-6 py-4 text-xs font-medium text-stone-800 focus:outline-none focus:ring-1 focus:ring-rose-400 focus:border-rose-400 focus:bg-stone-50/50 transition-colors placeholder-stone-300"
                      required
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] uppercase font-bold tracking-widest text-[#735858] pl-4" htmlFor="signup-password">
                      Security Password
                    </label>
                    <input 
                      id="signup-password"
                      type="password" 
                      placeholder="Min. 8 characters"
                      value={authPassword}
                      onChange={(e) => setAuthPassword(e.target.value)}
                      className="w-full bg-white border border-stone-200/60 rounded-full px-6 py-4 text-xs font-medium text-stone-800 focus:outline-none focus:ring-1 focus:ring-rose-400 focus:border-rose-400 focus:bg-stone-50/50 transition-colors placeholder-stone-300"
                      required
                    />
                  </div>

                  <button 
                    type="submit"
                    className="w-full mt-2 bg-stone-700 hover:bg-stone-800 text-stone-50 font-sans text-xs font-semibold uppercase tracking-widest py-4 rounded-full shadow-lg flex justify-center items-center gap-2 active:scale-95 transition-all outline-none"
                    disabled={authLoading}
                  >
                    <span>{authLoading ? 'Please wait...' : authMode === 'login' ? 'Sign In' : 'Create Account'}</span>
                  </button>
                </form>

                {/* Secure certification footer */}
                <div className="flex flex-col items-center gap-4 text-center">
                  <div className="flex items-center justify-center gap-2 text-stone-400 text-[10px] font-sans font-medium uppercase tracking-widest">
                    <LockKeyhole className="w-3.5 h-3.5 text-stone-400" />
                    <span>Your data remains fully private & protected</span>
                  </div>

                  <button 
                    type="button"
                    onClick={() => {
                      setIsAuthenticated(true);
                      triggerToast("Continuing as demo...");
                      navigateTo(AppScreen.HOME);
                    }}
                    className="text-stone-400 text-xs underline hover:text-stone-600 transition-colors"
                  >
                    Skip to Demo Home
                  </button>
                </div>
              </motion.div>
            )}

            {/* SCREEN 3: ONBOARDING ("Tell us about your baby") */}
            {currentScreen === AppScreen.ONBOARDING && (
              <motion.div 
                key="onboarding-pane"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0 }}
                className="min-h-full flex flex-col justify-between p-8 bg-[#fdfbf7]"
              >
                <div className="w-full flex justify-between items-center">
                  <button 
                    onClick={() => navigateTo(AppScreen.SIGNUP)} 
                    className="w-10 h-10 rounded-full bg-white border border-stone-200/50 flex items-center justify-center hover:bg-stone-50 active:scale-95 transition-all outline-none"
                    aria-label="Back button"
                  >
                    <ArrowLeft className="w-4 h-4 text-stone-600" />
                  </button>
                  {/* Step indicators */}
                  <div className="flex gap-1.5">
                    <div className="w-6 h-1 rounded-full bg-stone-700"></div>
                    <div className="w-2.5 h-1 rounded-full bg-stone-200"></div>
                    <div className="w-2.5 h-1 rounded-full bg-stone-200"></div>
                  </div>
                </div>

                <div className="text-center mt-6 flex flex-col gap-2">
                  <h2 className="font-serif text-2xl font-semibold text-stone-800 leading-tight">
                    Tell us about your baby
                  </h2>
                  <p className="font-sans text-stone-500 text-xs leading-relaxed">
                    Add only what you feel comfortable sharing. This guides our tailored alerts.
                  </p>
                </div>

                {/* Form fields glassmorphic card */}
                <div className="bg-white/45 shadow-[0_10px_40px_rgba(184,181,195,0.1)] border border-rose-100/20 rounded-2xl p-6 flex flex-col gap-4 my-6">
                  
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] pl-4 uppercase font-bold tracking-widest text-[#735858]" htmlFor="onboarding-baby-name">
                      Baby Name
                    </label>
                    <input 
                      id="onboarding-baby-name"
                      type="text" 
                      placeholder="e.g. Leo"
                      value={babyInfo.name}
                      onChange={(e) => setBabyInfo({ ...babyInfo, name: e.target.value })}
                      className="w-full bg-stone-50 border border-stone-200/40 rounded-full px-5 py-3.5 text-xs text-stone-800 font-medium focus:ring-1 focus:ring-rose-400 focus:outline-none"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] pl-4 uppercase font-bold tracking-widest text-[#735858]" htmlFor="onboarding-birthdate">
                      Birth Date
                    </label>
                    <input 
                      id="onboarding-birthdate"
                      type="date"
                      value={babyInfo.birthDate}
                      onChange={(e) => setBabyInfo({ ...babyInfo, birthDate: e.target.value })}
                      className="w-full bg-stone-50 border border-stone-200/40 rounded-full px-5 py-3.5 text-xs text-stone-800 font-medium focus:ring-1 focus:ring-rose-400 focus:outline-none"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] pl-4 uppercase font-bold tracking-widest text-[#735858]" htmlFor="onboarding-weight">
                      Weight (optional)
                    </label>
                    <div className="relative flex items-center">
                      <input 
                        id="onboarding-weight"
                        type="number" 
                        step="0.1" 
                        placeholder="0.0"
                        value={babyInfo.weight}
                        onChange={(e) => setBabyInfo({ ...babyInfo, weight: e.target.value })}
                        className="w-full bg-stone-50 border border-stone-200/40 rounded-full pl-5 pr-12 py-3.5 text-xs text-stone-800 font-medium focus:ring-1 focus:ring-rose-400 focus:outline-none"
                      />
                      <span className="absolute right-5 text-[10px] uppercase font-bold text-stone-400 tracking-wider">lbs</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-center gap-2 text-stone-500 font-serif italic text-xs mb-4">
                  <Heart className="w-4 h-4 text-rose-400 fill-rose-300" />
                  <span>Share securely with pediatricians anytime</span>
                </div>

                <button 
                  onClick={handleOnboardingSubmit}
                  disabled={authLoading}
                  className="w-full bg-stone-700 hover:bg-stone-800 text-stone-50 font-sans text-xs font-semibold uppercase tracking-widest py-4 px-8 rounded-full shadow-md flex justify-center items-center gap-2 active:scale-95 transition-all outline-none disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <span>{authLoading ? 'Saving...' : 'Continue'}</span>
                  {!authLoading && <ArrowRight className="w-4 h-4" />}
                </button>
              </motion.div>
            )}

            {/* SCREEN 4: HOME SCREEN (DASHBOARD) */}
            {currentScreen === AppScreen.HOME && (
              <motion.div 
                key="home-pane"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="px-6 py-4 flex flex-col gap-6"
              >
                {/* Visual Header / Greeting */}
                <div className="flex flex-col gap-1">
                  <h2 className="font-serif text-2xl font-bold text-stone-800 leading-none">
                    Good morning, Mom
                  </h2>
                  <p className="font-sans italic text-stone-400 text-xs md:text-sm">
                    {"\"The simplest moments are often the most beautiful.\""}
                  </p>
                </div>

                {/* Dynamic Affirmation glass-card */}
                <div className="bg-gradient-to-br from-rose-100/10 to-amber-100/5 glass-card rounded-2xl p-6 text-center shadow-sm relative overflow-hidden transition-all duration-300">
                  <button 
                    onClick={cycleAffirmation}
                    className="absolute top-3 right-3 text-stone-400 hover:text-stone-700 active:rotate-180 transition-transform duration-500 flex items-center gap-1.5 outline-none"
                    aria-label="New Affirmation"
                  >
                    <span className="text-[10px] tracking-wider uppercase font-semibold font-sans hidden sm:inline">Refresh</span>
                    <RefreshCw className="w-3.5 h-3.5" />
                  </button>

                  <div className="flex flex-col items-center gap-2.5">
                    <Heart className="w-4 h-4 text-rose-400/80 fill-rose-300/40" />
                    <p className="font-serif italic text-sm md:text-base text-stone-700 leading-relaxed max-w-xs transition-opacity font-medium">
                      {"\""}{INITIAL_AFFIRMATIONS[affirmationIndex]}{"\""}
                    </p>
                    <p className="font-sans text-[10px] text-stone-400 font-semibold uppercase tracking-[0.15em] mt-1 select-none">
                      Daily Affirmation
                    </p>
                  </div>
                </div>

                {/* Grid Layout of Featured baby info + Gentle Mode switch */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
                  
                  {/* Left Column: Baby Card */}
                  <div className="md:col-span-8 bg-stone-50 rounded-2xl border border-stone-200/20 max-h-[380px] h-[280px] relative overflow-hidden flex flex-col justify-end p-5 shadow-sm group">
                    <img 
                      src="https://lh3.googleusercontent.com/aida-public/AB6AXuB4UXow-A-Xsm1zTS9lcZwQ-Pj8TDth2QkvzeUbys6HjcpETgPF3LdjGydWGKV3wx4c1ufk5j7aEORk3s4oSv_bZIHWoezsWLVQmBs2Ybb9FOQNzYqtz3UbBaah9SFjfMpbqWGfLayC5pRZd10nHi4w5h1u1e1o8DFTKGBmn5x3pNCrp96YVlNQ3GLcUAevsO14G1U6A4pPhulrrY8Rhj7zZZbl74LTDUphkFwRATzrmc74tEJ9MIIDeskJmvJXY574DLTIsS6VV2U" 
                      alt="Baby sleeping wrapped in cashmere" 
                      className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-stone-800/10 mix-blend-multiply"></div>
                    <div className="absolute inset-0 bg-gradient-to-t from-stone-900/60 via-stone-900/10 to-transparent"></div>

                    <div className="relative z-10 bg-white/20 backdrop-blur-md p-4 rounded-xl border border-white/20 inline-block w-fit shadow-md flex flex-col gap-0.5">
                      <h3 className="font-serif text-lg font-bold text-[#faf5f2]">
                        Baby {babyInfo.name || "Leo"}
                      </h3>
                      <p className="font-sans text-[10px] text-[#faf5f2]/90 tracking-widest uppercase font-semibold">
                        4 Months &bull; {isSleepTracking ? "Resting" : "Active"} {isSleepTracking && `since ${formatTime(sleepSeconds)}`}
                      </p>
                    </div>
                  </div>

                  {/* Right Column: Mode Sidebar */}
                  <div className="md:col-span-4 bg-stone-50 rounded-2xl border border-stone-200/25 p-5 flex flex-col justify-between shadow-sm">
                    <div className="flex flex-col gap-2">
                      <div className="flex justify-between items-center">
                        <span className="font-sans text-[10px] text-stone-500 font-bold uppercase tracking-widest select-none">
                          Gentle Mode
                        </span>
                        
                        {/* iOS Custom Aesthetic Switch toggle */}
                        <button 
                          onClick={async () => {
                          const v = !settings.gentleMode;
                          setSettings({ ...settings, gentleMode: v });
                          if (api.isLoggedIn()) try { await api.gentleMode(v); } catch {}
                        }}
                          className={`w-12 h-6.5 rounded-full p-0.5 transition-colors duration-400 outline-none ${settings.gentleMode ? "bg-[#735858]" : "bg-stone-200"}`}
                          aria-label="Gentle Mode Toggle"
                        >
                          <div className={`w-5.5 h-5.5 bg-white rounded-full shadow-sm transform transition-transform duration-400 ${settings.gentleMode ? "translate-x-5.5" : "translate-x-0"}`} />
                        </button>
                      </div>

                      <p className="font-sans text-stone-500 text-xs leading-normal">
                        Mutes alerts and triggers soft-glow lighting settings for premium late-night nursery care.
                      </p>
                    </div>

                    <div className="flex flex-col gap-2.5 mt-4">
                      {isSleepTracking ? (
                        <button 
                          onClick={() => toggleSleepTracking(false)}
                          className="w-full py-3.5 bg-orange-100 hover:bg-orange-200 text-[#735858] border border-orange-200/50 rounded-full font-sans text-[10px] font-bold uppercase tracking-widest transform active:scale-95 transition-all outline-none"
                        >
                          Pause Sleep Interval
                        </button>
                      ) : (
                        <button 
                          onClick={() => {
                            navigateTo(AppScreen.TRACKER);
                            setIsSleepTracking(true);
                            triggerToast("Sleep tracking initialized", "info");
                          }}
                          className="w-full py-3.5 bg-[#735858] text-white hover:bg-[#735858]/90 rounded-full font-sans text-[10px] font-bold uppercase tracking-widest transform active:scale-95 transition-all outline-none"
                        >
                          Start Tracking
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Quick Actions bento grid */}
                <div className="flex flex-col gap-3">
                  <div className="flex justify-between items-center">
                    <h3 className="font-serif text-base font-semibold text-stone-800">
                      Daily Essentials
                    </h3>
                    <button 
                      onClick={() => navigateTo(AppScreen.TRACKER)} 
                      className="text-[#735858] text-[10px] uppercase font-bold tracking-widest hover:underline transition-all"
                    >
                      Log Custom Feed
                    </button>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
                    {/* Log custom stats components */}
                    <button 
                      onClick={() => navigateTo(AppScreen.TRACKER)} 
                      className="glass-card flex flex-col items-center justify-center p-4 h-24 rounded-2xl group active:scale-95 hover:shadow-md transition-all outline-none"
                    >
                      <Coffee className="w-5 h-5 text-stone-400 group-hover:text-[#735858] transition-colors mb-2" />
                      <span className="font-sans text-[10px] font-bold uppercase tracking-widest text-stone-600">Feeding</span>
                    </button>

                    <button 
                      onClick={() => navigateTo(AppScreen.TRACKER)} 
                      className="glass-card flex flex-col items-center justify-center p-4 h-24 rounded-2xl group active:scale-95 hover:shadow-md transition-all outline-none"
                    >
                      <Moon className="w-5 h-5 text-stone-400 group-hover:text-[#735858] transition-colors mb-2" />
                      <span className="font-sans text-[10px] font-bold uppercase tracking-widest text-stone-600">Sleep</span>
                    </button>

                    <button 
                      onClick={() => handleQuickLog("diaper")} 
                      className="glass-card flex flex-col items-center justify-center p-4 h-24 rounded-2xl group active:scale-95 hover:shadow-md transition-all outline-none"
                    >
                      <Baby className="w-5 h-5 text-stone-400 group-hover:text-[#735858] transition-colors mb-2" />
                      <span className="font-sans text-[10px] font-bold uppercase tracking-widest text-stone-600">Diaper</span>
                    </button>

                    <button 
                      onClick={() => handleQuickLog("weight")} 
                      className="glass-card flex flex-col items-center justify-center p-4 h-24 rounded-2xl group active:scale-95 hover:shadow-md transition-all outline-none"
                    >
                      <Ruler className="w-5 h-5 text-stone-400 group-hover:text-[#735858] transition-colors mb-2" />
                      <span className="font-sans text-[10px] font-bold uppercase tracking-widest text-stone-600">Weight</span>
                    </button>

                    <button 
                      onClick={() => handleQuickLog("notes")} 
                      className="glass-card flex flex-col items-center justify-center p-4 h-24 rounded-2xl group active:scale-95 hover:shadow-md transition-all col-span-2 sm:col-span-1 outline-none"
                    >
                      <FileText className="w-5 h-5 text-stone-400 group-hover:text-[#735858] transition-colors mb-2" />
                      <span className="font-sans text-[10px] font-bold uppercase tracking-widest text-stone-600">Notes</span>
                    </button>
                  </div>
                </div>

                {/* Recent Activities Lists */}
                <div className="flex flex-col gap-3">
                  <h3 className="font-serif text-base font-semibold text-stone-800">
                    Quiet Moments
                  </h3>

                  <div className="flex flex-col border-t border-rose-100/10">
                    {activities.map((act) => (
                      <div 
                        key={act.id} 
                        className="py-4 flex items-center justify-between border-b border-rose-100/10 hover:bg-white/30 transition-all px-1.5 gap-4"
                      >
                        <div className="flex items-start gap-4">
                          <span className="text-[#735858]/60 font-sans text-xs font-semibold whitespace-nowrap mt-0.5">
                            {act.time}
                          </span>
                          <div className="flex flex-col gap-0.5">
                            <p className="font-sans text-xs font-semibold text-stone-800">
                              {act.title}
                            </p>
                            <p className="font-sans text-[11px] text-stone-500 max-w-xs">
                              {act.description}
                            </p>
                          </div>
                        </div>
                        <button 
                          onClick={() => {
                            setActivities(activities.filter((a) => a.id !== act.id));
                            triggerToast("Pediatric log removed");
                          }}
                          className="text-stone-300 hover:text-rose-500 p-1 rounded-full hover:bg-stone-100 active:scale-95 transition-all outline-none"
                          title="Delete Log"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {/* SCREEN 5: TRACKING SCREEN (DAILY RITUALS) */}
            {currentScreen === AppScreen.TRACKER && (
              <motion.div 
                key="tracker-pane"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="px-6 py-4 flex flex-col gap-6"
              >
                <div className="text-center pt-2 flex flex-col gap-1">
                  <h2 className="font-serif text-2xl font-bold text-stone-800 leading-none">
                    Daily Rituals
                  </h2>
                  <p className="font-sans italic text-stone-400 text-xs">
                    A serene overview of your little one{"'"}s growth
                  </p>
                </div>

                {/* Sleep Timer Section */}
                <div className="glass-card rounded-2xl p-6 text-center flex flex-col gap-5 shadow-sm">
                  <div className="flex justify-between items-center border-b border-rose-100/10 pb-3">
                    <h3 className="font-serif text-sm font-semibold text-[#735858]">Sleep Timer</h3>
                    <Moon className="w-4 h-4 text-[#735858]/40" />
                  </div>

                  {/* Circular timer representation */}
                  <div className="relative w-48 h-48 mx-auto flex items-center justify-center">
                    <svg className="absolute w-full h-full rotate-[-90deg]">
                      <circle 
                        cx="96" 
                        cy="96" 
                        r="80" 
                        className="stroke-stone-100 fill-none"
                        strokeWidth="3.5"
                      />
                      <circle 
                        cx="96" 
                        cy="96" 
                        r="80" 
                        className="stroke-[#735858] fill-none transition-all duration-1000"
                        strokeWidth="3.5"
                        strokeDasharray={2 * Math.PI * 80}
                        strokeDashoffset={2 * Math.PI * 80 * (isSleepTracking ? 0.35 : 0.65)}
                      />
                    </svg>

                    <div className="flex flex-col items-center z-10">
                      <span className="font-serif text-2xl font-bold text-stone-800 tracking-tighter">
                        {formatTime(sleepSeconds)}
                      </span>
                      <span className="font-sans text-[9px] uppercase font-bold tracking-widest text-[#735858]/60 mt-0.5">
                        Duration
                      </span>
                    </div>
                  </div>

                  {/* Play & Pause Action Pill Buttons */}
                  <div className="flex justify-center gap-3">
                    <button 
                      onClick={() => toggleSleepTracking(false)}
                      className="glass-card px-6 py-2.5 rounded-full font-sans text-[10px] font-bold text-stone-600 uppercase tracking-widest hover:opacity-80 active:scale-95 transition-all outline-none border-none"
                    >
                      Pause
                    </button>
                    <button 
                      onClick={() => toggleSleepTracking(true)}
                      className="bg-[#735858] text-[#faf5f2] px-6 py-2.5 rounded-full font-sans text-[10px] font-bold uppercase tracking-widest hover:opacity-90 active:scale-95 transition-all outline-none shadow-md"
                    >
                      Resume
                    </button>
                  </div>
                </div>

                {/* Feeding Form Logic Container */}
                <div className="flex flex-col gap-4">
                  <div className="flex items-center gap-4">
                    <div className="h-px flex-1 bg-[#735858]/10" />
                    <h3 className="font-serif text-sm font-semibold text-[#735858]">Feeding Details</h3>
                    <div className="h-px flex-1 bg-[#735858]/10" />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Method Selector */}
                    <div className="glass-card rounded-2xl p-5 flex flex-col gap-3 shadow-xs">
                      <p className="font-sans text-[9px] font-bold uppercase tracking-widest text-stone-500">
                        Feeding Method
                      </p>
                      <div className="flex gap-1.5 p-1 bg-stone-100/50 rounded-full border border-stone-200/20">
                        {(["Breast", "Formula", "Mixed"] as const).map((method) => (
                          <button
                            key={method}
                            onClick={() => setFeedingMethod(method)}
                            className={`flex-1 py-2 rounded-full text-center font-sans text-[11px] font-bold transition-all outline-none ${feedingMethod === method ? "bg-[#735858] text-white shadow-xs" : "hover:bg-amber-100/30 text-stone-600"}`}
                          >
                            {method}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Amount Input ml */}
                    <div className="glass-card rounded-2xl p-5 flex flex-col gap-3 shadow-xs">
                      <label className="font-sans text-[9px] font-bold uppercase tracking-widest text-stone-500" htmlFor="feeding-amount-input">
                        Amount (ml)
                      </label>
                      <div className="relative">
                        <input 
                          id="feeding-amount-input"
                          type="number" 
                          value={feedingAmount}
                          step="10"
                          onChange={(e) => setFeedingAmount(parseInt(e.target.value) || 0)}
                          className="w-full bg-transparent border-b-2 border-stone-200 focus:border-[#735858] text-md font-bold px-0 py-1.5 focus:outline-none transition-colors"
                        />
                        <span className="absolute right-0 bottom-2 text-[#735858]/50 uppercase tracking-widest font-sans text-[10px] font-semibold">
                          ML
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Formula specifications */}
                  <div className="glass-card rounded-2xl p-5 flex flex-col gap-3 shadow-xs">
                    <p className="font-sans text-[9px] font-bold uppercase tracking-widest text-stone-500">
                      Formula Brand / Milk type
                    </p>

                    <div className="relative">
                      <div 
                        onClick={() => setShowFormulaDropdown(!showFormulaDropdown)}
                        className="flex items-center justify-between border border-stone-200 rounded-xl px-4 py-3 cursor-pointer bg-white"
                      >
                        <span className="text-xs font-semibold text-stone-700">{formulaBrand}</span>
                        <ChevronRight className="w-3.5 h-3.5 text-stone-400 rotate-90" />
                      </div>

                      {showFormulaDropdown && (
                        <div className="absolute top-13 left-0 w-full bg-white border border-stone-200 rounded-xl shadow-lg p-2 z-10 flex flex-col gap-1 max-h-40 overflow-y-auto no-scrollbar">
                          {["Organic A2 Whole Milk", "Lactose-Free Soy Milk", "Hypoallergenic Hydrolyzed", "Boutique Goat Milk Option", "Goat Lac Baby Special"].map((brand) => (
                            <button
                              key={brand}
                              onClick={() => {
                                setFormulaBrand(brand);
                                setShowFormulaDropdown(false);
                              }}
                              className="w-full text-left p-2.5 hover:bg-stone-50 rounded-lg text-xs font-medium text-stone-700 transition-colors outline-none"
                            >
                              {brand}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Quick Formula Selection Subtags */}
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {FORMULA_TAGS.map((tag) => (
                        <button
                          key={tag}
                          onClick={() => setExtraFormulaNotes(tag)}
                          className={`px-3 py-1 text-[10px] font-semibold rounded-full border transition-all ${extraFormulaNotes === tag ? "bg-rose-50 border-rose-200 text-rose-700 font-bold" : "bg-white border-stone-200/60 text-stone-500"}`}
                        >
                          {tag}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Log action CTA */}
                  <button 
                    onClick={logFeedSession}
                    className="w-full bg-[#735858] hover:bg-[#735858]/90 text-[#faf5f2] py-4 rounded-full font-sans text-xs font-semibold uppercase tracking-widest shadow-md transition-all active:scale-[0.98] outline-none"
                  >
                    Log Feeding Session
                  </button>
                </div>

                {/* Dashboard Insights Sub-Summary */}
                <div className="flex flex-col gap-3 pb-8">
                  <h3 className="font-serif text-base font-semibold text-stone-800">
                    Daily Insights Hub
                  </h3>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="glass-card p-4 rounded-2xl flex flex-col justify-between h-28 hover:shadow-md transition-all">
                      <span style={{fontSize:20}}>💧</span>
                      <div>
                        <p className="text-[10px] uppercase tracking-wide font-bold text-stone-400">Hydration</p>
                        <p className="font-serif text-base font-bold text-[#735858]">850 ml</p>
                      </div>
                    </div>

                    <div className="glass-card p-4 rounded-2xl flex flex-col justify-between h-28 border-l-4 border-l-rose-200 hover:shadow-md transition-all">
                      <span style={{fontSize:20}}>⏱️</span>
                      <div>
                        <p className="text-[10px] uppercase tracking-wide font-bold text-stone-400">Avg Nap</p>
                        <p className="font-serif text-base font-bold text-[#735858]">1h 15m</p>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* SCREEN 6: COMMUNITY SCREEN */}
            {currentScreen === AppScreen.COMMUNITY && (
              <motion.div 
                key="community-pane"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="px-6 py-4 flex flex-col gap-6"
              >
                <div className="flex flex-col gap-1.5 pt-2">
                  <h2 className="font-serif text-2xl italic font-bold text-[#735858] leading-none">
                    Community
                  </h2>
                  <p className="font-sans text-xs text-stone-500">
                    Connect, share and grow with mothers worldwide.
                  </p>
                </div>

                {/* Category filters */}
                <div className="flex gap-2 overflow-x-auto no-scrollbar py-1">
                  {["All", "New Moms", "Support Groups", "Feeding", "Mindfulness"].map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setCommunityCategory(cat)}
                      className={`px-4.5 py-2.5 rounded-full font-sans text-xs font-semibold whitespace-nowrap tracking-wide border transition-all truncate outline-none ${communityCategory === cat ? "bg-[#fcd7d7]/65 border-[#735858]/30 text-rose-900 font-bold" : "bg-white border-stone-200/50 text-stone-600 hover:border-stone-300"}`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                {/* Story Rails */}
                <div className="flex gap-4 overflow-x-auto no-scrollbar py-2 border-y border-stone-100/10">
                  <div className="flex flex-col items-center gap-1.5 shrink-0 select-none">
                    <button 
                      onClick={() => triggerToast("Camera Simulator: capture moment", "info")}
                      className="w-14 h-14 rounded-full border-2 border-dashed border-rose-300/60 bg-white hover:bg-stone-50 transition-colors flex items-center justify-center outline-none active:scale-95"
                    >
                      <Plus className="w-5 h-5 text-rose-500" />
                    </button>
                    <span className="text-[10px] text-stone-500 font-medium">My Moment</span>
                  </div>

                  {/* Elena story */}
                  <div className="flex flex-col items-center gap-1.5 shrink-0 select-none">
                    <button className="w-14 h-14 rounded-full p-0.5 border-2 border-[#735858] shrink-0 outline-none active:scale-95 transition-all">
                      <img 
                        src="https://lh3.googleusercontent.com/aida-public/AB6AXuBopZKxd1H7Z5ms_ay76MqHyaoqx_8mqnRZY7HPhpSrDy5RMG3owMWz39ih0kcuHN9edW1w9thzb-m3a9z6btZzFOmAcXuNIVwaaZjME4gSyuA2d3wt30Vy80WzDuFwDL8DVul79Ny2wHjvXYv51qgmIsUvexb2cCTTgCb9NQ0Do4yGXuIjbaJuQQ6-HTB9Y4sE2hrupavJZLL-Ol8CLPBxxyaPE_lRiT4lRSSbskc3h-Fwvaa3EQVmaNRd7X1UyKprHItrmfXj5Xc" 
                        alt="Elena profile" 
                        className="w-full h-full rounded-full object-cover shrink-0 select-none pointer-events-none"
                      />
                    </button>
                    <span className="text-[10px] text-stone-500 font-medium font-sans">Elena</span>
                  </div>

                  {/* Sarah story */}
                  <div className="flex flex-col items-center gap-1.5 shrink-0 select-none">
                    <button className="w-14 h-14 rounded-full p-0.5 border border-stone-200 shrink-0 bg-rose-200/40 text-stone-700 flex items-center justify-center font-bold text-xs select-none">
                      SJ
                    </button>
                    <span className="text-[10px] text-stone-500 font-medium font-sans">Sarah</span>
                  </div>

                  {/* Chloe story */}
                  <div className="flex flex-col items-center gap-1.5 shrink-0 select-none">
                    <button className="w-14 h-14 rounded-full p-0.5 border border-stone-200 shrink-0 bg-stone-200 text-stone-600 flex items-center justify-center font-bold text-xs select-none">
                      C
                    </button>
                    <span className="text-[10px] text-stone-500 font-medium font-sans">Chloe</span>
                  </div>
                </div>

                {/* Main feed list */}
                <div className="flex flex-col gap-6">
                  {communityPosts
                    .filter((p) => communityCategory === "All" || p.category === communityCategory)
                    .map((post) => (
                      <article 
                        key={post.id} 
                        className="glass-card rounded-2xl overflow-hidden shadow-xs hover:-translate-y-1 transition-all duration-300"
                      >
                        {/* Elegant nursery attachment photo */}
                        {post.imageUrl && (
                          <div className="aspect-[4/3] w-full relative overflow-hidden bg-stone-100">
                            <img 
                              src={post.imageUrl} 
                              alt="Post graphic representation" 
                              className="w-full h-full object-cover select-none pointer-events-none"
                              loading="lazy"
                            />
                            <div className="absolute top-4 left-4 z-10">
                              <span className="bg-white/80 backdrop-blur-md px-3.5 py-1.5 rounded-full text-[9px] font-bold uppercase tracking-widest text-[#735858]">
                                EDITOR{"'"}S PICK
                              </span>
                            </div>
                          </div>
                        )}

                        <div className="p-5 flex flex-col gap-4">
                          <div className="flex items-center gap-3">
                            {post.avatarUrl ? (
                              <img 
                                src={post.avatarUrl} 
                                alt={post.author} 
                                className="w-9 h-9 rounded-full object-cover shrink-0 select-none pointer-events-none"
                              />
                            ) : (
                              <div className="w-9 h-9 rounded-full bg-[#fcd7d7] text-rose-800 font-bold text-xs flex items-center justify-center shrink-0">
                                {post.author.charAt(0)}
                              </div>
                            )}

                            <div className="flex-1">
                              <div className="flex items-center gap-2">
                                <span className="font-sans text-xs font-bold text-stone-800">{post.author}</span>
                                <span className="text-stone-300 text-[10px]">•</span>
                                <button 
                                  onClick={() => triggerToast(`Following ${post.author}`)}
                                  className="text-[10px] uppercase font-bold tracking-widest text-[#735858] hover:underline"
                                >
                                  Follow
                                </button>
                              </div>
                              <span className="text-[10px] text-stone-400 font-medium">{post.timeAgo}</span>
                            </div>
                          </div>

                          <div className="flex flex-col gap-1.5">
                            <h3 className="font-serif text-sm md:text-base font-semibold text-stone-800 leading-snug">
                              {post.title}
                            </h3>
                            <p className="font-sans text-xs text-stone-600 leading-relaxed font-normal">
                              {post.content}
                            </p>
                          </div>

                          {/* Post Tag chips */}
                          <div className="flex gap-1.5">
                            {post.tags.map((tag) => (
                              <span 
                                key={tag} 
                                className="bg-[#faf5f2]/40 border border-stone-200/30 px-3 py-1 rounded-full text-xs"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>

                          {/* Post interactions / counters bar */}
                          <div className="flex items-center justify-between border-t border-rose-100/10 pt-3.5">
                            <div className="flex gap-5">
                              <button 
                                onClick={() => toggleLikePost(post.id)}
                                className="flex items-center gap-1 text-[#735858] hover:text-[#735858]/80 transition-all outline-none"
                              >
                                <Heart className={`w-4 h-4 ${post.isLikedByUser ? "fill-rose-500 text-rose-500" : "text-stone-400"}`} />
                                <span className="text-[11px] font-bold">{post.likes}</span>
                              </button>

                              <button 
                                onClick={() => triggerToast("Discussion comments drawer simulated")}
                                className="flex items-center gap-1 text-stone-400 hover:text-stone-600 transition-all outline-none"
                              >
                                <MessageCircle className="w-4 h-4" />
                                <span className="text-[11px] font-semibold">{post.commentsCount}</span>
                              </button>
                            </div>

                            <button 
                              onClick={() => toggleBookmarkPost(post.id)}
                              className="text-stone-400 hover:text-[#735858] transition-all outline-none"
                              aria-label="Bookmark post"
                            >
                              <Bookmark className={`w-4 h-4 ${post.isBookmarkedByUser ? "fill-stone-800 text-stone-800 font-bold" : ""}`} />
                            </button>
                          </div>
                        </div>
                      </article>
                    ))}

                  {/* Village Trending topics */}
                  <article className="bg-[#fcd7d7]/20 rounded-2xl p-5 border border-none shadow-sm flex flex-col gap-3">
                    <div className="flex items-center gap-2 mb-1">
                      <TrendingUp className="w-4 h-4 text-stone-700" />
                      <h3 className="font-serif text-sm font-semibold text-stone-850">
                        Trending in the Village
                      </h3>
                    </div>

                    <div className="flex flex-col gap-2">
                      <div className="bg-white/60 p-3.5 rounded-xl flex justify-between items-center hover:bg-white/80 transition-colors cursor-pointer" onClick={() => { setCommunityCategory("New Moms"); triggerToast("Filtering #FourthTrimester", "info"); }}>
                        <span className="font-sans text-xs font-bold text-stone-750">#FourthTrimester</span>
                        <span className="text-[10px] text-stone-400 font-semibold uppercase">1.2k moments</span>
                      </div>

                      <div className="bg-white/60 p-3.5 rounded-xl flex justify-between items-center hover:bg-white/80 transition-colors cursor-pointer" onClick={() => { setCommunityCategory("Support Groups"); triggerToast("Filtering #NurseryInspo", "info"); }}>
                        <span className="font-sans text-xs font-bold text-stone-750">#NurseryInspo</span>
                        <span className="text-[10px] text-stone-400 font-semibold uppercase">856 moments</span>
                      </div>
                    </div>
                  </article>

                  {/* Doctor Ready Health notes summary tool */}
                  <article className="glass-card rounded-2xl p-5 border-l-4 border-l-rose-300">
                    <div className="flex items-center justify-between mb-3">
                      <span className="font-sans text-[10px] text-stone-400 font-bold uppercase tracking-widest pl-1">
                        Your Health Hub
                      </span>
                      <BriefcaseMedical className="w-4 h-4 text-[#735858]/80" />
                    </div>

                    <h3 className="font-serif text-sm font-semibold text-stone-800 mb-1.5">
                      Doctor-Ready Notes
                    </h3>
                    <p className="font-sans text-xs text-stone-500 leading-relaxed mb-4">
                      Instantly compile sleep tracking intervals, feed volumes, and logs into a beautifully structured, printable summary for your next pediatrician appointment.
                    </p>

                    <div className="flex gap-3">
                      <button 
                        onClick={() => triggerToast("Compiling pediatric summary...")}
                        className="bg-stone-100 hover:bg-stone-200 text-stone-800 font-sans text-[10px] font-bold uppercase tracking-widest px-4 py-3 rounded-full flex items-center gap-1 outline-none transition-all shadow-xs"
                      >
                        <Share2 className="w-3.5 h-3.5 text-stone-500" />
                        <span>Export Summary</span>
                      </button>
                    </div>
                  </article>
                </div>
              </motion.div>
            )}

            {/* SCREEN 7: SANCTUARY (SETTINGS) */}
            {currentScreen === AppScreen.SANCTUARY && (
              <motion.div 
                key="sanctuary-pane"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0 }}
                className="px-6 py-4 flex flex-col gap-6"
              >
                <div className="text-center pt-2 flex flex-col gap-1.5">
                  <h2 className="font-serif text-2xl font-bold text-stone-830 leading-none">
                    Sanctuary
                  </h2>
                  <p className="font-sans text-xs text-stone-500 leading-normal">
                    Curate your digital environment. A space designed to soothe, simplify, and support your well-being.
                  </p>
                </div>

                {/* Gentle Mode rule block */}
                <div className="glass-card rounded-2xl p-5 flex flex-col gap-4">
                  <div className="flex justify-between items-start">
                    <div className="flex-1 flex flex-col gap-1">
                      <h3 className="font-serif text-sm font-semibold text-[#735858] flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-rose-400" />
                        Gentle Mode
                      </h3>
                      <p className="font-sans text-xs text-stone-500 leading-normal pr-4">
                        Balances app interface visuals, disables advanced raw analytical numbers, and uses soft-glow tones for midnight checkins.
                      </p>
                    </div>

                    <button 
                      onClick={() => setSettings({ ...settings, gentleMode: !settings.gentleMode })}
                      className={`w-11 h-6.5 rounded-full p-0.5 transition-colors duration-400 outline-none shrink-0 ${settings.gentleMode ? "bg-[#735858]" : "bg-stone-200"}`}
                      aria-label="Gentle Mode Toggle Settings"
                    >
                      <div className={`w-5.5 h-5.5 bg-white rounded-full shadow-sm transform transition-transform duration-400 ${settings.gentleMode ? "translate-x-4.5" : "translate-x-0"}`} />
                    </button>
                  </div>
                </div>

                {/* Slider for alert softness */}
                <div className="glass-card rounded-2xl p-5 flex flex-col gap-3">
                  <div className="flex items-center gap-1.5 text-stone-700">
                    <Bell className="w-4 h-4 text-[#735858]" />
                    <h3 className="font-serif text-sm font-semibold">Ambient Alerts</h3>
                  </div>
                  <p className="font-sans text-xs text-stone-500 leading-normal">
                    Set notifications volume. Soft glow pulses instead of standard intrusive buzzing.
                  </p>

                  <div className="pt-2">
                    <input 
                      id="alert-softness-slider"
                      type="range" 
                      min="1" 
                      max="3" 
                      value={settings.alertLevel === "Whisper" ? 1 : settings.alertLevel === "Soft Glow" ? 2 : 3}
                      onChange={(e) => {
                        const val = parseInt(e.target.value);
                        setSettings({
                          ...settings,
                          alertLevel: val === 1 ? "Whisper" : val === 2 ? "Soft Glow" : "Standard"
                        });
                        triggerToast(`Alert soft-glow: ${val === 1 ? "Whisper" : val === 2 ? "Soft Glow" : "Standard"}`, "info");
                      }}
                      className="w-fullaccent-rose-500 bg-stone-100 rounded-full h-1 md:h-1.5 focus:outline-none cursor-pointer"
                    />
                    <div className="flex justify-between text-[10px] font-bold text-stone-400 uppercase tracking-widest mt-1.5">
                      <span>Whisper</span>
                      <span className="text-stone-700">Soft Glow</span>
                      <span>Standard</span>
                    </div>
                  </div>
                </div>

                {/* Sanctuary quiet hours inputs */}
                <div className="glass-card rounded-2xl p-5 flex flex-col gap-3">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-4 h-4 text-[#735858]" />
                      <h3 className="font-serif text-sm font-semibold">Sanctuary Time</h3>
                    </div>

                    <button 
                      onClick={() => setSettings({ ...settings, sanctuaryTime: !settings.sanctuaryTime })}
                      className={`w-11 h-6.5 rounded-full p-0.5 transition-colors duration-400 outline-none shrink-0 ${settings.sanctuaryTime ? "bg-[#735858]" : "bg-stone-200"}`}
                      aria-label="Sanctuary Time Toggle Settings"
                    >
                      <div className={`w-5.5 h-5.5 bg-white rounded-full shadow-sm transform transition-transform duration-400 ${settings.sanctuaryTime ? "translate-x-4.5" : "translate-x-0"}`} />
                    </button>
                  </div>
                  <p className="font-sans text-xs text-stone-500 leading-normal">
                    Silences telemetry feeds and only permits essential wellness checkin reminders during personal rest.
                  </p>

                  <div className="flex gap-3 pt-2">
                    <div className="flex-1 bg-stone-50 border border-stone-200/50 p-2.5 rounded-xl flex flex-col gap-0.5">
                      <span className="text-[9px] uppercase tracking-wider font-bold text-stone-400">From</span>
                      <input 
                        type="text" 
                        value={settings.fromTime} 
                        onChange={(e) => setSettings({ ...settings, fromTime: e.target.value })}
                        className="text-stone-700 text-xs font-semibold bg-transparent border-none p-0 outline-none focus:ring-0" 
                      />
                    </div>

                    <div className="flex-1 bg-stone-50 border border-stone-200/50 p-2.5 rounded-xl flex flex-col gap-0.5">
                      <span className="text-[9px] uppercase tracking-wider font-bold text-stone-400">To</span>
                      <input 
                        type="text" 
                        value={settings.toTime} 
                        onChange={(e) => setSettings({ ...settings, toTime: e.target.value })}
                        className="text-stone-700 text-xs font-semibold bg-transparent border-none p-0 outline-none focus:ring-0" 
                      />
                    </div>
                  </div>
                </div>

                {/* Advanced metrics toggles */}
                <div className="glass-card rounded-2xl p-5 flex flex-col gap-4">
                  <div className="flex items-center gap-1.5 text-[#735858]">
                    <EyeOff className="w-4 h-4 text-[#735858]" />
                    <h3 className="font-serif text-sm font-semibold">Visual Serenity</h3>
                  </div>

                  <div className="flex items-center justify-between border-b border-rose-100/10 pb-3">
                    <div className="flex flex-col">
                      <span className="text-xs font-bold text-stone-750">Hide Advanced Metrics</span>
                      <span className="text-[10px] text-stone-400 font-medium">Focus on the big picture, hide raw integers</span>
                    </div>

                    <button 
                      onClick={() => setSettings({ ...settings, hideAdvancedMetrics: !settings.hideAdvancedMetrics })}
                      className={`w-9 h-5 rounded-full p-0.5 transition-colors duration-400 outline-none shrink-0 ${settings.hideAdvancedMetrics ? "bg-[#735858]" : "bg-stone-200"}`}
                      aria-label="Hide metrics toggle"
                    >
                      <div className={`w-4.5 h-4.5 bg-white rounded-full shadow-sm transform transition-transform duration-400 ${settings.hideAdvancedMetrics ? "translate-x-4" : "translate-x-0"}`} />
                    </button>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex flex-col">
                      <span className="text-xs font-bold text-stone-750">Simplify Interface</span>
                      <span className="text-[10px] text-stone-400 font-medium">Reduce visual elements for ultimate layout peace</span>
                    </div>

                    <button 
                      onClick={() => setSettings({ ...settings, simplifyInterface: !settings.simplifyInterface })}
                      className={`w-9 h-5 rounded-full p-0.5 transition-colors duration-400 outline-none shrink-0 ${settings.simplifyInterface ? "bg-[#735858]" : "bg-stone-200"}`}
                      aria-label="Simplify UI toggle"
                    >
                      <div className={`w-4.5 h-4.5 bg-white rounded-full shadow-sm transform transition-transform duration-400 ${settings.simplifyInterface ? "translate-x-4" : "translate-x-0"}`} />
                    </button>
                  </div>
                </div>

                {/* Maternal support direct link */}
                <div className="bg-[#fcd7d7]/20 p-5 rounded-2xl text-center flex flex-col items-center gap-3">
                  <Heart className="w-5 h-5 text-rose-400 fill-rose-300" />
                  <div className="flex flex-col gap-0.5">
                    <h3 className="font-serif text-sm font-semibold text-[#735858]">Need a moment of guidance?</h3>
                    <p className="font-sans text-xs text-stone-500 leading-relaxed max-w-xs mx-auto">
                      Connect with state-certified lactation or postpartum maternal wellness specialists whenever things feel intense.
                    </p>
                  </div>

                  <button 
                    onClick={() => triggerToast("Specialist consultation line simulated", "info")}
                    className="mt-1 bg-stone-700 hover:bg-stone-800 text-stone-50 px-6 py-2.5 rounded-full font-sans text-[10px] font-bold uppercase tracking-wider shadow-sm outline-none transition-all"
                  >
                    Consult Specialist
                  </button>

                  <button 
                    onClick={handleLogout}
                    className="mt-3 bg-rose-100 hover:bg-rose-200 text-rose-700 px-6 py-2.5 rounded-full font-sans text-[10px] font-bold uppercase tracking-wider shadow-sm outline-none transition-all"
                  >
                    Sign Out
                  </button>
                </div>
              </motion.div>
            )}

            {/* SCREEN 8: PREMIUM SUBSCRIPTION (UNLOCK GENTLE MODE) */}
            {currentScreen === AppScreen.PREMIUM && (
              <motion.div 
                key="premium-pane"
                initial={{ opacity: 0, scale: 0.99 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="px-6 py-4 flex flex-col gap-6"
              >
                <div className="flex justify-between items-center border-b border-rose-100/10 pb-3 pt-2">
                  <button 
                    onClick={() => navigateTo(previousScreen)} 
                    className="w-10 h-10 flex items-center justify-center rounded-full bg-white border border-stone-200/50 text-stone-700 hover:bg-stone-50 active:scale-95 transition-all outline-none"
                    aria-label="Back to dashboard"
                  >
                    <ArrowLeft className="w-4 h-4 text-stone-700" />
                  </button>
                  <span className="font-serif text-sm font-semibold text-stone-800">Premium Upgrade</span>
                  <div className="w-10" />
                </div>

                {/* Calming abstract graphics decoration */}
                <div className="w-36 h-36 mx-auto rounded-full bg-gradient-to-tr from-[#fedada]/35 to-[#e4e0ef]/35 shadow-xs overflow-hidden border border-rose-200/10 flex items-center justify-center">
                  <img 
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuAYytJOGroOJ3O4EG-plNThI9MJxH7Ex1hXwYcBw8QPR9bx0dtolexhu_vkmizrOk2qZOfSIVuM8s-MAFLBUup0j5DUDc_xaT0nUgI7SBSHQ0-HNX_ps-CE3CcTn8zV6uiPJ0I3LBm9a9ogIUU7Jk8QVTHOLiaLXNFSFq4t-MzVGP4ehBXjdXILp7xx2ibEJWe00cW0qmt8aBfneApxHqOdxmc4sKjdoI-pOIwaztbihUZ7j1S1XWyHVKiIKfNC7obb9IH3YeY9g2A" 
                    alt="Pastel abstract 3D artwork" 
                    className="w-full h-full object-cover select-none pointer-events-none"
                  />
                </div>

                {/* Header Typography */}
                <div className="text-center flex flex-col gap-2">
                  <h2 className="font-serif text-2xl font-bold text-stone-800 leading-tight">
                    Unlock Gentle Mode
                  </h2>
                  <p className="font-sans text-stone-500 text-xs leading-relaxed max-w-sm mx-auto">
                    Unlock private luxury pediatric templates. Gain tailored expert guidelines, full local summaries, and expert support circles.
                  </p>
                </div>

                {/* Value Propositions bullet list check points */}
                <div className="flex flex-col gap-2.5">
                  <div className="glass-card rounded-xl p-4 flex items-center gap-3.5 bg-white/40">
                    <Sparkles className="w-5 h-5 text-amber-500/80 fill-stone-100/40 shrink-0" />
                    <span className="font-sans text-xs font-semibold text-stone-700">Full Access to Gentle Mode Settings</span>
                  </div>

                  <div className="glass-card rounded-xl p-4 flex items-center gap-3.5 bg-white/40">
                    <User className="w-5 h-5 text-rose-450 shrink-0" />
                    <span className="font-sans text-xs font-semibold text-stone-700">Join Certified Lactation Support Circles</span>
                  </div>

                  <div className="glass-card rounded-xl p-4 flex items-center gap-3.5 bg-white/40">
                    <BriefcaseMedical className="w-5 h-5 text-amber-500/80 shrink-0" />
                    <span className="font-sans text-xs font-semibold text-stone-700">Export pediatrician-ready metrics instantly</span>
                  </div>
                </div>

                {/* Subscriptions Plans container options */}
                <div className="bg-white/45 p-6 rounded-2xl border border-rose-100/20 flex flex-col gap-4 shadow-sm">
                  
                  {/* Option 1: Annual Plan */}
                  <div className="bg-rose-50/50 border-2 border-rose-200/50 p-4 rounded-xl flex justify-between items-center cursor-pointer hover:bg-rose-50 hover:shadow-xs transition-all relative">
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-2">
                        <span className="font-sans text-xs font-bold text-rose-950">Annual Plan</span>
                        <span className="bg-[#e4e0ef]/80 text-[#474551] text-[9px] font-bold px-2 py-0.5 rounded-full select-none">Save 40%</span>
                      </div>
                      <span className="text-[11px] text-stone-500 font-semibold">$59.99 / year ($4.99/mo)</span>
                    </div>

                    <div className="w-5.5 h-5.5 rounded-full border-2 border-rose-400 flex items-center justify-center shrink-0">
                      <div className="w-3 h-3 rounded-full bg-rose-500"></div>
                    </div>
                  </div>

                  {/* Option 2: Monthly Plan */}
                  <div className="bg-white border border-stone-200/60 p-4 rounded-xl flex justify-between items-center cursor-pointer hover:bg-stone-50 hover:shadow-xs transition-all">
                    <div className="flex flex-col gap-1">
                      <span className="font-sans text-xs font-bold text-stone-750">Monthly Plan</span>
                      <span className="text-[11px] text-stone-500 font-semibold">$8.99 / month</span>
                    </div>

                    <div className="w-5.5 h-5.5 rounded-full border-2 border-stone-200 flex items-center justify-center shrink-0"></div>
                  </div>

                  {/* Prime CTA Button */}
                  <button 
                    onClick={() => {
                      setIsPremium(true);
                      triggerToast("Boutique Upgraded: Premium Activated! 🌿");
                      navigateTo(AppScreen.HOME);
                    }}
                    className="w-full bg-[#735858] hover:bg-[#735855] text-white py-3.5 rounded-full font-sans text-xs font-semibold uppercase tracking-wider shadow-md transform active:scale-95 transition-all outline-none mt-2"
                  >
                    Start My 5-day Free Trial
                  </button>

                  <p className="text-[9px] text-stone-400 text-center leading-normal">
                    By starting, you agree to our Terms of Service & Privacy Guidelines. Cancel anytime in self settings. Charged after trial terminates.
                  </p>
                </div>

                {/* Restore Purchases / Cancel */}
                <div className="flex justify-center items-center gap-6 pb-6 text-stone-400 font-semibold font-sans text-[10px] uppercase tracking-wider select-none">
                  <button onClick={() => { setIsPremium(true); triggerToast("Mock: Premium status restored!"); }} className="hover:text-stone-700 outline-none">Restore purchases</button>
                  <span>&bull;</span>
                  <button onClick={() => navigateTo(AppScreen.HOME)} className="hover:text-stone-700 outline-none">Go back</button>
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        </div>

        {/* Global Bottom Tab Bar Panel (Only shown if Authenticated/Passed onboarding) */}
        {currentScreen !== AppScreen.WELCOME && currentScreen !== AppScreen.SIGNUP && currentScreen !== AppScreen.ONBOARDING && (
          <nav className="absolute bottom-0 left-0 w-full z-40 bg-white/70 backdrop-blur-2xl border-t border-rose-100/20 py-3 flex justify-around items-center shrink-0 shadow-sm rounded-t-2xl">
            
            {/* TAB 1: HOME */}
            <button 
              onClick={() => {
                navigateTo(AppScreen.HOME);
                setIsSleepTracking(false);	// Pause tracking internally if navigated out
              }}
              className={`flex flex-col items-center justify-center gap-1.5 transition-all outline-none w-14 ${currentScreen === AppScreen.HOME ? "text-[#735858] scale-102" : "text-stone-400 hover:text-stone-500"}`}
              title="Home Dashboard"
            >
              <span style={{fontSize:22}}>🏠</span>
              <span className="text-[9px] font-bold uppercase tracking-wider select-none">Home</span>
            </button>

            {/* TAB 2: TRACKER */}
            <button 
              onClick={() => navigateTo(AppScreen.TRACKER)}
              className={`flex flex-col items-center justify-center gap-1.5 transition-all outline-none w-14 ${currentScreen === AppScreen.TRACKER ? "text-[#735858] scale-102" : "text-stone-400 hover:text-stone-500"}`}
              title="Rituals Tracker"
            >
              <span style={{fontSize:22}}>📊</span>
              <span className="text-[9px] font-bold uppercase tracking-wider select-none">Tracker</span>
            </button>

            {/* TAB 3: COMMUNITY */}
            <button 
              onClick={() => navigateTo(AppScreen.COMMUNITY)}
              className={`flex flex-col items-center justify-center gap-1.5 transition-all outline-none w-16 ${currentScreen === AppScreen.COMMUNITY ? "text-[#735858] scale-102" : "text-stone-400 hover:text-stone-500"}`}
              title="Community Circle"
            >
              <span style={{fontSize:22}}>👥</span>
              <span className="text-[9px] font-bold uppercase tracking-wider select-none">Community</span>
            </button>

            {/* TAB 4: SANCTUARY SETTINGS */}
            <button 
              onClick={() => navigateTo(AppScreen.SANCTUARY)}
              className={`flex flex-col items-center justify-center gap-1.5 transition-all outline-none w-14 ${currentScreen === AppScreen.SANCTUARY ? "text-[#735858] scale-102" : "text-stone-400 hover:text-stone-500"}`}
              title="Sanctuary settings"
            >
              <span style={{fontSize:22}}>🌿</span>
              <span className="text-[9px] font-bold uppercase tracking-wider select-none">Sanctuary</span>
            </button>

            {/* TAB 5: PREMIUM CHECKOUT */}
            <button 
              onClick={() => navigateTo(AppScreen.PREMIUM)}
              className={`flex flex-col items-center justify-center gap-1.5 transition-all outline-none w-14 ${currentScreen === AppScreen.PREMIUM ? "text-[#735858] scale-102" : "text-stone-400 hover:text-stone-500"}`}
              title="Premium plans"
            >
              <span style={{fontSize:22}}>✨</span>
              <span className="text-[9px] font-bold uppercase tracking-wider select-none">Premium</span>
            </button>
          </nav>
        )}
      </div>

      {/* Aesthetic fine credit label beneath the device preview to keep the container clean */}
      {useDeviceFrame && (
        <p className="text-[10px] text-stone-400 font-semibold uppercase tracking-widest mt-5 select-none pointer-events-none text-center">
          MÈRE Premium iOS Experience &bull; Active State Sandbox
        </p>
      )}
    </div>
  );
}
