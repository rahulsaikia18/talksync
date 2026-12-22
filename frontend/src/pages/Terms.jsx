import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import RevealOnScroll from '../components/common/RevealOnScroll';

export default function Terms() {
  return (
    <div className="min-h-screen flex flex-col bg-[#f8f9fa] text-[#202124]">
      <Navbar />
      <main className="flex-1 max-w-3xl mx-auto px-4 sm:px-6 py-14">
        <RevealOnScroll>
          <div className="p-6 sm:p-10 rounded-2xl bg-white border border-[#dadce0] space-y-6">
            <h1 className="text-3xl font-normal text-[#202124]">Terms &amp; Conditions</h1>
        <p className="text-sm text-[#5f6368] leading-relaxed">
          By creating an account and using TalkSync AI, you agree to use the platform lawfully and
          respect the privacy and consent of your meeting partner.
        </p>
        <p className="text-sm text-[#5f6368] leading-relaxed">
          AI-generated transcriptions, translations, and voice dubbing are provided on a best-effort
          near-real-time basis and should not be relied upon as certified legal or medical
          interpretation.
        </p>
          </div>
        </RevealOnScroll>
      </main>
      <Footer />
    </div>
  );
}
