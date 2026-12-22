import { Link } from 'react-router-dom';
import Logo from './Logo';

export default function Footer() {
  return (
    <footer className="border-t border-[#dadce0] bg-[#f8f9fa]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2">
            <Logo />
            <p className="mt-3 text-sm text-[#5f6368] max-w-sm">
              Speak Naturally. Understand Globally. Real-time 1-on-1 video meetings with live AI
              speech translation, voice dubbing, and bilingual subtitles.
            </p>
          </div>
          <div>
            <h4 className="text-sm font-medium text-[#202124] mb-3">Product</h4>
            <ul className="space-y-2 text-sm text-[#5f6368]">
              <li><Link to="/features" className="hover:text-[#1a73e8]">Features</Link></li>
              <li><Link to="/about" className="hover:text-[#1a73e8]">About Us</Link></li>
              <li><Link to="/contact" className="hover:text-[#1a73e8]">Contact</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-medium text-[#202124] mb-3">Legal</h4>
            <ul className="space-y-2 text-sm text-[#5f6368]">
              <li><Link to="/privacy" className="hover:text-[#1a73e8]">Privacy Policy</Link></li>
              <li><Link to="/terms" className="hover:text-[#1a73e8]">Terms &amp; Conditions</Link></li>
            </ul>
          </div>
        </div>
        <div className="mt-10 pt-6 border-t border-[#dadce0] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#5f6368]">
          <p>© {new Date().getFullYear()} TalkSync AI. All rights reserved.</p>
          <p>Peer-to-peer WebRTC media • Ephemeral AI translation</p>
        </div>
      </div>
    </footer>
  );
}
