import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';

export default function Terms() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950">
      <Navbar />
      <main className="flex-1 max-w-3xl mx-auto px-4 sm:px-6 py-16 space-y-6">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Terms & Conditions</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          By creating an account and using TalkSync AI, you agree to use the platform lawfully and
          respect the privacy and consent of your meeting partner.
        </p>
        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          AI-generated transcriptions, translations, and voice dubbing are provided on a best-effort
          near-real-time basis and should not be relied upon as certified legal or medical
          interpretation.
        </p>
      </main>
      <Footer />
    </div>
  );
}
