"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Sparkles,
  MessageSquare,
  Mic,
  FileCheck2,
  ScanLine,
  CheckCircle,
  ShieldCheck,
  Languages,
  ArrowRight,
  User,
  Lock,
  Eye,
  CheckCircle2,
  FileText,
  Play,
} from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { LanguageSelector } from "@/components/LanguageSelector";
import { GlassCard } from "@/components/GlassCard";
import { Button } from "@/components/ui/button";
import { MockSubmissionNotice } from "@/components/MockSubmissionNotice";
import { useApplication } from "@/context/ApplicationContext";
import { slideUp, staggerContainer } from "@/lib/utils";

const capabilities = [
  {
    icon: MessageSquare,
    title: "Conversational Profile",
    description:
      "Complete profile collection through natural conversation instead of navigating complicated forms.",
    color: "text-blue-500 bg-blue-50 dark:bg-blue-950/40 border-blue-200 dark:border-blue-900/50",
  },
  {
    icon: Mic,
    title: "Voice Assistance",
    description: "Designed for students who prefer speaking over typing.",
    color: "text-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-900/50",
  },
  {
    icon: ScanLine,
    title: "Document Intelligence",
    description: "Extract application information from uploaded scholarship documents with human review.",
    color: "text-purple-500 bg-purple-50 dark:bg-purple-950/40 border-purple-200 dark:border-purple-900/50",
  },
  {
    icon: CheckCircle,
    title: "Eligibility Matching",
    description:
      "Deterministic rule evaluation matching student profile against scholarship criteria.",
    color: "text-amber-500 bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-900/50",
  },
  {
    icon: FileCheck2,
    title: "Auto Form Fill",
    description: "Map verified student information directly into mock scholarship application forms.",
    color: "text-indigo-500 bg-indigo-50 dark:bg-indigo-950/40 border-indigo-200 dark:border-indigo-900/50",
  },
  {
    icon: Languages,
    title: "Multilingual Support",
    description: "Designed to support English and Tamil conversational experiences.",
    color: "text-teal-500 bg-teal-50 dark:bg-teal-950/40 border-teal-200 dark:border-teal-900/50",
  },
];

const journeySteps = [
  {
    step: "01",
    title: "Talk",
    description: "Tell Scheme Setu AI about yourself naturally.",
    icon: MessageSquare,
  },
  {
    step: "02",
    title: "Verify",
    description: "Upload and confirm the documents required for your application.",
    icon: FileText,
  },
  {
    step: "03",
    title: "Check",
    description: "Review scholarship eligibility based on verified information.",
    icon: CheckCircle,
  },
  {
    step: "04",
    title: "Prepare",
    description: "Scheme Setu AI prepares the application fields automatically.",
    icon: FileCheck2,
  },
  {
    step: "05",
    title: "Review",
    description: "You remain in control and approve the final application.",
    icon: Eye,
  },
  {
    step: "06",
    title: "Mock Submit",
    description:
      "Demonstrate the final submission flow without connecting to a government system.",
    icon: ShieldCheck,
    isDemo: true,
  },
];

const controlPrinciples = [
  {
    icon: ShieldCheck,
    title: "No Silent Submission",
    description: "No data is ever submitted to any system without your explicit action.",
  },
  {
    icon: Eye,
    title: "Review Extracted Information",
    description: "Inspect and verify every field extracted from your documents before use.",
  },
  {
    icon: CheckCircle2,
    title: "Approve Before Final Action",
    description: "You retain 100% ownership and approval over the final application draft.",
  },
];

const privacyFeatures = [
  "Masked sensitive identifiers (Aadhaar & Bank numbers) in the interface",
  "Explicit student document verification required before application mapping",
  "No hidden or automated background government submission",
  "User-controlled review at every step of the preparation process",
];

export default function LandingPage() {
  const router = useRouter();
  const { initializeDemo, resetApplication } = useApplication();

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleStartCleanApplication = () => {
    resetApplication();
    router.push("/app");
  };

  const handleStartDemoSession = () => {
    initializeDemo();
    router.push("/app");
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col relative overflow-hidden transition-colors selection:bg-blue-500/20">
      {/* Ambient Lighting */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[550px] bg-gradient-to-tr from-blue-500/10 via-indigo-500/10 to-teal-500/5 blur-3xl pointer-events-none rounded-full" />
      <div className="absolute top-1/3 -right-40 w-96 h-96 bg-purple-500/5 blur-3xl pointer-events-none rounded-full" />
      <div className="absolute top-2/3 -left-40 w-96 h-96 bg-blue-500/5 blur-3xl pointer-events-none rounded-full" />

      {/* Navigation Bar */}
      <header className="sticky top-0 z-50 w-full bg-white/70 dark:bg-slate-950/70 backdrop-blur-xl border-b border-slate-200/80 dark:border-slate-800/80 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20 group-hover:scale-105 transition-transform">
              <Sparkles className="w-5 h-5" />
            </div>
            <div className="flex flex-col">
              <span className="font-extrabold text-slate-900 dark:text-slate-100 text-base leading-tight tracking-tight flex items-center gap-1">
                Scheme Setu <span className="text-blue-600 dark:text-blue-400">AI</span>
              </span>
              <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
                Scholarship Application Agent
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-xs font-medium text-slate-600 dark:text-slate-400">
            <button
              type="button"
              onClick={() => scrollToSection("how-it-works")}
              className="hover:text-slate-900 dark:hover:text-slate-100 transition-colors cursor-pointer"
            >
              How it works
            </button>
            <button
              type="button"
              onClick={() => scrollToSection("capabilities")}
              className="hover:text-slate-900 dark:hover:text-slate-100 transition-colors cursor-pointer"
            >
              Capabilities
            </button>
            <button
              type="button"
              onClick={() => scrollToSection("safety")}
              className="hover:text-slate-900 dark:hover:text-slate-100 transition-colors cursor-pointer"
            >
              Safety
            </button>
          </nav>

          <div className="flex items-center gap-2.5">
            <LanguageSelector />
            <ThemeToggle />
            <Button
              size="sm"
              variant="outline"
              onClick={handleStartDemoSession}
              className="hidden sm:inline-flex gap-1.5 border-purple-200 dark:border-purple-900/50 text-purple-700 dark:text-purple-300 hover:bg-purple-50 dark:hover:bg-purple-950/40"
            >
              <Play className="w-3.5 h-3.5 text-purple-500" /> Try Demo
            </Button>
            <Button
              size="sm"
              onClick={handleStartCleanApplication}
              className="hidden sm:inline-flex gap-1.5 shadow-md shadow-blue-600/20"
            >
              Start Application <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 pt-8 pb-20 z-10 flex flex-col items-center">
        {/* HERO SECTION */}
        <section className="w-full text-center py-10 sm:py-16 flex flex-col items-center">
          <motion.div
            variants={slideUp}
            initial="initial"
            animate="animate"
            className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/80 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800 text-slate-700 dark:text-slate-300 text-xs font-medium shadow-xs backdrop-blur-md mb-6"
          >
            <Sparkles className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
            <span>Scheme Setu AI — Scholarship Application Agent</span>
          </motion.div>

          <motion.h1
            variants={slideUp}
            initial="initial"
            animate="animate"
            className="text-3xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50 max-w-4xl leading-[1.15]"
          >
            Complete scholarship applications through a <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-teal-500 bg-clip-text text-transparent">guided AI-native experience</span>.
          </motion.h1>

          <motion.p
            variants={slideUp}
            initial="initial"
            animate="animate"
            className="mt-6 text-sm sm:text-lg text-slate-600 dark:text-slate-400 max-w-2xl font-normal leading-relaxed"
          >
            Scheme Setu AI guides you from profile collection and document verification to scholarship eligibility, auto form filling, and mock tracking.
          </motion.p>

          <motion.div
            variants={slideUp}
            initial="initial"
            animate="animate"
            className="mt-8 flex flex-col sm:flex-row items-center gap-3.5 w-full sm:w-auto"
          >
            <Button
              size="lg"
              onClick={handleStartCleanApplication}
              className="w-full sm:w-auto gap-2 px-8 text-sm shadow-xl shadow-blue-600/25"
            >
              Start Application <ArrowRight className="w-4 h-4" />
            </Button>
            <Button
              variant="outline"
              size="lg"
              onClick={handleStartDemoSession}
              className="w-full sm:w-auto gap-2 px-6 text-sm border-purple-200 dark:border-purple-900/50 text-purple-700 dark:text-purple-300 hover:bg-purple-50 dark:hover:bg-purple-950/40"
            >
              <Play className="w-4 h-4 text-purple-500" /> Try Demo Mode
            </Button>
          </motion.div>

          {/* Interactive Mock Product Preview */}
          <motion.div
            variants={slideUp}
            initial="initial"
            animate="animate"
            className="mt-14 w-full max-w-4xl"
          >
            <GlassCard variant="elevated" className="p-4 sm:p-6 text-left relative overflow-hidden border-slate-200/90 dark:border-slate-800">
              <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-200/60 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-rose-400" />
                  <div className="w-3 h-3 rounded-full bg-amber-400" />
                  <div className="w-3 h-3 rounded-full bg-emerald-400" />
                  <span className="text-[11px] font-semibold text-slate-400 ml-2">
                    Scheme Setu AI — Conversation Preview
                  </span>
                </div>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 font-medium">
                  Demo Preview
                </span>
              </div>

              <div className="space-y-4 text-xs sm:text-sm">
                <div className="flex justify-end">
                  <div className="max-w-[80%] rounded-2xl rounded-br-xs px-4 py-3 bg-blue-600 text-white font-normal shadow-2xs">
                    <div className="text-[10px] font-semibold opacity-75 mb-1 flex items-center gap-1">
                      <User className="w-3 h-3" /> Student
                    </div>
                    I want to apply for a scholarship.
                  </div>
                </div>

                <div className="flex justify-start">
                  <div className="max-w-[85%] rounded-2xl rounded-bl-xs px-4 py-3 bg-slate-100 dark:bg-slate-800/90 text-slate-800 dark:text-slate-200 border border-slate-200/60 dark:border-slate-700/60 shadow-2xs">
                    <div className="text-[10px] font-semibold text-blue-600 dark:text-blue-400 mb-1 flex items-center gap-1">
                      <Sparkles className="w-3 h-3" /> Scheme Setu AI
                    </div>
                    I&apos;ll help you prepare everything. Let&apos;s start with a few details about you. What course are you currently enrolled in?
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-200/60 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-semibold text-slate-500 uppercase">Context:</span>
                  <span className="px-2.5 py-1 rounded-lg bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 font-medium border border-blue-200/60 dark:border-blue-900/50 text-[11px]">
                    Profile: Started
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-medium text-[11px]">
                    Documents: Pending
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-medium text-[11px]">
                    Eligibility: Not checked
                  </span>
                </div>
                <span className="text-[11px] font-semibold text-slate-400">Readiness: 15%</span>
              </div>
            </GlassCard>
          </motion.div>

          <div className="mt-6 text-xs text-slate-500 dark:text-slate-400 max-w-lg mx-auto leading-relaxed">
            Independent scholarship application assistance. Not affiliated with the National Scholarship Portal or Government of India.
          </div>
        </section>

        {/* CAPABILITIES SECTION */}
        <section id="capabilities" className="w-full py-16 scroll-mt-20">
          <div className="text-center mb-12">
            <span className="text-xs font-bold tracking-wider text-blue-600 dark:text-blue-400 uppercase">
              Core Capabilities
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100 mt-2">
              Everything you need for a complete application
            </h2>
          </div>

          <motion.div
            variants={staggerContainer}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {capabilities.map((cap, idx) => {
              const Icon = cap.icon;
              return (
                <GlassCard key={idx} variant="interactive" className="p-6">
                  <div className={`w-11 h-11 rounded-2xl border flex items-center justify-center mb-4 ${cap.color}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 mb-2">
                    {cap.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {cap.description}
                  </p>
                </GlassCard>
              );
            })}
          </motion.div>
        </section>

        {/* HOW IT WORKS SECTION */}
        <section id="how-it-works" className="w-full py-16 scroll-mt-20 border-t border-slate-200/80 dark:border-slate-800/80">
          <div className="text-center mb-12">
            <span className="text-xs font-bold tracking-wider text-emerald-600 dark:text-emerald-400 uppercase">
              Application Journey
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100 mt-2">
              Six guided steps to preparation
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {journeySteps.map((s, idx) => {
              const Icon = s.icon;
              return (
                <GlassCard key={idx} className="p-5 flex flex-col justify-between relative overflow-hidden">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-2xl font-black text-slate-300 dark:text-slate-700 tracking-tighter">
                        {s.step}
                      </span>
                      {s.isDemo ? (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-900/50">
                          Demo / Mock
                        </span>
                      ) : (
                        <Icon className="w-4 h-4 text-slate-400" />
                      )}
                    </div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 mb-1.5">
                      {s.title}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      {s.description}
                    </p>
                  </div>
                </GlassCard>
              );
            })}
          </div>
        </section>

        {/* PRODUCT PRINCIPLE SECTION */}
        <section className="w-full py-16 border-t border-slate-200/80 dark:border-slate-800/80">
          <GlassCard variant="elevated" className="p-8 sm:p-12 text-center bg-gradient-to-b from-white/90 to-blue-50/40 dark:from-slate-900/90 dark:to-blue-950/20">
            <span className="text-xs font-bold tracking-wider text-purple-600 dark:text-purple-400 uppercase">
              Product Principle
            </span>
            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50 mt-2">
              You stay in control.
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-4 max-w-xl mx-auto font-medium">
              AI can prepare the application. You approve the information.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-10 text-left">
              {controlPrinciples.map((p, idx) => {
                const Icon = p.icon;
                return (
                  <div
                    key={idx}
                    className="p-5 rounded-2xl bg-white/80 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80 shadow-xs"
                  >
                    <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-3">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-1">
                      {p.title}
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                      {p.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </GlassCard>
        </section>

        {/* SAFETY SECTION */}
        <section id="safety" className="w-full py-16 scroll-mt-20 border-t border-slate-200/80 dark:border-slate-800/80">
          <div className="max-w-4xl mx-auto text-center">
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-900/50 flex items-center justify-center mx-auto mb-4">
              <Lock className="w-6 h-6" />
            </div>
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100">
              Designed with sensitive student information in mind.
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-8 text-left">
              {privacyFeatures.map((feat, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-2xl bg-slate-100/70 dark:bg-slate-900/70 border border-slate-200/70 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300 flex items-start gap-3"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>{feat}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="w-full border-t border-slate-200/80 dark:border-slate-800/80 py-8 px-6 text-center text-xs text-slate-500 dark:text-slate-400 z-10">
        <div className="max-w-5xl mx-auto space-y-2">
          <p className="font-semibold text-slate-700 dark:text-slate-300">
            Scheme Setu AI — AI-Native Scholarship Application Agent
          </p>
          <p>
            Independent scholarship application preparation assistant. Not an official Government of India portal.
          </p>
          <MockSubmissionNotice className="max-w-md mx-auto mt-4" />
        </div>
      </footer>
    </div>
  );
}
