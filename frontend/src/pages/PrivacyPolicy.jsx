import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';

export default function PrivacyPolicy() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950">
      <Navbar />
      <main className="flex-1 max-w-3xl mx-auto px-4 sm:px-6 py-16 space-y-6">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Privacy Policy</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          TalkSync AI respects your privacy. Live video and audio streams travel directly between
          participants over encrypted WebRTC peer-to-peer connections. By default, TalkSync AI does
          not record or permanently store meeting audio or video.
        </p>
        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          Short audio segments transmitted for live speech-to-text transcription and translation are
          processed in memory to generate subtitles and translated voice output for your meeting
          partner and are not retained after processing.
        </p>
        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          Account metadata (name, email, language preferences, and meeting history records) is
          stored securely in MongoDB. You may delete your meeting history or permanently delete your
          account at any time from your Profile and Settings pages.
        </p>
      </main>
      <Footer />
    </div>
  );
}
