import { useState } from "react";
import {
  Heart,
  Menu,
  X,
  ArrowLeftRight,
  UserCheck,
  Sparkles,
} from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";

const ROLE_NAV_LINKS = {
  elder: [
    { to: "/elder", label: "Elder Home" },
    { to: "/generations", label: "Friendly Chats & Recipes" },
    { to: "/impact", label: "Our Impact" },
  ],
  requester: [
    { to: "/request", label: "Ask for Help" },
    { to: "/generations", label: "Friendly Chats" },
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
    { to: "/generations", label: "Generations Connect" },
  ],
};

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const auth = useAuth();
  const user = auth?.user;
  const activeRole = auth?.activeRole;

  const isStartPage = location.pathname === "/";
  const navLinks =
    !activeRole || isStartPage
      ? ROLE_NAV_LINKS.default
      : ROLE_NAV_LINKS[activeRole.key] || ROLE_NAV_LINKS.default;

  return (
    <header className="w-full bg-[#FBF8F3]/95 backdrop-blur-sm sticky top-0 z-50 border-b border-[#E5DDD0]">
      <nav
        aria-label="Primary navigation"
        className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 py-4 flex items-center justify-between gap-4"
      >
        {/* Logo */}
        <Link to="/" className="flex items-center gap-3 shrink-0">
          <div className="w-11 h-11 bg-[#B85D3B] rounded-full flex items-center justify-center shrink-0 shadow-sm">
            <Heart size={20} className="text-white" fill="white" />
          </div>

          <div>
            <span className="block text-2xl font-bold tracking-[0.12em] text-[#1D2D35] leading-none">
              SOLACE
            </span>
            <span className="block text-[11px] tracking-[0.18em] uppercase text-[#5C6468] mt-1 font-medium">
              The Gift of Warmth
            </span>
          </div>
        </Link>

        {/* Role-Adaptive Navigation Links */}
        <div className="hidden lg:flex items-center gap-6 xl:gap-7 text-[15px] font-medium text-[#1D2D35]">
          {navLinks.map((link) => {
            const isActive = location.pathname === link.to;
            return (
              <Link
                key={link.to}
                to={link.to}
                className={`whitespace-nowrap transition-colors py-1 ${
                  isActive
                    ? "text-[#B85D3B] font-semibold"
                    : "hover:text-[#B85D3B]"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </div>

        {/* Right Actions */}
        <div className="hidden md:flex items-center gap-3 shrink-0">
          {activeRole && !isStartPage && (
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#1D2D35] bg-[#F3ECE1] hover:bg-[#EAE0D0] border border-[#E5DDD0] px-4 py-2.5 rounded-full transition whitespace-nowrap"
            >
              <ArrowLeftRight size={15} className="text-[#B85D3B]" />
              <span>Switch Role</span>
            </Link>
          )}

          {activeRole && isStartPage ? (
            <Link
              to={activeRole.homePath}
              className="inline-flex items-center gap-2 text-sm font-semibold text-white px-5 py-2.5 rounded-full transition whitespace-nowrap shadow-sm"
              style={{ backgroundColor: activeRole.accent }}
            >
              <Sparkles size={15} />
              <span>Continue as {activeRole.shortLabel}</span>
            </Link>
          ) : (
            <Link
              to="/login"
              className="inline-flex items-center gap-2 text-[15px] font-semibold text-[#1D2D35] hover:text-[#B85D3B] transition-colors whitespace-nowrap px-3.5 py-2 rounded-full hover:bg-[#F3ECE1]"
            >
              {user ? (
                <>
                  <UserCheck size={17} style={{ color: activeRole?.accent || "#4A6B57" }} />
                  <span>{user.displayName.split(" ")[0]}</span>
                  {activeRole && (
                    <span className="hidden xl:inline text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[#F3ECE1] text-[#5C6468]">
                      {activeRole.shortLabel}
                    </span>
                  )}
                </>
              ) : (
                "My Profile"
              )}
            </Link>
          )}
        </div>

        {/* Mobile & Tablet Menu Toggle */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          className="lg:hidden p-2.5 -mr-2 text-[#1D2D35] hover:text-[#B85D3B] transition-colors rounded-xl hover:bg-[#F3ECE1]"
          aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileMenuOpen}
        >
          {mobileMenuOpen ? <X size={26} /> : <Menu size={26} />}
        </button>
      </nav>

      {/* Responsive Dropdown Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-[#E5DDD0] bg-[#FBF8F3] px-6 sm:px-8 py-6">
          <div className="max-w-7xl mx-auto flex flex-col gap-3">
            {activeRole && (
              <div className="pb-3 mb-1 border-b border-[#E5DDD0] flex items-center justify-between">
                <div>
                  <p className="text-xs uppercase tracking-wider font-bold text-[#5C6468]">
                    Current Mode
                  </p>
                  <p className="font-semibold text-[#1D2D35]">
                    {activeRole.title}
                  </p>
                </div>
                <Link
                  to="/"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-sm font-semibold text-[#B85D3B] underline"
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
                    ? "text-[#B85D3B] font-semibold"
                    : "text-[#1D2D35] hover:text-[#B85D3B]"
                }`}
              >
                {link.label}
              </Link>
            ))}

            <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-4 mt-2 border-t border-[#E5DDD0] md:hidden">
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="text-base font-semibold text-[#1D2D35] hover:text-[#B85D3B] transition-colors py-2.5 text-left sm:px-3"
              >
                {user ? `My Profile (${user.displayName})` : "My Profile & Privacy"}
              </Link>

              {activeRole ? (
                <Link
                  to="/"
                  onClick={() => setMobileMenuOpen(false)}
                  className="inline-flex items-center justify-center gap-2 bg-[#1D2D35] text-white px-6 py-3.5 rounded-full text-base font-semibold hover:bg-[#B85D3B] transition duration-300"
                >
                  <ArrowLeftRight size={17} />
                  Switch Role
                </Link>
              ) : (
                <Link
                  to="/impact"
                  onClick={() => setMobileMenuOpen(false)}
                  className="inline-flex items-center justify-center gap-2 bg-[#1D2D35] text-white px-6 py-3.5 rounded-full text-base font-semibold hover:bg-[#B85D3B] transition duration-300"
                >
                  See Community Impact
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
