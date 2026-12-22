import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import RevealOnScroll from '../components/common/RevealOnScroll';
import { SecurityShieldSvg } from '../components/common/Illustrations';

export default function PrivacyPolicy() {
  return (
    <div className="min-h-screen flex flex-col bg-[#f8f9fa] text-[#202124]">
      <Navbar />
      <main className="flex-1 max-w-3xl mx-auto px-4 sm:px-6 py-14">
        <RevealOnScroll>
          <div className="p-6 sm:p-10 rounded-2xl bg-white border border-[#dadce0] space-y-6">
            <div className="flex items-center gap-4">
              <SecurityShieldSvg className="w-14 h-14 shrink-0" />
              <h1 className="text-3xl font-normal text-[#202124]">Privacy Policy</h1>
            </div>
        <p className="text-sm text-[#5f6368] leading-relaxed">
          TalkSync AI respects your privacy. Live video and audio streams travel directly between
          participants over encrypted WebRTC peer-to-peer connections. By default, TalkSync AI does
          not record or permanently store meeting audio or video.
        </p>
        <p className="text-sm text-[#5f6368] leading-relaxed">
          Short audio segments transmitted for live speech-to-text transcription and translation are
          processed in memory to generate subtitles and translated voice output for your meeting
          partner and are not retained after processing.
        </p>
        <p className="text-sm text-[#5f6368] leading-relaxed">
          Account metadata (name, email, language preferences, and meeting history records) is
          stored securely in MongoDB. You may delete your meeting history or permanently delete your
          account at any time from your Profile and Settings pages.
        </p>
          </div>
        </RevealOnScroll>
      </main>
      <Footer />
    </div>
  );
}
