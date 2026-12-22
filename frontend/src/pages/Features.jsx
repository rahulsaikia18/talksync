import {
  Languages,
  Volume2,
  Subtitles,
  Users,
  MonitorUp,
  Globe,
  History,
} from 'lucide-react';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import RevealOnScroll from '../components/common/RevealOnScroll';
import { FeaturesStageSvg } from '../components/common/Illustrations';

const FEATURES = [
  {
    icon: Languages,
    title: 'Live AI Translation',
    desc: 'Groq Whisper transcribes speech chunks and translates them into the receiver’s preferred language in near real time.',
  },
  {
    icon: Volume2,
    title: 'AI Voice Dubbing',
    desc: 'Translated sentences are synthesized into natural male or female speech and played sequentially through an overlap-free queue.',
  },
  {
    icon: Subtitles,
    title: 'Real-Time Subtitles',
    desc: 'Clean captions over video display original and translated speech with independent visibility toggles.',
  },
  {
    icon: Users,
    title: 'Focused Two-Person Video Meetings',
    desc: 'Backend-enforced 2-participant rooms keep signaling fast, private, and free of multi-speaker translation crosstalk.',
  },
  {
    icon: MonitorUp,
    title: 'Screen Sharing',
    desc: 'Share your screen or application window seamlessly using the browser’s native getDisplayMedia API.',
  },
  {
    icon: Globe,
    title: 'Multiple Language Support',
    desc: 'Independent speaking and listening language selection across 16 languages including English, Hindi, Spanish, French, and more.',
  },
  {
    icon: History,
    title: 'Meeting History & Analytics',
    desc: 'Review past meeting dates, participants, durations, and statuses with search, date filters, and personal history controls.',
  },
];

export default function Features() {
  return (
    <div className="min-h-screen flex flex-col bg-white text-[#202124]">
      <Navbar />
      <main className="flex-1">
        <section className="py-14 px-4 sm:px-6 lg:px-8 bg-[#f1f3f4] border-b border-[#dadce0]">
          <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            <RevealOnScroll direction="left" className="md:col-span-6 text-center md:text-left">
              <h1 className="text-3xl sm:text-4xl font-normal text-[#202124] tracking-tight">
                Platform Features
              </h1>
              <p className="mt-3 text-[#5f6368] text-base sm:text-lg">
                Purpose-built for clear, natural, two-way multilingual conversations.
              </p>
            </RevealOnScroll>
            <RevealOnScroll direction="right" delay={100} className="md:col-span-6">
              <FeaturesStageSvg />
            </RevealOnScroll>
          </div>
        </section>

        <section className="py-14 px-4 sm:px-6 lg:px-8 bg-white">
          <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((f, idx) => (
              <RevealOnScroll key={f.title} delay={idx * 60}>
                <div className="h-full p-6 rounded-2xl bg-[#f8f9fa] border border-[#dadce0] hover:bg-white hover:shadow-sm transition-all duration-300">
                  <div className="h-10 w-10 rounded-xl bg-[#e8f0fe] text-[#1a73e8] flex items-center justify-center mb-4">
                    <f.icon className="h-5 w-5" />
                  </div>
                  <h2 className="text-base font-medium text-[#202124]">{f.title}</h2>
                  <p className="mt-2 text-sm text-[#5f6368] leading-relaxed">{f.desc}</p>
                </div>
              </RevealOnScroll>
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
