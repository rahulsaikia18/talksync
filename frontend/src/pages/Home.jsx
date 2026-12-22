import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Video,
  Languages,
  Mic,
  Subtitles,
  ShieldCheck,
  Zap,
  Play,
  ArrowRight,
  ChevronDown,
} from 'lucide-react';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import Modal from '../components/common/Modal';
import RevealOnScroll from '../components/common/RevealOnScroll';
import {
  HeroMeetingSvg,
  SecurityShieldSvg,
  TranslationBridgeSvg,
} from '../components/common/Illustrations';
import { SUPPORTED_LANGUAGES } from '../utils/languages';

const FAQS = [
  {
    q: 'How many people can join a TalkSync AI meeting?',
    a: 'Each meeting room supports a maximum of two participants to ensure clear, independent two-way AI voice translation and low-latency peer-to-peer WebRTC media.',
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
    <div className="min-h-screen flex flex-col bg-white text-[#202124]">
      <Navbar />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="py-14 sm:py-20 px-4 sm:px-6 lg:px-8 bg-[#f1f3f4]">
          <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <RevealOnScroll direction="left" className="lg:col-span-6 text-center lg:text-left">
              <h1 className="text-4xl sm:text-5xl lg:text-[50px] font-normal text-[#202124] tracking-tight leading-[1.12]">
                Every Conversation. Every Language. One Meeting.
              </h1>
              <p className="mt-5 text-base sm:text-lg text-[#5f6368] max-w-2xl mx-auto lg:mx-0 leading-relaxed">
                TalkSync AI is a real-time 1-on-1 video conferencing platform with live AI speech
                translation, natural voice dubbing, and synchronized bilingual subtitles.
              </p>
              <div className="mt-8 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5">
                <Link
                  to="/register"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg bg-[#1a73e8] text-white font-medium hover:bg-[#1557b0] transition-colors shadow-sm"
                >
                  Get Started <ArrowRight className="h-4 w-4" />
                </Link>
                <button
                  type="button"
                  onClick={() => setDemoOpen(true)}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg border border-[#dadce0] bg-white text-[#1a73e8] font-medium hover:bg-[#f8f9fa] transition-colors"
                >
                  <Play className="h-4 w-4" /> Watch Demo
                </button>
              </div>
            </RevealOnScroll>

            <RevealOnScroll direction="right" delay={120} className="lg:col-span-6">
              <HeroMeetingSvg />
            </RevealOnScroll>
          </div>
        </section>

        {/* Product Features */}
        <section className="py-16 px-4 sm:px-6 lg:px-8 border-t border-[#dadce0] bg-white">
          <div className="max-w-7xl mx-auto">
            <RevealOnScroll className="text-center max-w-2xl mx-auto mb-12">
              <h2 className="text-3xl font-normal text-[#202124] tracking-tight">
                Built for seamless cross-language meetings
              </h2>
              <p className="mt-3 text-[#5f6368]">
                Everything you expect from a modern video call, enhanced with an independent
                two-way AI translation pipeline.
              </p>
            </RevealOnScroll>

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
                  desc: 'Near real-time Text-to-Speech plays translated sentences in a natural male or female AI voice.',
                },
                {
                  icon: Subtitles,
                  title: 'Live Bilingual Subtitles',
                  desc: 'Clean captions over video with independent visibility controls for original and translated text.',
                },
                {
                  icon: Zap,
                  title: 'Low-Latency Chunking',
                  desc: 'Voice-activity-aware audio chunking with background noise filtering for fast turnaround.',
                },
                {
                  icon: ShieldCheck,
                  title: 'Private by Default',
                  desc: 'No permanent audio or video recordings. Meetings are strictly capped at two verified participants.',
                },
              ].map((feat, idx) => (
                <RevealOnScroll key={feat.title} delay={idx * 60}>
                  <div className="h-full p-6 rounded-2xl border border-[#dadce0] bg-[#f8f9fa] hover:bg-white hover:shadow-sm transition-all duration-300">
                    <div className="h-10 w-10 rounded-xl bg-[#e8f0fe] text-[#1a73e8] flex items-center justify-center mb-4">
                      <feat.icon className="h-5 w-5" />
                    </div>
                    <h3 className="text-base font-medium text-[#202124]">{feat.title}</h3>
                    <p className="mt-2 text-sm text-[#5f6368] leading-relaxed">{feat.desc}</p>
                  </div>
                </RevealOnScroll>
              ))}
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section className="py-16 px-4 sm:px-6 lg:px-8 border-t border-[#dadce0] bg-[#f1f3f4]">
          <div className="max-w-5xl mx-auto">
            <RevealOnScroll className="text-center mb-10">
              <h2 className="text-3xl font-normal text-[#202124] tracking-tight">How It Works</h2>
              <p className="mt-3 text-[#5f6368]">
                Four steps from spoken word to translated voice in your partner&apos;s ear.
              </p>
              <div className="mt-8">
                <TranslationBridgeSvg />
              </div>
            </RevealOnScroll>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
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
              ].map((item, idx) => (
                <RevealOnScroll key={item.step} delay={idx * 70}>
                  <div className="h-full p-5 rounded-2xl bg-white border border-[#dadce0]">
                    <span className="text-xs font-semibold text-[#1a73e8]">STEP {item.step}</span>
                    <h3 className="mt-2 text-base font-medium text-[#202124]">{item.title}</h3>
                    <p className="mt-1.5 text-sm text-[#5f6368]">{item.desc}</p>
                  </div>
                </RevealOnScroll>
              ))}
            </div>
          </div>
        </section>

        {/* Supported Languages */}
        <section className="py-16 px-4 sm:px-6 lg:px-8 border-t border-[#dadce0] bg-white">
          <RevealOnScroll className="max-w-5xl mx-auto text-center">
            <h2 className="text-3xl font-normal text-[#202124] tracking-tight">
              Supported Languages
            </h2>
            <p className="mt-3 text-[#5f6368]">
              Mix and match any speaking and listening language pair across 16 global languages.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              {SUPPORTED_LANGUAGES.map((lang) => (
                <div
                  key={lang.code}
                  className="px-4 py-2 rounded-full border border-[#dadce0] bg-[#f8f9fa] text-sm font-medium text-[#202124] hover:border-[#1a73e8] transition-colors"
                >
                  {lang.name} <span className="text-[#5f6368] ml-1">({lang.nativeName})</span>
                </div>
              ))}
            </div>
          </RevealOnScroll>
        </section>

        {/* Privacy & Security */}
        <section className="py-16 px-4 sm:px-6 lg:px-8 border-t border-[#dadce0] bg-[#f8f9fa]">
          <RevealOnScroll>
            <div className="max-w-4xl mx-auto rounded-2xl border border-[#dadce0] bg-white p-8 sm:p-10 flex flex-col md:flex-row items-start md:items-center gap-6">
              <SecurityShieldSvg />
              <div>
                <h2 className="text-2xl font-normal text-[#202124]">Privacy &amp; Security First</h2>
                <p className="mt-2 text-sm text-[#5f6368] leading-relaxed">
                  Every meeting is protected by JWT authentication, email OTP verification, strict
                  two-participant room enforcement, and rate-limited APIs. Audio and video streams
                  are never permanently recorded or stored.
                </p>
              </div>
            </div>
          </RevealOnScroll>
        </section>

        {/* FAQ */}
        <section className="py-16 px-4 sm:px-6 lg:px-8 border-t border-[#dadce0] bg-[#f1f3f4]">
          <RevealOnScroll className="max-w-3xl mx-auto">
            <h2 className="text-3xl font-normal text-[#202124] text-center mb-10">
              Frequently Asked Questions
            </h2>
            <div className="space-y-3">
              {FAQS.map((item, idx) => (
                <div
                  key={item.q}
                  className="rounded-xl border border-[#dadce0] bg-white overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                    className="w-full px-5 py-4 flex items-center justify-between text-left font-medium text-[#202124]"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 text-[#5f6368] transition-transform duration-300 ${
                        openFaq === idx ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {openFaq === idx && (
                    <div className="px-5 pb-4 text-sm text-[#5f6368]">{item.a}</div>
                  )}
                </div>
              ))}
            </div>
          </RevealOnScroll>
        </section>

        {/* Final CTA */}
        <section className="py-20 px-4 sm:px-6 lg:px-8 border-t border-[#dadce0] bg-white text-center">
          <RevealOnScroll className="max-w-2xl mx-auto">
            <h2 className="text-3xl font-normal text-[#202124] tracking-tight">
              Ready to speak without language barriers?
            </h2>
            <p className="mt-3 text-[#5f6368]">
              Create your free account, verify your email, and launch your first translated 1-on-1
              meeting in seconds.
            </p>
            <div className="mt-7 flex flex-col sm:flex-row justify-center gap-3.5">
              <Link
                to="/register"
                className="px-6 py-3 rounded-lg bg-[#1a73e8] text-white font-medium hover:bg-[#1557b0] transition-colors"
              >
                Create Free Account
              </Link>
              <Link
                to="/contact"
                className="px-6 py-3 rounded-lg border border-[#dadce0] font-medium text-[#1a73e8] hover:bg-[#f8f9fa] transition-colors"
              >
                Contact Us
              </Link>
            </div>
          </RevealOnScroll>
        </section>
      </main>

      <Footer />

      <Modal
        isOpen={demoOpen}
        onClose={() => setDemoOpen(false)}
        title="How TalkSync AI Translates Live Speech"
        maxWidth="max-w-xl"
      >
        <div className="space-y-4 text-sm text-[#5f6368]">
          <div className="p-4 rounded-xl bg-[#f8f9fa] border border-[#dadce0] space-y-2">
            <p className="font-medium text-[#202124]">Live Pipeline Walkthrough</p>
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
              className="px-5 py-2.5 rounded-lg bg-[#1a73e8] text-white font-medium hover:bg-[#1557b0]"
            >
              Try It Yourself
            </Link>
          </div>
        </div>
      </Modal>
    </div>
  );
}
