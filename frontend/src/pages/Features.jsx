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

const FEATURES = [
  {
    icon: Languages,
    title: 'Live AI Translation',
    desc: 'Groq Whisper transcribes speech chunks and translates them into the receiver’s preferred language in near real time.',
  },
  {
    icon: Volume2,
    title: 'AI Voice Dubbing',
    desc: 'Translated sentences are synthesized into natural speech and played sequentially through an overlap-free audio queue.',
  },
  {
    icon: Subtitles,
    title: 'Real-Time Subtitles',
    desc: 'Dynamic subtitles display speaker name, original speech, and translated text with independent visibility toggles.',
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
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950">
      <Navbar />
      <main className="flex-1 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white tracking-tight">
            Platform Features
          </h1>
          <p className="mt-3 text-slate-600 dark:text-slate-400">
            Purpose-built for clear, natural, two-way multilingual conversations.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURES.map((f) => (
            <div
              key={f.title}
              className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
            >
              <div className="h-10 w-10 rounded-xl bg-blue-600/10 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-4">
                <f.icon className="h-5 w-5" />
              </div>
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">{f.title}</h2>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                {f.desc}
              </p>
            </div>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
