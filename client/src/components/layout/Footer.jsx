import { Heart } from "lucide-react";
import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="bg-[#1D2D35] text-[#EDE7DC] py-14 px-6 sm:px-8 lg:px-12">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 pb-10 border-b border-white/15">
          <div>
            <Link to="/" className="inline-flex items-center gap-3">
              <div className="w-10 h-10 bg-[#B85D3B] rounded-full flex items-center justify-center">
                <Heart size={18} className="text-white" fill="white" />
              </div>
              <div>
                <span className="block text-xl font-bold tracking-[0.12em] text-white leading-none">
                  SOLACE
                </span>
                <span className="block text-[11px] tracking-[0.18em] uppercase text-[#C9C2B6] mt-1">
                  The Gift of Warmth
                </span>
              </div>
            </Link>
            <p className="text-base text-[#D2DADC] leading-7 mt-4 max-w-sm">
              No one should feel cold, forgotten, or alone. Kindness made simple
              for elders, children, and neighbours.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-[#E6B86A] mb-4">
              Ways to Take Part
            </h4>
            <ul className="space-y-2.5 text-base text-[#DCE3E6]">
              <li><Link to="/" className="hover:text-[#E6B86A] transition">Choose Your Role</Link></li>
              <li><Link to="/elder" className="hover:text-[#E6B86A] transition">Elder / Living Alone Space</Link></li>
              <li><Link to="/request" className="hover:text-[#E6B86A] transition">Ask for Help</Link></li>
              <li><Link to="/report" className="hover:text-[#E6B86A] transition">Report Someone in Need</Link></li>
              <li><Link to="/share" className="hover:text-[#E6B86A] transition">Give Warmth (Donate)</Link></li>
              <li><Link to="/volunteer" className="hover:text-[#E6B86A] transition">Volunteer &amp; Deliver</Link></li>
              <li><Link to="/impact" className="hover:text-[#E6B86A] transition">Our Impact &amp; Kindness Tree</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-[#E6B86A] mb-4">
              Your Safety First
            </h4>
            <p className="text-sm text-[#D2DADC] leading-6">
              SOLACE is a community care platform—not an emergency, medical, or
              veterinary service. Your home address and phone number are never
              shown publicly.
            </p>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-[#B8C4C8]">
          <p>SOLACE — The Gift of Warmth • Winter Hacks 2026 (Team VibeCraft)</p>
          <p>Built with care, dignity, and warmth.</p>
        </div>
      </div>
    </footer>
  );
}
