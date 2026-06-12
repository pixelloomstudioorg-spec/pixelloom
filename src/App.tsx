/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { 
  Menu, 
  X, 
  Instagram, 
  Twitter, 
  Sparkles, 
  ChevronRight,
  Monitor,
  Move,
  History,
  CheckCircle2,
  ArrowRight,
  Home,
  Briefcase,
  Info,
  RefreshCcw,
  Mail
} from "lucide-react";
import { AnimatePresence, useScroll, useTransform, m, LazyMotion, domAnimation, useInView, animate } from "motion/react";

// Static animation variants moved outside component for performance
const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.3
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0 }
};

const wordVariants = {
  hidden: { y: 60, opacity: 0 },
  show: { 
    y: 0, 
    opacity: 1,
    transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] }
  }
};

const pillarVariants = {
  hidden: { scaleY: 0 },
  show: { 
    scaleY: 1,
    transition: { duration: 1, ease: "easeOut" }
  }
};

function useMagnetic(strength = 0.3) {
  const ref = useRef<HTMLDivElement>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const onMove = useCallback((e: MouseEvent) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    setOffset({
      x: (e.clientX - cx) * strength,
      y: (e.clientY - cy) * strength,
    });
  }, [strength]);

  const onLeave = useCallback(() => setOffset({ x: 0, y: 0 }), []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    el.addEventListener("mousemove", onMove);
    el.addEventListener("mouseleave", onLeave);
    return () => {
      el.removeEventListener("mousemove", onMove);
      el.removeEventListener("mouseleave", onLeave);
    };
  }, [onMove, onLeave]);

  return { ref, offset };
}

// Counter component for stats
const Counter = ({ value, duration = 2, suffix = "" }: { value: number; duration?: number; suffix?: string }) => {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });

  useEffect(() => {
    if (isInView) {
      animate(0, value, {
        duration,
        onUpdate: (latest) => setCount(Math.floor(latest)),
      });
    }
  }, [isInView, value, duration]);

  return <span ref={ref}>{count}{suffix}</span>;
};

export default function App() {
  // Loading State
  const [isLoading, setIsLoading] = useState(true);
  const [loadingFlicker, setLoadingFlicker] = useState(false);
  const [loadingProgress, setLoadingProgress] = useState(0);

  useEffect(() => {
    const ASSETS_TO_PRELOAD = [
      "https://res.cloudinary.com/dgaijgi5a/video/upload/v1781197859/HomePage_gd82nx.mp4",
      "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260511_131941_d136af49-e243-493a-be14-6ff3f24e09e6.mp4",
      "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260520_133010_cb9c806d-bc9d-47f1-ac4c-b1759134ec8b.mp4",
      "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260424_064411_9e9d7f84-9277-41f4-ab10-59172d89e6be.mp4",
      "https://pixelprash.vercel.app/tier3.webp",
      "https://res.cloudinary.com/dgaijgi5a/image/upload/v1781232892/Screenshot_2026-06-12_at_8.24.36_AM_z9zuc1.png",
      "https://pixelprash.vercel.app/$20.png",
      "https://pixelprash.vercel.app/$10.png",
      "https://res.cloudinary.com/dgaijgi5a/image/upload/v1781198004/5_horizontal_lockup_a1mua4.jpg",
      "https://res.cloudinary.com/dgaijgi5a/image/upload/v1781198157/bb0bdae3-4be5-492f-8598-3dd36eb3ab18_ivnpiw.png"
    ];

    let loadedCount = 0;
    const totalAssets = ASSETS_TO_PRELOAD.length;

    const updateProgress = () => {
      loadedCount++;
      setLoadingProgress(Math.floor((loadedCount / totalAssets) * 100));
      if (loadedCount >= totalAssets) {
        finishLoading();
      }
    };

    const finishLoading = () => {
      setTimeout(() => {
        setLoadingFlicker(true);
        setTimeout(() => {
          setLoadingFlicker(false);
          setIsLoading(false);
        }, 300);
      }, 500);
    };

    // Preload Logic
    ASSETS_TO_PRELOAD.forEach(url => {
      if (url.endsWith('.mp4')) {
        const video = document.createElement('video');
        video.src = url;
        video.preload = 'auto';
        video.oncanplaythrough = updateProgress;
        video.onerror = updateProgress; // Don't block loading if one fails
      } else {
        const img = new Image();
        img.src = url;
        img.onload = updateProgress;
        img.onerror = updateProgress;
      }
    });

    // Fallback if loading takes too long
    const timer = setTimeout(() => {
      if (isLoading) finishLoading();
    }, 8000);

    return () => clearTimeout(timer);
  }, []);

  // Cursor State
  const cursorRef = useRef<HTMLDivElement>(null);
  const [cursorPos, setCursorPos] = useState({ x: -100, y: -100 });
  const [isHovering, setIsHovering] = useState(false);

  // Magnetic refs for all buttons
  const { ref: navHomeRef, offset: navHomeOffset } = useMagnetic(0.4);
  const { ref: navStudioRef, offset: navStudioOffset } = useMagnetic(0.4);
  const { ref: navAboutRef, offset: navAboutOffset } = useMagnetic(0.4);
  const { ref: navProcessRef, offset: navProcessOffset } = useMagnetic(0.4);
  const { ref: navContactRef, offset: navContactOffset } = useMagnetic(0.4);
  const { ref: heroStartRef, offset: heroStartOffset } = useMagnetic(0.4);
  const { ref: heroWorkRef, offset: heroWorkOffset } = useMagnetic(0.4);
  const { ref: card1Ref, offset: card1Offset } = useMagnetic(0.4);
  const { ref: card2Ref, offset: card2Offset } = useMagnetic(0.4);
  const { ref: card3Ref, offset: card3Offset } = useMagnetic(0.4);
  const { ref: card4Ref, offset: card4Offset } = useMagnetic(0.4);
  const { ref: keepTouringRef, offset: keepTouringOffset } = useMagnetic(0.4);
  const { ref: bookCallRef, offset: bookCallOffset } = useMagnetic(0.4);
  const { ref: instaRef, offset: instaOffset } = useMagnetic(0.4);
  const { ref: xRef, offset: xOffset } = useMagnetic(0.4);
  const { ref: startCaseRef, offset: startCaseOffset } = useMagnetic(0.4);

  // Scroll Tracking
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState("home");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Section transformed values
  const videoY = useTransform(scrollY, [0, 600], [0, -100]);
  const heroScale = useTransform(scrollY, [0, 400], [1, 0.85]);
  const navBorderColor = useTransform(scrollY, [0, 100], ["rgba(39, 39, 42, 1)", "rgba(139, 92, 246, 0.5)"]);

  // Particles system state
  const particles = useMemo(() => {
    return Array.from({ length: 12 }).map((_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 2 + 3,
      duration: Math.random() * 4 + 4,
      delay: i * 0.6
    }));
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 80);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Background video settings (static defaults)
  const videoSource = "https://res.cloudinary.com/dgaijgi5a/video/upload/v1781197859/HomePage_gd82nx.mp4";

  // Video Refs
  const mainVideoRef = useRef<HTMLVideoElement>(null);
  const philosophyRef = useRef(null);
  const philosophyInView = useInView(philosophyRef);
  const processVideoRef = useRef(null);
  const processVideoInView = useInView(processVideoRef);

  // Auto-observe scroll sections
  useEffect(() => {
    const handleScroll = () => {
      const sections = ["home", "studio", "about", "philosophy", "contact"];
      const scrollPosition = window.scrollY + window.innerHeight / 3;

      for (const section of sections) {
        const el = document.getElementById(section);
        if (el) {
          const top = el.offsetTop;
          const height = el.clientHeight;
          if (scrollPosition >= top && scrollPosition < top + height) {
            setActiveSection(section);
          }
        }
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    if (isTouch) return;

    const move = (e: MouseEvent) => {
      setCursorPos({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener("mousemove", move);
    return () => window.removeEventListener("mousemove", move);
  }, []);


  return (
    <LazyMotion features={domAnimation}>
      <div className="bg-zinc-950 text-white font-sans antialiased overflow-x-hidden selection:bg-white selection:text-black">
        <AnimatePresence mode="wait">
          {isLoading && (
            <m.div
              initial={{ opacity: 1 }}
              exit={{ opacity: 0, scale: 1.1, filter: "blur(10px)" }}
              transition={{ duration: 0.8, ease: "easeInOut" }}
              className="fixed inset-0 z-[100] bg-black flex flex-col items-center justify-center pointer-events-auto overflow-hidden"
            >
              {/* Cinematic Background Elements */}
              <m.div 
                animate={{ 
                  opacity: [0.1, 0.2, 0.1],
                  scale: [1, 1.1, 1],
                }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                className="absolute w-[800px] h-[800px] bg-violet-600/10 rounded-full blur-[100px] pointer-events-none"
              />

              <div className="relative flex flex-col items-center z-10">
                {/* Abstract Geometric Loader (The Loom) */}
                <div className="relative w-40 h-40 mb-12 flex items-center justify-center">
                  {[0, 1, 2].map((i) => (
                    <m.div
                      key={i}
                      animate={{ 
                        rotate: [i * 30, i * 30 + 360],
                        scale: [1, 1.05, 1],
                        opacity: [0.3, 0.7, 0.3]
                      }}
                      transition={{ 
                        rotate: { duration: 15 + (i * 5), repeat: Infinity, ease: "linear" },
                        scale: { duration: 4, repeat: Infinity, ease: "easeInOut", delay: i * 0.5 },
                        opacity: { duration: 3, repeat: Infinity, ease: "easeInOut", delay: i * 0.2 }
                      }}
                      className="absolute border border-violet-500/40 rounded-2xl"
                      style={{ 
                        width: 100 - (i * 20) + "%", 
                        height: 100 - (i * 20) + "%",
                        transform: `rotate(${i * 30}deg)` 
                      }}
                    />
                  ))}
                  <m.div 
                    animate={{ 
                      scale: [0.8, 1.2, 0.8],
                      opacity: [0.4, 1, 0.4] 
                    }}
                    transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                    className="w-4 h-4 bg-white rounded-full shadow-[0_0_20px_rgba(255,255,255,0.8)]"
                  />
                </div>
                
                <div className="w-64 h-[1px] bg-white/5 relative overflow-hidden rounded-full">
                  <m.div
                    initial={{ left: "-100%" }}
                    animate={{ left: `${loadingProgress - 100}%` }}
                    transition={{ 
                      type: "spring",
                      stiffness: 40,
                      damping: 15
                    }}
                    className="absolute inset-0 w-full bg-gradient-to-r from-transparent via-violet-400 to-transparent shadow-[0_0_20px_rgba(139,92,246,0.6)]"
                  />
                </div>
                
                <m.div
                  variants={containerVariants}
                  initial="hidden"
                  animate="show"
                  className="mt-8 flex flex-col items-center gap-3"
                >
                  <div className="flex">
                    {"PIXELLOOM STUDIOS".split("").map((char, index) => (
                      <m.span
                        key={index}
                        variants={itemVariants}
                        className="text-[11px] tracking-[0.6em] uppercase font-mono text-white font-bold inline-block"
                        transition={{ duration: 0.5, delay: index * 0.05 }}
                      >
                        {char === " " ? "\u00A0" : char}
                      </m.span>
                    ))}
                  </div>
                  <m.span 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-[10px] font-mono text-violet-400/80 tracking-[0.4em] font-bold"
                  >
                    SYNCING INTERFACE {loadingProgress}%
                  </m.span>
                </m.div>
              </div>
            </m.div>
          )}
        </AnimatePresence>

        {/* Global Custom Cursor */}
        <div
          ref={cursorRef}
          className="will-change-transform hidden lg:block"
          style={{
            position: 'fixed',
            left: cursorPos.x,
            top: cursorPos.y,
            width: isHovering ? 64 : 48,
            height: isHovering ? 64 : 48,
            transform: 'translate(-8px, -8px)',
            backgroundImage: 'url(https://res.cloudinary.com/dgaijgi5a/image/upload/v1781198157/bb0bdae3-4be5-492f-8598-3dd36eb3ab18_ivnpiw.png)',
            backgroundSize: 'contain',
            backgroundRepeat: 'no-repeat',
            backgroundPosition: 'center',
            pointerEvents: 'none',
            zIndex: 99999,
            transition: 'width 0.2s ease, height 0.2s ease',
            filter: isHovering ? 'drop-shadow(0 0 12px rgba(139,92,246,0.8))' : 'drop-shadow(0 0 6px rgba(139,92,246,0.4))',
            animation: !isHovering ? 'textGradientCycle 8s linear infinite' : 'none',
            rotate: !isHovering ? undefined : 0,
          }}
        />
        
        {/* Echo Cursor */}
        <div
          className="hidden lg:block"
          style={{
            position: 'fixed',
            left: cursorPos.x,
            top: cursorPos.y,
            width: isHovering ? 50 : 20,
            height: isHovering ? 50 : 20,
            transform: 'translate(-8px, -8px)',
            borderRadius: '50%',
            border: '1px solid rgba(139, 92, 246, 0.3)',
            pointerEvents: 'none',
            zIndex: 99998,
            transition: 'all 120ms cubic-bezier(0.16, 1, 0.3, 1)',
            opacity: 0.3,
            filter: 'drop-shadow(0 0 5px rgba(139,92,246,0.8))',
          }}
        />

        {/* Navigation Header */}
        <nav id="site-nav" className="fixed top-0 z-50 flex justify-between items-center px-6 md:px-12 py-5 w-full border-b transition-all duration-500 bg-black" style={{ borderBottomColor: scrolled ? "rgba(139, 92, 246, 0.5)" : "rgba(39, 39, 42, 1)" }}>
          <m.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-4"
          >
            <div className="flex flex-col">
              <span className="text-[10px] uppercase tracking-[0.4em] font-mono text-white font-bold">Pixelloom</span>
              <span className="text-[8px] uppercase tracking-[0.2em] font-mono text-zinc-500 font-medium whitespace-nowrap">Cinematic Studio</span>
            </div>
          </m.div>

          {/* Desktop Links */}
          <m.div 
            variants={containerVariants}
            initial="hidden"
            animate="show"
            className="hidden md:flex items-center gap-10 text-[10px] tracking-[0.18em] uppercase font-semibold"
          >
            {[
              { id: "home", label: "Home", icon: "home", ref: navHomeRef, offset: navHomeOffset },
              { id: "studio", label: "Work", icon: "work", ref: navStudioRef, offset: navStudioOffset },
              { id: "about", label: "About", icon: "info", ref: navAboutRef, offset: navAboutOffset },
              { id: "philosophy", label: "Process", icon: "directory_sync", ref: navProcessRef, offset: navProcessOffset },
              { id: "contact", label: "Contact", icon: "mail", ref: navContactRef, offset: navContactOffset },
            ].map((link, i) => (
              <m.div
                key={link.id}
                variants={itemVariants}
                ref={link.ref}
                style={{ x: link.offset.x, y: link.offset.y }}
                transition={{ type: "spring", stiffness: 200, damping: 20 }}
                onMouseEnter={() => setIsHovering(true)}
                onMouseLeave={() => setIsHovering(false)}
                className="group relative"
              >
                <a href={`#${link.id}`} className={`flex flex-col items-center gap-1.5 ${activeSection === link.id ? "text-violet-400" : "text-gray-300 hover:text-white"} transition-colors`}>
                  <span className="material-symbols-outlined text-[20px]">{link.icon}</span>
                  <span className="relative">
                    {link.label}
                    <m.span 
                      className="absolute bottom-[-4px] left-0 h-[2px] bg-violet-400"
                      initial={{ width: "0%" }}
                      whileHover={{ width: "100%", transformOrigin: "left" }}
                      style={{ scaleX: 1, backgroundColor: activeSection === link.id ? "#a78bfa" : "#a78bfa" }}
                      animate={{ width: activeSection === link.id ? "100%" : "0%" }}
                    />
                  </span>
                </a>
              </m.div>
            ))}
          </m.div>

          {/* Mobile menu toggle */}
          <div className="flex md:hidden items-center gap-3">
            <button 
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-white hover:bg-zinc-800 rounded-lg transition-colors z-50 relative"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

          {/* Mobile Menu Overlay */}
          <AnimatePresence>
            {mobileMenuOpen && (
              <m.div
                initial={{ x: "100%" }}
                animate={{ x: 0 }}
                exit={{ x: "100%" }}
                transition={{ type: "spring", damping: 25, stiffness: 200 }}
                className="fixed inset-0 z-40 bg-zinc-950 flex flex-col items-center justify-center p-8 md:hidden"
              >
                <div className="flex flex-col gap-8 text-center w-full">
                  {[
                    { id: "home", label: "Home", icon: <Home className="w-5 h-5" /> },
                    { id: "studio", label: "Work", icon: <Briefcase className="w-5 h-5" /> },
                    { id: "about", label: "About", icon: <Info className="w-5 h-5" /> },
                    { id: "philosophy", label: "Process", icon: <RefreshCcw className="w-5 h-5" /> },
                    { id: "contact", label: "Contact", icon: <Mail className="w-5 h-5" /> },
                  ].map((link) => (
                    <m.a
                      key={link.id}
                      href={`#${link.id}`}
                      onClick={() => setMobileMenuOpen(false)}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex items-center justify-center gap-4 text-2xl font-instrument text-white hover:text-violet-400 transition-colors py-4 border-b border-white/5"
                    >
                      {link.icon}
                      {link.label}
                    </m.a>
                  ))}
                </div>
                
                <div className="mt-16 flex flex-col items-center gap-6">
                  <div className="flex gap-8">
                    <a href="https://www.instagram.com/pixelloom.studios" target="_blank" rel="noopener noreferrer" className="text-zinc-500 hover:text-white">
                      <Instagram className="w-6 h-6" />
                    </a>
                    <a href="https://x.com/Riya00x" target="_blank" rel="noopener noreferrer" className="text-zinc-500 hover:text-white">
                      <Twitter className="w-6 h-6" />
                    </a>
                  </div>
                  <p className="text-[10px] uppercase tracking-widest text-zinc-600 font-mono">Pixelloom Studios © 2026</p>
                </div>
              </m.div>
            )}
          </AnimatePresence>
        </nav>

      {/* 1. HERO SECTION WITH HIGH-FIDELITY VIEWER CONTROLS */}
      <section id="home" className="relative min-h-screen w-full overflow-hidden flex items-center pt-24 pb-16 bg-zinc-950 text-white">
        
        {/* Ambient Particle System */}
        <div className="absolute inset-0 pointer-events-none z-10">
          {particles.map((p) => (
            <m.div
              key={p.id}
              className="absolute rounded-full bg-violet-500/20"
              style={{
                width: p.size,
                height: p.size,
                left: `${p.x}%`,
                top: `${p.y}%`,
              }}
              animate={{
                y: [0, -30, 0],
                opacity: [0.1, 0.4, 0.1],
              }}
              transition={{
                duration: p.duration,
                repeat: Infinity,
                delay: p.delay,
              }}
            />
          ))}
        </div>

        {/* Dynamic Multi-mode Background video container wrapper */}
        <m.div style={{ y: videoY }} className="absolute inset-0 w-full h-full z-0 bg-zinc-950 flex items-center justify-center overflow-hidden">
          
          {/* Actual Active Core Video Frame */}
          <div className="relative w-full h-full z-10 transition-all duration-700 ease-out">
            <video
              ref={mainVideoRef}
              src={videoSource}
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
              className="w-full h-full select-none pointer-events-none transition-all duration-350 ease-out will-change-transform"
              style={{
                objectFit: "cover",
                objectPosition: "center",
                transform: "scale(1.0) translateY(0%)",
                opacity: 1,
                filter: "none"
              }}
            />
          </div>
        </m.div>

        {/* Hero Copy Content overlay layer */}
        <div className="relative z-20 max-w-7xl mx-auto px-6 md:px-12 w-full flex flex-col items-start justify-center">
          <m.div 
            id="hero-title-box" 
            className="w-full flex flex-col items-start will-change-transform"
            style={{ scale: heroScale, transformOrigin: "bottom center", perspective: 1200 }}
          >
            <div className="text-xs uppercase tracking-[0.25em] font-mono text-violet-400 mb-6 font-semibold flex items-center">
              LIVE DIGITAL STUDIO
              <span className="ml-1 w-[1px] h-4 bg-violet-400 animate-[blink_1s_step-end_infinite]" />
            </div>
  
            <h1 className="text-4xl sm:text-6xl md:text-7xl lg:text-[92px] max-w-5xl font-normal font-instrument text-white leading-[1.1] sm:leading-[0.92] tracking-tight select-none uppercase overflow-hidden">
              {"We build websites that feel alive.".split(" ").map((word, i) => (
                <m.span 
                  key={i} 
                  className="inline-block mr-[0.25em] last:mr-0 italic-child"
                  variants={wordVariants}
                  initial="hidden"
                  animate="show"
                  transition={{ delay: i * 0.08 }}
                >
                  {word === "alive." ? <em className="italic text-violet-400 font-light lowercase">alive.</em> : word}
                </m.span>
              ))}
            </h1>
  
            <m.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1, duration: 0.8 }}
              className="text-base sm:text-lg md:text-xl max-w-2xl mt-8 leading-relaxed text-gray-200 font-sans"
            >
              PixelLoom creates cinematic websites and digital experiences for founders, creators, and ambitious brands that want presence—not templates.
            </m.p>
  
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 mt-10 w-full sm:w-auto font-sans">
              <m.div
                ref={heroStartRef}
                style={{ x: heroStartOffset.x, y: heroStartOffset.y }}
                transition={{ type: "spring", stiffness: 200, damping: 20 }}
                onMouseEnter={() => setIsHovering(true)}
                onMouseLeave={() => setIsHovering(false)}
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.95 }}
              >
                <a 
                  href="#contact" 
                  className="block rounded-full px-10 py-4 text-sm font-bold tracking-wider text-center uppercase bg-white text-black hover:bg-violet-600 hover:text-white transition-all duration-300 shadow-lg"
                >
                  Start Your Project
                </a>
              </m.div>
              
              <m.div
                ref={heroWorkRef}
                style={{ x: heroWorkOffset.x, y: heroWorkOffset.y }}
                transition={{ type: "spring", stiffness: 200, damping: 20 }}
                onMouseEnter={() => setIsHovering(true)}
                onMouseLeave={() => setIsHovering(false)}
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.95 }}
              >
                <a 
                  href="#studio" 
                  className="block rounded-full px-8 py-4 text-sm font-semibold tracking-wider text-center uppercase border border-white/30 text-white hover:border-violet-400 hover:text-violet-400 backdrop-blur-sm transition-all"
                >
                  View Selected Work
                </a>
              </m.div>
            </div>
  
            {/* Quick static indicators indicating custom solutions */}
            <div className="hidden lg:flex items-center gap-12 mt-24 text-[10px] uppercase tracking-[0.25em] text-white border-t border-white/10 pt-6 font-mono w-full max-w-4xl">
              <div className="flex items-center gap-2"><Monitor className="w-3 h-3" /> FIT: CUSTOM AMBIANCE</div>
              <div className="flex items-center gap-2"><Move className="w-3 h-3" /> MOTION: RESPONSIVE</div>
              <div className="flex items-center gap-2"><Sparkles className="w-3 h-3" /> BUILD: PREMIUM</div>
            </div>
          </m.div>
        </div>

        {/* Infinite Scroll Ticker */}
        <div className="absolute bottom-0 left-0 w-full overflow-hidden border-t border-white/10 bg-black/40 backdrop-blur-sm py-4 z-20">
          <div className="flex whitespace-nowrap animate-[ticker_30s_linear_infinite] px-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <span key={i} className="text-[10px] font-mono tracking-[0.4em] uppercase text-zinc-500 mx-8">
                CINEMATIC WEBSITES · MOTION DESIGN · BRAND IDENTITY · DIGITAL EXPERIENCES ·
              </span>
            ))}
          </div>
        </div>
      </section>

      <div className="w-full h-24 bg-[#fdf9f3]" />

      <div style={{
        height: "200px",
        background: "#fdf9f3",
        display: "flex",
        alignItems: "center",
        justifyContent: "center"
      }}>
        <p className="opacity-75 text-[11px] text-black tracking-[0.25em] uppercase font-mono">
          Scroll to enter our world
        </p>
      </div>

      {/* 2. GALLERY / STUDIO / SELECTED WORKS */}
      <section id="studio" className="relative w-full overflow-hidden bg-[#fdf9f3] text-black min-h-screen">
        <m.div
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
        >
          {/* Dynamic backdrop video */}
          <div className="absolute inset-0 w-full h-full z-0 overflow-hidden opacity-100 select-none pointer-events-none">
            <m.video
              style={{ scale: useTransform(scrollY, [1000, 2000], [1.0, 1.12]) }}
              src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260511_131941_d136af49-e243-493a-be14-6ff3f24e09e6.mp4"
              autoPlay muted loop playsInline
              preload="metadata"
              className="w-full h-full object-cover will-change-transform"
            />
          </div>

          {/* Studio main visual elements container */}
          <m.div 
            className="relative z-10 max-w-7xl mx-auto px-6 md:px-12 py-32 flex flex-col items-center justify-center text-center"
            initial={{ opacity: 0, y: 120, rotateX: 18, scale: 0.94 }}
            whileInView={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 1.0, ease: [0.16, 1, 0.3, 1] }}
            style={{ transformOrigin: "bottom center", perspective: 1200 }}
          >
            
            <div className="flex items-center gap-3 mb-6 bg-[#fdf9f3]/75 backdrop-blur-md px-4 py-1.5 rounded-full border border-zinc-200/50 shadow-sm">
              <span className="text-xs tracking-[0.25em] uppercase font-mono text-violet-750 font-bold">Featured Work / 02</span>
              <div className="w-8 h-px bg-violet-600/55" />
            </div>

            <h2 
              className="font-instrument text-black leading-none mb-4 tracking-tight select-none text-4xl sm:text-6xl md:text-8xl"
            >
              Featured <br /><em className="italic font-light text-violet-400 font-instrument">Creations</em>
            </h2>

            <p 
              className="text-white max-w-xl mb-16 leading-relaxed text-sm md:text-base font-semibold font-sans bg-black/40 backdrop-blur-xs py-2 px-4 rounded-xl inline-block border border-white/10 shadow-sm"
            >
              Every project is designed around story, motion, and identity.
            </p>

            {/* Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 max-w-7xl w-full">
              
              {[
                {
                  id: 1,
                  title: "Retro Portfolio",
                  type: "Creative System",
                  desc: "Full-featured premium portfolio with modern sections.",
                  detail: "Smooth animations and a design that positions you as a top-tier professional.",
                  url: "https://portfolioriyahh.netlify.app/",
                  image: "https://pixelprash.vercel.app/tier3.webp",
                  views: 3100,
                  ref: card1Ref,
                  offset: card1Offset
                },
                {
                  id: 2,
                  title: "White Squad",
                  type: "Custom Solution",
                  desc: "Make your own digital footprint unique.",
                  detail: "Flexible architecture designed for rapid iteration and personal branding.",
                  url: "https://whitesquads.com/",
                  image: "https://res.cloudinary.com/dgaijgi5a/image/upload/v1781232892/Screenshot_2026-06-12_at_8.24.36_AM_z9zuc1.png",
                  views: 1500,
                  ref: card2Ref,
                  offset: card2Offset
                },
                {
                  id: 3,
                  title: "Riya VFX",
                  type: "Motion Interface",
                  desc: "A polished, high-impact portfolio with advanced layout.",
                  detail: "Makes you look established and serious to potential clients with cinematic flair.",
                  url: "https://riyacreates.netlify.app/",
                  image: "https://pixelprash.vercel.app/$20.png",
                  views: 1800,
                  ref: card3Ref,
                  offset: card3Offset
                },
                {
                  id: 4,
                  title: "Aloshee",
                  type: "Brand Experience",
                  desc: "A clean, simple portfolio that gets you online fast.",
                  detail: "Perfect if you're just starting out and need a professional presence right away.",
                  url: "https://vfxaloshee.vercel.app/",
                  image: "https://pixelprash.vercel.app/$10.png",
                  views: 2400,
                  ref: card4Ref,
                  offset: card4Offset
                }
              ].map((card, i) => (
                <m.div
                  key={card.id}
                  initial={{ opacity: 0, y: 40 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  whileHover={{ y: -8, boxShadow: "0 32px 64px rgba(139,92,246,0.15)" }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: i * 0.1, ease: [0.16, 1, 0.3, 1] }}
                  className="group relative rounded-2xl overflow-hidden flex flex-col h-full bg-gray-50/80 border border-zinc-200/70 backdrop-blur-md hover:border-zinc-400 transition-all duration-500 shadow-xl"
                >
                  <div className="aspect-[4/3] overflow-hidden relative">
                    <img 
                      src={card.image} 
                      alt={card.title}
                      className="w-full h-full object-cover scale-100 group-hover:scale-110 transition-transform duration-1000"
                    />
                    {/* Shimmer Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-violet-500/10 to-transparent translate-x-[-100%] group-hover:animate-[shimmer_2s_infinite] pointer-events-none" />
                    
                    <div className="absolute top-3 left-3 bg-white/90 border border-gray-100 backdrop-blur-md rounded px-2.5 py-1 text-[9px] uppercase font-mono tracking-widest text-[#6F6F6F] font-bold">
                      {card.type}
                    </div>
                    
                    <div className="absolute bottom-3 right-3 bg-black/60 backdrop-blur-md rounded px-2.5 py-1 text-[9px] uppercase font-mono tracking-widest text-white flex items-center gap-1.5 font-bold">
                      <History className="w-2.5 h-2.5" />
                      <Counter value={card.views} suffix="+" /> VIEWS
                    </div>
                  </div>
                  <div className="p-7 text-left flex flex-col justify-between flex-1">
                    <div>
                      <h3 className="font-instrument text-black text-2xl mb-1.5 font-normal">{card.title}</h3>
                      <p className="text-gray-500 text-xs font-mono font-semibold">{card.desc}</p>
                      <p className="text-gray-500 text-xs mt-3.5 leading-relaxed font-sans">
                        {card.detail}
                      </p>
                    </div>
                    <m.div
                      ref={card.ref}
                      style={{ x: card.offset.x, y: card.offset.y }}
                      transition={{ type: "spring", stiffness: 200, damping: 20 }}
                      onMouseEnter={() => setIsHovering(true)}
                      onMouseLeave={() => setIsHovering(false)}
                    >
                      <a 
                        href={card.url}
                        target="_blank" 
                        rel="noopener noreferrer" 
                        className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-black hover:text-violet-600 transition-colors"
                      >
                        <span>→ View Project</span>
                        <ChevronRight className="w-3.5 h-3.5 mr-1" />
                      </a>
                    </m.div>
                  </div>
                </m.div>
              ))}


            </div>

            {/* Quick aesthetic action indicator */}
            <div className="mt-20">
              <m.div
                ref={keepTouringRef}
                style={{ x: keepTouringOffset.x, y: keepTouringOffset.y }}
                transition={{ type: "spring", stiffness: 200, damping: 20 }}
                onMouseEnter={() => setIsHovering(true)}
                onMouseLeave={() => setIsHovering(false)}
              >
                <a 
                  href="#about"
                  className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-gray-500 hover:text-black transition-colors"
                >
                  <span>Keep touring the space</span>
                  <span className="w-1.5 h-1.5 rounded bg-violet-600 animate-ping" />
                </a>
              </m.div>
            </div>

          </m.div>
        </m.div>
      </section>

      <div className="w-full h-24 bg-[#fdf9f3]" />

      <div style={{
        height: "200px",
        background: "#fdf9f3",
        display: "flex",
        alignItems: "center",
        justifyContent: "center"
      }}>
        <p className="opacity-75 text-[11px] text-black tracking-[0.25em] uppercase font-mono">
          Designing with purpose
        </p>
      </div>

      {/* 3. ABOUT US SECTION WITH CINEMATIC ATMOSPHERE */}
      <section id="about" className="relative w-full overflow-hidden bg-[#fdf9f3] text-black min-h-screen">
        <m.div
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
        >
          {/* Fullscreen Background Video */}
          <div className="absolute inset-0 w-full h-full z-0 overflow-hidden bg-[#fdf9f3] select-none pointer-events-none">
            <video 
              src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260520_133010_cb9c806d-bc9d-47f1-ac4c-b1759134ec8b.mp4" 
              autoPlay muted loop playsInline preload="auto"
              className="w-full h-full object-cover opacity-100"
            />
          </div>

          {/* Floating Badge */}
          <m.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ delay: 1.2, duration: 0.8 }}
            className="absolute top-[15%] md:top-1/4 right-6 md:right-12 z-20 bg-white/90 backdrop-blur-md px-3 md:px-4 py-2 md:py-3 rounded-xl border border-gray-100 shadow-2xl flex items-center gap-2 md:gap-3 group animate-[float_3s_ease-in-out_infinite]"
          >
            <div className="w-6 h-6 md:w-8 md:h-8 rounded-full bg-green-500/10 flex items-center justify-center text-green-600">
              <CheckCircle2 className="w-4 h-4 md:w-5 md:h-5" />
            </div>
            <span className="text-[10px] md:text-xs font-bold font-sans tracking-tight whitespace-nowrap">↑ 94% client satisfaction</span>
          </m.div>

          {/* Content Cover */}
          <m.div 
            className="relative z-10 max-w-7xl mx-auto px-6 md:px-12 py-32 flex flex-col justify-center min-h-screen"
            initial={{ opacity: 0, y: 120, rotateX: 18, scale: 0.94 }}
            whileInView={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 1.0, ease: [0.16, 1, 0.3, 1] }}
            style={{ transformOrigin: "bottom center", perspective: 1200 }}
          >
            
            <div className="max-w-5xl">
              <div className="flex items-center gap-3 mb-6 bg-[#fdf9f3]/70 backdrop-blur-md px-4 py-1.5 rounded-full border border-zinc-250 shadow-sm inline-flex">
                <span className="text-xs tracking-[0.25em] uppercase font-mono text-zinc-900 font-bold">SECTION 03 / OUR APPROACH</span>
                <div className="w-8 h-px bg-zinc-400" />
              </div>
  
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-12 mt-6">
                <div className="max-w-2xl text-left">
                  <h2 className="font-instrument text-white leading-[0.95] tracking-tight mb-8 text-4xl sm:text-6xl md:text-8xl flex flex-col">
                    <m.span
                      initial={{ opacity: 0, x: -60 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.8, ease: "easeOut" }}
                    >
                      Designing for
                    </m.span>
                    <m.span
                      initial={{ opacity: 0, x: 60 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
                    >
                      dreams &amp; <em className="italic text-violet-400 font-light font-instrument">growth.</em>
                    </m.span>
                  </h2>
                  <p 
                    className="text-base sm:text-lg text-white leading-relaxed font-semibold font-sans mb-6 bg-black/40 backdrop-blur-xs p-3.5 rounded-xl border border-white/10 shadow-lg"
                  >
                    Great websites don&apos;t happen by accident. Every interaction, animation, and layout is crafted to make brands unforgettable.
                  </p>
                </div>
  
                <m.div 
                  whileHover={{ rotateY: 4, rotateX: -2, scale: 1.02 }}
                  style={{ transformPerspective: 800 }}
                  className="max-w-sm rounded-[10px] bg-white border border-gray-200 shadow-lg p-8 text-left text-gray-700 space-y-6 flex flex-col transition-all duration-300"
                >
                  <blockquote className="font-sans italic text-lg text-black font-normal leading-relaxed">
                    &quot;Design isn&apos;t decoration. It&apos;s how people remember you.&quot;
                  </blockquote>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-gray-100 text-black flex items-center justify-center font-mono text-xs font-bold border border-gray-200">
                      PL
                    </div>
                    <div>
                      <h5 className="text-[11px] font-bold uppercase tracking-wider text-black">PixelLoom manifesto</h5>
                      <p className="text-[9px] text-gray-500 font-mono">Published Autumn 26Z</p>
                    </div>
                  </div>
                  
                  <div className="pt-4 border-t border-gray-200">
                    <m.div
                      ref={bookCallRef}
                      style={{ x: bookCallOffset.x, y: bookCallOffset.y }}
                      transition={{ type: "spring", stiffness: 200, damping: 20 }}
                      onMouseEnter={() => setIsHovering(true)}
                      onMouseLeave={() => setIsHovering(false)}
                    >
                      <a 
                        href="#contact"
                        className="block rounded-lg bg-black text-white px-8 py-3 text-xs font-semibold uppercase tracking-widest hover:bg-violet-600 transition-colors inline-block text-center w-full"
                      >
                        Book Discovery Call
                      </a>
                    </m.div>
                  </div>
                </m.div>
              </div>
  
            </div>
  
          </m.div>
        </m.div>
      </section>

    <div className="w-full h-24 bg-[#fdf9f3]" />

    <div style={{
      height: "160px",
      background: "#fdf9f3",
      position: "relative",
      overflow: "hidden"
    }}>
      <div style={{
        position: "absolute",
        bottom: "20px",
        left: "50%",
        transform: "translateX(-50%)",
        fontSize: "10px",
        letterSpacing: "0.3em",
        textTransform: "uppercase",
        color: "#888",
        fontFamily: "monospace"
      }}>04</div>
    </div>

      {/* 4. PHILOSOPHY / PILLARS / VIDEO CASE STUDY */}
      <section id="philosophy" className="relative w-full bg-[#fdf9f3] py-32 overflow-hidden text-black min-h-screen flex flex-col justify-center">
        
        <m.div 
          className="relative z-10 max-w-7xl mx-auto px-6 md:px-12 w-full"
          initial={{ opacity: 0, y: 120, rotateX: 18, scale: 0.94 }}
          whileInView={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 1.0, ease: [0.16, 1, 0.3, 1] }}
          style={{ transformOrigin: "bottom center", perspective: 1200 }}
        >
          
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-20">
            <div className="max-w-3xl text-left">
              <div className="flex items-center gap-3 mb-6 bg-white/70 backdrop-blur-md px-4 py-1.5 rounded-full border border-zinc-200/50 shadow-sm inline-flex">
                <span className="text-xs tracking-[0.25em] uppercase font-mono text-zinc-900 font-bold">CORE PHILOSOPHY</span>
                <div className="w-8 h-px bg-zinc-400" />
              </div>
              <h2 className="font-instrument leading-[0.9] tracking-tight text-5xl sm:text-7xl md:text-[84px]">
                Built for <br/><em className="italic text-violet-400 font-light font-instrument lowercase">attention.</em>
              </h2>
            </div>
            
            {/* Design Ethics Area */}
            <div className="grid grid-cols-1 gap-6 border-t md:border-t-0 md:border-l border-zinc-200 pt-8 md:pt-0 md:pl-16">
              <div className="space-y-1">
                <p className="text-[10px] uppercase font-mono tracking-widest text-violet-400 font-bold">Strategy</p>
                <p className="text-sm font-sans font-semibold text-zinc-900 italic">Finding the soul of the brand.</p>
              </div>
              <div className="space-y-1">
                <p className="text-[10px] uppercase font-mono tracking-widest text-violet-400 font-bold">Design</p>
                <p className="text-sm font-sans font-semibold text-zinc-900 italic">Cinematic visuals that speak.</p>
              </div>
              <div className="space-y-1">
                <p className="text-[10px] uppercase font-mono tracking-widest text-violet-400 font-bold">Code</p>
                <p className="text-sm font-sans font-semibold text-zinc-900 italic">Performance meets fluidity.</p>
              </div>
            </div>
          </div>

          <m.div 
            variants={containerVariants}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-32"
          >
            {[
              { id: "01", title: "Human Centric", desc: "We design for people, not just algorithms. Every pixel and path is optimized for the viewer experience." },
              { id: "02", title: "Motion with Purpose", desc: "Animation isn't just decoration. It's a layer of information that guides attention and builds emotion." },
              { id: "03", title: "Premium by Default", desc: "No templates, no shortcuts. Every brand receives a ground-up design system that's truly unique." }
            ].map((p, i) => (
              <m.div key={i} variants={pillarVariants} className="relative group p-10 bg-white/50 backdrop-blur-md rounded-2xl border border-zinc-250 transition-all duration-500 hover:bg-white hover:border-violet-300 hover:shadow-2xl text-left overflow-hidden">
                <m.div 
                  className="absolute left-0 top-0 w-1 bg-violet-500" 
                  initial={{ scaleY: 0 }}
                  whileInView={{ scaleY: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 1, delay: i * 0.2, ease: [0.16, 1, 0.3, 1] }}
                  style={{ transformOrigin: "top" }}
                />
                <span className="text-[10px] font-mono tracking-[0.3em] font-bold text-violet-600 mb-6 block uppercase">{p.id} — Pillar</span>
                <h4 className="text-2xl font-instrument text-black mb-4 font-normal">{p.title}</h4>
                <p className="text-gray-600 text-xs font-sans leading-relaxed font-semibold">
                  {p.desc}
                </p>
                <div className="absolute -right-8 -bottom-8 text-black/5 font-instrument text-9xl group-hover:text-violet-500/10 transition-colors duration-500 pointer-events-none italic select-none">
                  {p.id}
                </div>
              </m.div>
            ))}
          </m.div>

          {/* Process Video Study Background */}
          <div className="relative rounded-3xl overflow-hidden aspect-video shadow-2xl border border-zinc-200 bg-white group" ref={processVideoRef}>
            <video 
              src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260424_064411_9e9d7f84-9277-41f4-ab10-59172d89e6be.mp4" 
              autoPlay muted loop playsInline preload="metadata"
              className="w-full h-full object-cover scale-100 group-hover:scale-[1.03] transition-transform duration-1000"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex flex-col justify-end p-12 text-left">
              <div className="flex items-center gap-1.5 mb-2">
                <span className="w-1.5 h-1.5 rounded-full bg-violet-400" />
                <span className="text-[10px] uppercase font-mono tracking-widest text-white/70 font-bold">Process Insight</span>
              </div>
              <h3 className="text-white text-3xl font-instrument mb-4">Precision over speed.</h3>
              <p className="text-white/60 text-xs max-w-lg font-sans mb-8 leading-relaxed font-semibold">
                Observe the fluidity of our interaction models. We bridge the gap between static design and real physical presence.
              </p>
              
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 pt-8 border-t border-white/10">
                <div className="flex gap-12">
                  <div className="flex flex-col">
                    <span className="text-[9px] uppercase tracking-widest text-white/40 mb-1 font-bold">Framework</span>
                    <span className="text-[10px] text-white font-mono uppercase font-bold tracking-widest">REACT + TYPESCRIPT</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[9px] uppercase tracking-widest text-white/40 mb-1 font-bold">Motion</span>
                    <span className="text-[10px] text-white font-mono uppercase font-bold tracking-widest">FRAMER MOTION</span>
                  </div>
                </div>
                
                <m.div
                  ref={startCaseRef}
                  style={{ x: startCaseOffset.x, y: startCaseOffset.y }}
                  transition={{ type: "spring", stiffness: 200, damping: 20 }}
                  onMouseEnter={() => setIsHovering(true)}
                  onMouseLeave={() => setIsHovering(false)}
                >
                  <a 
                    href="#contact"
                    className="group-inner inline-flex items-center gap-4 bg-white rounded-full px-8 py-3 text-xs font-bold uppercase tracking-widest text-black hover:bg-violet-600 hover:text-white transition-all shadow-xl"
                  >
                    <span>Start Case Study</span>
                    <ArrowRight className="w-4 h-4" />
                  </a>
                </m.div>
              </div>
            </div>

            {/* Video Progress Bar Simulation */}
            {processVideoInView && (
              <m.div 
                className="absolute bottom-0 left-0 h-[3px] bg-violet-500 z-10" 
                initial={{ width: "0%" }}
                animate={{ width: "100%" }}
                transition={{ duration: 8, ease: "linear" }}
              />
            )}
          </div>

        </m.div>

      </section>

      <div className="w-full h-24 bg-[#fdf9f3]" />

      {/* 5. CONTACT / CALL TO ACTION / FOOTER */}
      <section id="contact" className="relative w-full bg-zinc-950 text-white min-h-screen flex flex-col justify-between overflow-hidden">
        
        {/* Background Video Layer */}
        <div className="absolute inset-0 w-full h-full z-0 overflow-hidden pointer-events-none select-none">
          <m.video 
            src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260330_145725_08886141-ed95-4a8e-8d6d-b75eaadce638.mp4" 
            autoPlay 
            muted 
            loop 
            playsInline 
            preload="auto"
            className="w-full h-full object-cover opacity-60"
            animate={{ opacity: [0, 0.6] }}
            transition={{ duration: 2 }}
          />
        </div>
        
        {/* Availability indicator */}
        <div className="absolute top-8 md:top-12 right-6 md:right-12 z-20 flex items-center gap-2 px-3 py-1 bg-zinc-900 border border-zinc-800 rounded-full">
          <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
          <span className="text-[9px] uppercase font-mono tracking-widest text-zinc-400 font-bold">Live Status</span>
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-6 md:px-12 py-32 flex-1 flex flex-col justify-center w-full">
          
          <m.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col lg:flex-row lg:items-center justify-between gap-24"
          >
            
            <div className="max-w-2xl text-left">
              <div className="text-xs uppercase tracking-[0.25em] font-mono text-violet-400 mb-6 font-semibold">GET IN TOUCH</div>
              <h2 className="font-instrument text-white leading-[1.1] sm:leading-[0.92] tracking-tight mb-8 text-4xl sm:text-7xl md:text-[84px] lg:text-[98px]">
                Let&apos;s build <br /> <em className="italic font-light lowercase animate-[textGradientCycle_6s_linear_infinite] bg-gradient-to-r from-violet-400 via-purple-400 to-violet-400 bg-[length:200%_auto] bg-clip-text text-transparent transform-gpu font-instrument">together.</em>
              </h2>
              <p className="text-base sm:text-lg text-gray-400 max-w-md leading-relaxed font-sans font-medium">
                Whether you have a specific vision or just want to explore possibilities, we&apos;re here to transform your digital presence into an experience.
              </p>
              
              <div className="mt-12 space-y-6">
                <div className="flex flex-col">
                  <span className="text-[10px] uppercase tracking-widest text-zinc-500 font-mono font-bold mb-1">Office Location</span>
                  <p className="font-sans text-sm font-semibold">India</p>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] uppercase tracking-widest text-zinc-500 font-mono font-bold mb-1">Direct Inquiries</span>
                  <a 
                    href="mailto:Pixelloom.studio.org@gmail.com" 
                    className="font-sans text-sm font-semibold hover:text-violet-400 transition-colors"
                  >
                    Pixelloom.studio.org@gmail.com
                  </a>
                </div>
              </div>
            </div>

            {/* Simple Dynamic Contact Form */}
            <div className="w-full max-w-md bg-white p-10 rounded-3xl border border-zinc-200 shadow-2xl relative overflow-hidden">
               {/* Background Glow */}
               <div className="absolute -top-12 -right-12 w-32 h-32 bg-violet-600/20 rounded-full blur-3xl pointer-events-none" />
               
               <form 
                 action="https://formspree.io/f/mvznwqyb"
                 method="POST"
                 className="flex flex-col gap-6 text-left"
               >
                 <div className="flex flex-col gap-2 group relative">
                   <label htmlFor="name" className="text-[10px] uppercase tracking-widest text-zinc-500 font-mono font-bold">Full Name</label>
                   <input 
                     id="name"
                     name="name"
                     required
                     type="text" 
                     placeholder="John Doe"
                     className="bg-transparent border-b border-zinc-200 py-3 text-sm text-black focus:outline-none focus:border-violet-400 transition-colors placeholder:text-zinc-400 w-full"
                   />
                 </div>
                 
                 <div className="flex flex-col gap-2 group relative">
                   <label htmlFor="email" className="text-[10px] uppercase tracking-widest text-zinc-500 font-mono font-bold">Email Address</label>
                   <input 
                     id="email"
                     name="email"
                     required
                     type="email" 
                     placeholder="john@example.com"
                     className="bg-transparent border-b border-zinc-200 py-3 text-sm text-black focus:outline-none focus:border-violet-400 transition-colors placeholder:text-zinc-400 w-full"
                   />
                 </div>

                 <div className="flex flex-col gap-2 group relative">
                   <label htmlFor="vision" className="text-[10px] uppercase tracking-widest text-zinc-500 font-mono font-bold">Your Project Vision</label>
                   <textarea 
                     id="vision"
                     name="vision"
                     required
                     rows={4}
                     placeholder="Briefly describe your goals..."
                     className="bg-transparent border border-zinc-200 rounded-xl p-4 text-sm text-black focus:outline-none focus:border-violet-400 transition-colors placeholder:text-zinc-400 resize-none mt-2 w-full"
                   />
                 </div>

                 <button 
                   type="submit"
                   className="w-full bg-black text-white py-4 rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-violet-600 transition-all shadow-lg active:scale-95"
                 >
                   Initialize Project Proposal
                 </button>
               </form>
            </div>
  
          </m.div>

        </div>

        {/* Global Footer Content */}
        <footer className="relative z-10 pt-16 pb-12 w-full">
          <div className="max-w-7xl mx-auto px-6 md:px-12 flex flex-col md:flex-row justify-between items-center gap-10">
            
            <div className="flex flex-col items-center md:items-start gap-4">
              <img 
                src="https://res.cloudinary.com/dgaijgi5a/image/upload/v1781198004/5_horizontal_lockup_a1mua4.jpg" 
                alt="PixelLoom Logo" 
                className="h-6 w-auto opacity-80"
              />
              <m.p
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.5 }}
                className="text-[9px] uppercase tracking-[0.4em] text-white font-mono font-bold"
              >
                &copy; 2026 PIXELLOOM CINEMATIC STUDIO. ALL TRANSMISSIONS PROTECTED.
              </m.p>
            </div>

            <div className="flex items-center gap-12 text-[10px] uppercase tracking-widest font-mono text-white font-bold">
              {[
                { name: "Instagram", icon: <Instagram className="w-3.5 h-3.5" />, url: "https://www.instagram.com/pixelloom.studios?igsh=b3gyd2QzamFhaXl6", ref: instaRef, offset: instaOffset },
                { name: "Twitter", icon: <Twitter className="w-3.5 h-3.5" />, url: "https://x.com/Riya00x", ref: xRef, offset: xOffset }
              ].map((link, i) => (
                <m.div
                  key={link.name}
                  ref={link.ref}
                  style={link.ref ? { x: link.offset.x, y: link.offset.y } : {}}
                  transition={{ type: "spring", stiffness: 200, damping: 20 }}
                  onMouseEnter={() => setIsHovering(true)}
                  onMouseLeave={() => setIsHovering(false)}
                >
                  <m.a 
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="relative group hover:text-violet-400 transition-colors flex items-center gap-2"
                    whileHover={{ y: -3 }}
                  >
                    {link.icon}
                    <span>{link.name}</span>
                    <m.span className="absolute -bottom-1 left-0 w-full h-[1px] bg-violet-400 scale-x-0 group-hover:scale-x-100 transition-transform origin-left" />
                  </m.a>
                </m.div>
              ))}
            </div>

          </div>
        </footer>

      </section>
    </div>
    </LazyMotion>
  );
}
