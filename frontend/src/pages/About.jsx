import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';

export default function About() {
  return (
    <div className="min-h-screen flex flex-col bg-white text-[#202124]">
      <Navbar />
      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-10">
        <div>
          <h1 className="text-3xl sm:text-4xl font-normal text-[#202124] tracking-tight">
            About TalkSync AI
          </h1>
          <p className="mt-4 text-base sm:text-lg text-[#5f6368] leading-relaxed">
            TalkSync AI was created to remove language barriers from meaningful one-on-one
            conversations. Whether collaborating across continents, interviewing global talent, or
            connecting with family, everyone deserves to speak naturally in their own voice.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-6 rounded-2xl bg-[#f8f9fa] border border-[#dadce0]">
            <h2 className="text-lg font-medium text-[#202124]">Our Mission</h2>
            <p className="mt-2.5 text-sm text-[#5f6368] leading-relaxed">
              Deliver near-real-time speech translation and natural AI voice dubbing inside a clean,
              reliable video meeting room—without requiring users to learn a second language or type
              into chat boxes.
            </p>
          </div>
          <div className="p-6 rounded-2xl bg-[#f8f9fa] border border-[#dadce0]">
            <h2 className="text-lg font-medium text-[#202124]">Our Vision</h2>
            <p className="mt-2.5 text-sm text-[#5f6368] leading-relaxed">
              A world where every conversation flows effortlessly regardless of the native languages
              spoken by the participants.
            </p>
          </div>
        </div>

        <div className="p-6 sm:p-8 rounded-2xl bg-white border border-[#dadce0] space-y-4">
          <h2 className="text-lg font-medium text-[#202124]">
            Why TalkSync AI Exists &amp; How It Improves Communication
          </h2>
          <p className="text-sm text-[#5f6368] leading-relaxed">
            Traditional video conferencing tools treat language as an afterthought, offering at best
            passive text captions. TalkSync AI combines peer-to-peer WebRTC media with an
            independent per-participant translation pipeline powered by Groq Whisper speech
            recognition, Groq LLM translation, and Text-to-Speech synthesis. Each participant hears
            their partner in their chosen listening language while reading synchronized original and
            translated subtitles.
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
