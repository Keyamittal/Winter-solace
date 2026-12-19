import { useState } from "react";
import { Menu, X, UserCheck } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import WinterGarland from "../common/WinterGarland";
import SolaceLogo from "../common/SolaceLogo";

const ROLE_NAV_LINKS = {
  elder: [
    { to: "/elder", label: "Elder Home" },
    { to: "/impact", label: "Our Impact" },
  ],
  requester: [
    { to: "/request", label: "Ask for Help" },
    { to: "/impact", label: "Our Impact" },
  ],
  reporter: [
    { to: "/report", label: "Report Someone in Need" },
    { to: "/share", label: "Give Warmth" },
    { to: "/volunteer", label: "Helper Check-Ins" },
    { to: "/impact", label: "Our Impact" },
  ],
  donor: [
    { to: "/share", label: "Give Warmth" },
    { to: "/report", label: "Community Needs" },
    { to: "/volunteer", label: "Volunteer Hub" },
    { to: "/impact", label: "Our Impact" },
  ],
  volunteer: [
    { to: "/volunteer", label: "Deliveries & Check-Ins" },
    { to: "/report", label: "Community Sightings" },
    { to: "/share", label: "Give Warmth" },
    { to: "/impact", label: "Our Impact" },
  ],
  default: [
    { to: "/impact", label: "Our Impact & Tree" },
  ],
};

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const auth = useAuth();
  const user = auth?.user;
  const activeRole = auth?.activeRole;

  const isStartPage = location.pathname === "/";
  const isImpactPage = location.pathname === "/impact";
  const navLinks = isImpactPage
    ? [
        { to: "/", label: "Dashboard" },
        { to: "/impact", label: "Our Impact" },
      ]
    : !activeRole || isStartPage
      ? ROLE_NAV_LINKS.default
      : ROLE_NAV_LINKS[activeRole.key] || ROLE_NAV_LINKS.default;

  return (
    <header className="w-full bg-[#0E1E2B]/95 backdrop-blur-sm sticky top-0 z-50 border-b border-[#8FB7D6]/20">
      <nav
        aria-label="Primary navigation"
        className="relative max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 py-4 flex items-center justify-between gap-4"
      >
        {/* Logo */}
        <Link to="/" className="flex items-center gap-3 shrink-0">
          <SolaceLogo size={44} />

          <div>
            <span className="block text-2xl font-bold tracking-[0.12em] text-[#EEF5FB] leading-none">
              SOLACE
            </span>
            <span className="block text-[11px] tracking-[0.14em] uppercase text-[#A9CBE4] mt-1 font-medium">
              Where every heart finds warmth.
            </span>
          </div>
        </Link>

        {/* Role-Adaptive Navigation Links (truly centered) */}
        <div className="hidden lg:flex lg:absolute lg:left-1/2 lg:-translate-x-1/2 items-center gap-6 xl:gap-7 text-[15px] font-medium text-[#DCEAF5]">
          {navLinks.map((link) => {
            const isActive = location.pathname === link.to;
            return (
              <Link
                key={link.to}
                to={link.to}
                className={`whitespace-nowrap transition-colors py-1 ${
                  isActive
                    ? "text-[#8EC2E6] font-semibold"
                    : "text-[#DCEAF5] hover:text-[#8EC2E6]"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </div>

        {/* Right Actions */}
        <div className="hidden md:flex items-center gap-3 shrink-0">
          <Link
            to="/login"
            className="inline-flex items-center gap-2 text-[15px] font-semibold text-[#EEF5FB] hover:text-[#8EC2E6] transition-colors whitespace-nowrap px-3.5 py-2 rounded-full hover:bg-[#193347]"
          >
            {user ? (
              <>
                <UserCheck size={17} className="text-[#8EC2E6]" />
                <span>{user.displayName.split(" ")[0]}</span>
                {activeRole && (
                  <span className="hidden xl:inline text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[#193347] text-[#C4DAE9] border border-[#8FB7D6]/25">
                    {activeRole.shortLabel}
                  </span>
                )}
              </>
            ) : (
              "My Profile"
            )}
          </Link>
        </div>

        {/* Mobile & Tablet Menu Toggle */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          className="lg:hidden p-2.5 -mr-2 text-[#EEF5FB] hover:text-[#8EC2E6] transition-colors rounded-xl hover:bg-[#193347]"
          aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileMenuOpen}
        >
          {mobileMenuOpen ? <X size={26} /> : <Menu size={26} />}
        </button>
      </nav>

      {/* Responsive Dropdown Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-[#8FB7D6]/20 bg-[#0E1E2B] px-6 sm:px-8 py-6">
          <div className="max-w-7xl mx-auto flex flex-col gap-3">
            {activeRole && (
              <div className="pb-3 mb-1 border-b border-[#8FB7D6]/20 flex items-center justify-between">
                <div>
                  <p className="text-xs uppercase tracking-wider font-bold text-[#A9CBE4]">
                    Current Mode
                  </p>
                  <p className="font-semibold text-[#EEF5FB]">
                    {activeRole.title}
                  </p>
                </div>
                <Link
                  to="/"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-sm font-semibold text-[#8EC2E6] underline"
                >
                  Switch
                </Link>
              </div>
            )}

            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setMobileMenuOpen(false)}
                className={`text-lg font-medium py-2 transition-colors ${
                  location.pathname === link.to
                    ? "text-[#8EC2E6] font-semibold"
                    : "text-[#DCEAF5] hover:text-[#8EC2E6]"
                }`}
              >
                {link.label}
              </Link>
            ))}

            <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-4 mt-2 border-t border-[#8FB7D6]/20 md:hidden">
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="text-base font-semibold text-[#EEF5FB] hover:text-[#8EC2E6] transition-colors py-2.5 text-left sm:px-3"
              >
                {user ? `My Profile (${user.displayName})` : "My Profile & Privacy"}
              </Link>

              <Link
                to="/impact"
                onClick={() => setMobileMenuOpen(false)}
                className="inline-flex items-center justify-center gap-2 bg-[#1D3E58] text-[#EEF5FB] border border-[#8FB7D6]/30 px-6 py-3.5 rounded-full text-base font-semibold hover:bg-[#275172] transition duration-300"
              >
                See Community Impact
              </Link>
            </div>
          </div>
        </div>
      )}
      <WinterGarland />
    </header>
  );
}
