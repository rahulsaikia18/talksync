import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import RevealOnScroll from '../components/common/RevealOnScroll';
import { AboutTeamSvg } from '../components/common/Illustrations';

export default function About() {
  return (
    <div className="min-h-screen flex flex-col bg-white text-[#202124]">
      <Navbar />
      <main className="flex-1">
        <section className="py-14 px-4 sm:px-6 lg:px-8 bg-[#f1f3f4] border-b border-[#dadce0]">
          <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            <RevealOnScroll direction="left" className="md:col-span-7">
              <h1 className="text-3xl sm:text-4xl font-normal text-[#202124] tracking-tight">
                About TalkSync AI
              </h1>
              <p className="mt-4 text-base sm:text-lg text-[#5f6368] leading-relaxed">
                TalkSync AI was created to remove language barriers from meaningful one-on-one
                conversations. Whether collaborating across continents, interviewing global talent,
                or connecting with family, everyone deserves to speak naturally in their own voice.
              </p>
            </RevealOnScroll>
            <RevealOnScroll direction="right" delay={100} className="md:col-span-5">
              <AboutTeamSvg />
            </RevealOnScroll>
          </div>
        </section>

        <section className="py-14 px-4 sm:px-6 lg:px-8 bg-white">
          <div className="max-w-5xl mx-auto space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <RevealOnScroll delay={50}>
                <div className="h-full p-6 rounded-2xl bg-[#f8f9fa] border border-[#dadce0]">
                  <h2 className="text-lg font-medium text-[#202124]">Our Mission</h2>
                  <p className="mt-2.5 text-sm text-[#5f6368] leading-relaxed">
                    Deliver near-real-time speech translation and natural AI voice dubbing inside a
                    clean, reliable video meeting room—without requiring users to learn a second
                    language or type into chat boxes.
                  </p>
                </div>
              </RevealOnScroll>
              <RevealOnScroll delay={120}>
                <div className="h-full p-6 rounded-2xl bg-[#f8f9fa] border border-[#dadce0]">
                  <h2 className="text-lg font-medium text-[#202124]">Our Vision</h2>
                  <p className="mt-2.5 text-sm text-[#5f6368] leading-relaxed">
                    A world where every conversation flows effortlessly regardless of the native
                    languages spoken by the participants.
                  </p>
                </div>
              </RevealOnScroll>
            </div>

            <RevealOnScroll delay={150}>
              <div className="p-6 sm:p-8 rounded-2xl bg-[#f1f3f4] border border-[#dadce0] space-y-3">
                <h2 className="text-lg font-medium text-[#202124]">
                  Why TalkSync AI Exists &amp; How It Improves Communication
                </h2>
                <p className="text-sm text-[#5f6368] leading-relaxed">
                  Traditional video conferencing tools treat language as an afterthought, offering
                  at best passive text captions. TalkSync AI combines peer-to-peer WebRTC media with
                  an independent per-participant translation pipeline powered by Groq Whisper speech
                  recognition, Groq LLM translation, and Text-to-Speech synthesis. Each participant
                  hears their partner in their chosen listening language while reading synchronized
                  original and translated subtitles.
                </p>
              </div>
            </RevealOnScroll>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
