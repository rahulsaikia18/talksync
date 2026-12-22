import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Video,
  Languages,
  Mic,
  Subtitles,
  ShieldCheck,
  Zap,
  Globe,
  Play,
  ArrowRight,
  ChevronDown,
  Lock,
} from 'lucide-react';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import Modal from '../components/common/Modal';
import { SUPPORTED_LANGUAGES } from '../utils/languages';

const FAQS = [
  {
    q: 'How many people can join a TalkSync AI meeting?',
    a: 'Each meeting room supports a maximum of two participants to ensure crystal-clear, independent two-way AI voice translation and low-latency peer-to-peer WebRTC media.',
  },
  {
    q: 'Does the speaker hear their own translated voice?',
    a: 'No. Translation and AI voice dubbing are routed strictly to the receiving participant. You speak naturally in your native language while the other person hears you in theirs.',
  },
  {
    q: 'Are my video and audio calls recorded?',
    a: 'No. WebRTC video and audio travel peer-to-peer, and speech chunks sent for live translation are processed ephemerally without permanent audio or video storage.',
  },
  {
    q: 'Can I turn off AI voice dubbing and only use subtitles?',
    a: 'Yes. Inside every meeting and in your settings, you can independently toggle AI voice playback, translated subtitles, and original subtitles.',
  },
];

export default function Home() {
  const [demoOpen, setDemoOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950">
      <Navbar />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden py-20 sm:py-28 px-4 sm:px-6 lg:px-8">
          <div className="max-w-5xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 text-xs font-semibold mb-6">
              <Globe className="h-3.5 w-3.5" />
              Speak Naturally. Understand Globally.
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-[1.1]">
              Every Conversation. Every Language. One Meeting.
            </h1>
            <p className="mt-6 text-lg sm:text-xl text-slate-600 dark:text-slate-300 max-w-3xl mx-auto leading-relaxed">
              TalkSync AI is a real-time 1-on-1 video conferencing platform with live AI speech
              translation, natural voice dubbing, and synchronized bilingual subtitles—so two
              people can speak different languages and understand each other effortlessly.
            </p>
            <div className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                to="/register"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700 transition-colors shadow-sm"
              >
                Get Started <ArrowRight className="h-4 w-4" />
              </Link>
              <button
                type="button"
                onClick={() => setDemoOpen(true)}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <Play className="h-4 w-4 text-blue-600" /> Watch Demo
              </button>
            </div>
          </div>
        </section>

        {/* Product Features */}
        <section className="py-16 px-4 sm:px-6 lg:px-8 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40">
          <div className="max-w-7xl mx-auto">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <h2 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
                Built for seamless cross-language meetings
              </h2>
              <p className="mt-3 text-slate-600 dark:text-slate-400">
                Everything you expect from a modern video call, enhanced with an independent
                two-way AI translation pipeline.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                {
                  icon: Video,
                  title: 'HD 1-on-1 Video & Screen Share',
                  desc: 'Peer-to-peer WebRTC video, adaptive audio, and instant screen sharing in a focused two-person room.',
                },
                {
                  icon: Languages,
                  title: 'Independent Two-Way Translation',
                  desc: 'User A speaks English while User B listens in Hindi—and replies in Hindi while User A hears English.',
                },
                {
                  icon: Mic,
                  title: 'AI Voice Dubbing',
                  desc: 'Near real-time Text-to-Speech plays translated sentences in a natural AI voice with queued playback.',
                },
                {
                  icon: Subtitles,
                  title: 'Live Bilingual Subtitles',
                  desc: 'View both original transcription and translated captions side-by-side, or hide either at any time.',
                },
                {
                  icon: Zap,
                  title: 'Low-Latency Chunking',
                  desc: 'Voice-activity-aware audio chunking powered by Groq Whisper and Llama models for fast turnaround.',
                },
                {
                  icon: ShieldCheck,
                  title: 'Private by Default',
                  desc: 'No permanent audio or video recordings. Meetings are strictly capped at two verified participants.',
                },
              ].map((feat) => (
                <div
                  key={feat.title}
                  className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900"
                >
                  <div className="h-10 w-10 rounded-xl bg-blue-600/10 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-4">
                    <feat.icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                    {feat.title}
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {feat.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section className="py-16 px-4 sm:px-6 lg:px-8 border-t border-slate-200 dark:border-slate-800">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
                How It Works
              </h2>
              <p className="mt-3 text-slate-600 dark:text-slate-400">
                Four steps from spoken word to translated voice in the other participant&apos;s ear.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                {
                  step: '01',
                  title: 'Create & Share Link',
                  desc: 'Start a private 1-on-1 room and send the invite link to your guest.',
                },
                {
                  step: '02',
                  title: 'Pick Your Languages',
                  desc: 'Each participant chooses their own speaking language and preferred listening language.',
                },
                {
                  step: '03',
                  title: 'AI Transcribes & Translates',
                  desc: 'Groq Whisper transcribes speech and translates it into your partner’s target language.',
                },
                {
                  step: '04',
                  title: 'Hear & Read Live',
                  desc: 'Your partner hears the dubbed AI voice and reads synchronized subtitles in real time.',
                },
              ].map((item) => (
                <div
                  key={item.step}
                  className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
                >
                  <span className="text-xs font-bold text-blue-600 dark:text-blue-400">
                    STEP {item.step}
                  </span>
                  <h3 className="mt-2 text-base font-semibold text-slate-900 dark:text-white">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Supported Languages */}
        <section className="py-16 px-4 sm:px-6 lg:px-8 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40">
          <div className="max-w-5xl mx-auto text-center">
            <h2 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
              Supported Languages
            </h2>
            <p className="mt-3 text-slate-600 dark:text-slate-400">
              Mix and match any speaking and listening language pair across 16 global languages.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              {SUPPORTED_LANGUAGES.map((lang) => (
                <div
                  key={lang.code}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-sm font-medium text-slate-800 dark:text-slate-200"
                >
                  {lang.name}{' '}
                  <span className="text-slate-400 dark:text-slate-500 ml-1">
                    ({lang.nativeName})
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Privacy & Security */}
        <section className="py-16 px-4 sm:px-6 lg:px-8 border-t border-slate-200 dark:border-slate-800">
          <div className="max-w-4xl mx-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 sm:p-10 flex flex-col md:flex-row items-start md:items-center gap-6">
            <div className="h-12 w-12 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <Lock className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                Privacy & Security First
              </h2>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Every meeting is protected by JWT authentication, email OTP verification, strict
                two-participant room enforcement, and rate-limited APIs. Audio and video streams
                are never permanently recorded or stored.
              </p>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="py-16 px-4 sm:px-6 lg:px-8 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40">
          <div className="max-w-3xl mx-auto">
            <h2 className="text-3xl font-bold text-slate-900 dark:text-white text-center mb-10">
              Frequently Asked Questions
            </h2>
            <div className="space-y-3">
              {FAQS.map((item, idx) => (
                <div
                  key={item.q}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                    className="w-full px-5 py-4 flex items-center justify-between text-left font-medium text-slate-900 dark:text-white"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 text-slate-500 transition-transform ${
                        openFaq === idx ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {openFaq === idx && (
                    <div className="px-5 pb-4 text-sm text-slate-600 dark:text-slate-400">
                      {item.a}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="py-20 px-4 sm:px-6 lg:px-8 border-t border-slate-200 dark:border-slate-800 text-center">
          <div className="max-w-2xl mx-auto">
            <h2 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
              Ready to speak without language barriers?
            </h2>
            <p className="mt-3 text-slate-600 dark:text-slate-400">
              Create your free account, verify your email, and launch your first translated 1-on-1
              meeting in seconds.
            </p>
            <div className="mt-7 flex justify-center gap-4">
              <Link
                to="/register"
                className="px-6 py-3 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700 transition-colors"
              >
                Create Free Account
              </Link>
              <Link
                to="/contact"
                className="px-6 py-3 rounded-xl border border-slate-300 dark:border-slate-700 font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                Contact Us
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />

      <Modal
        isOpen={demoOpen}
        onClose={() => setDemoOpen(false)}
        title="How TalkSync AI Translates Live Speech"
        maxWidth="max-w-xl"
      >
        <div className="space-y-4 text-sm text-slate-600 dark:text-slate-300">
          <div className="p-4 rounded-xl bg-slate-100 dark:bg-slate-800/70 space-y-2">
            <p className="font-semibold text-slate-900 dark:text-white">
              Live Pipeline Walkthrough
            </p>
            <p>
              1. <strong>User A</strong> speaks English: &ldquo;Hello, how are you doing today?&rdquo;
            </p>
            <p>
              2. TalkSync AI captures the speech chunk, transcribes it with Groq Whisper, and
              translates it to Hindi via Groq LLM.
            </p>
            <p>
              3. <strong>User B</strong> hears the Hindi AI voice and sees: &ldquo;नमस्ते, आज आप
              कैसे हैं?&rdquo; while User A continues uninterrupted.
            </p>
          </div>
          <div className="flex justify-end">
            <Link
              to="/register"
              onClick={() => setDemoOpen(false)}
              className="px-4 py-2 rounded-lg bg-blue-600 text-white font-medium hover:bg-blue-700"
            >
              Try It Yourself
            </Link>
          </div>
        </div>
      </Modal>
    </div>
  );
}
