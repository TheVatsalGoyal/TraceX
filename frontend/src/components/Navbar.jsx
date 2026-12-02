import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Crosshair,
  Search,
  Bell,
  ShieldCheck,
  User,
  ExternalLink,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { AnimatedNavFramer } from '@/components/ui/navigation-menu';
import { cn } from '@/lib/utils';
import { getCurrentUser, getHealth, getNotifications, loginSession } from '@/services/api';

const AVAILABLE_ROLES = [
  { role: 'Special Agent', name: 'SA D. Vance', unit: 'Cyber Taskforce' },
  { role: 'Forensic Analyst', name: 'FA M. Kapoor', unit: 'MO Behavioral Lab' },
  { role: 'Senior Prosecutor', name: 'AUSA R. Sterling', unit: 'DOJ Organized Crime' },
];

export default function Navbar({ onOpenSearch }) {
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);
  const [engineStats, setEngineStats] = useState({ status: 'ONLINE', indexed_cases: 25 });
  const [notifications, setNotifications] = useState([]);
  const [userSession, setUserSession] = useState({
    sub: 'SA D. Vance',
    role: 'Special Agent',
    unit: 'Cyber Taskforce',
    clearance: 'TS // SCI',
  });
  const notificationRef = useRef(null);
  const roleRef = useRef(null);

  const loadHeaderState = () => {
    getHealth()
      .then((res) => {
        if (res.data) setEngineStats(res.data);
      })
      .catch(() => {
        setEngineStats({ status: 'OFFLINE (MOCK)', indexed_cases: 6 });
      });

    getNotifications()
      .then((res) => {
        if (res.data?.notifications) setNotifications(res.data.notifications);
      })
      .catch(() => {});
  };

  useEffect(() => {
    loadHeaderState();
    getCurrentUser()
      .then((res) => {
        if (res.data?.user) setUserSession(res.data.user);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    function handleClickOutside(event) {
      if (notificationRef.current && !notificationRef.current.contains(event.target)) {
        setNotificationsOpen(false);
      }
      if (roleRef.current && !roleRef.current.contains(event.target)) {
        setRoleMenuOpen(false);
      }
    }
    if (notificationsOpen || roleMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [notificationsOpen, roleMenuOpen]);

  const handleSwitchRole = async (entry) => {
    try {
      const res = await loginSession(entry.name, entry.role);
      if (res.data?.user) setUserSession(res.data.user);
      toast.success(`Switched session to ${entry.name} (${entry.role})`, { icon: '🔐' });
      loadHeaderState();
    } catch {
      toast.error('Failed to update investigator role');
    } finally {
      setRoleMenuOpen(false);
    }
  };

  return (
    <header className="fixed top-0 left-0 right-0 h-16 bg-[#0B0C0E]/95 backdrop-blur-xl z-40 border-b border-[#2A2E35] select-none">
      <div className="h-16 w-full px-3 lg:px-5 flex items-center justify-between gap-2 lg:gap-4">
        {/* Left: Brand & Engine Status */}
        <div className="flex items-center gap-2.5 shrink-0">
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-8 h-8 rounded-lg bg-[#141619] border border-[#3B424D] flex items-center justify-center transition-transform group-hover:scale-105">
              <Crosshair className="w-4 h-4 text-[#F3F4F6]" />
            </div>
            <div className="flex flex-col justify-center">
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-bold tracking-wider text-[#F3F4F6] uppercase">TRACEX</span>
                <span className="font-mono text-[9px] px-1.5 py-0.2 rounded bg-[#232830] text-[#F3F4F6] font-semibold border border-[#3B424D]">
                  PRO
                </span>
              </div>
              <span className="font-mono text-[8px] text-[#6B7280] tracking-tight hidden 2xl:inline">
                NEURAL INTEL // {userSession.clearance}
              </span>
            </div>
          </Link>

          <div className="hidden 2xl:flex items-center gap-2 px-2.5 py-1 rounded bg-[#141619] border border-[#2A2E35]">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#10B981] opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#10B981]"></span>
            </span>
            <span className="font-mono text-[11px] text-[#9CA3AF]">
              AI Engine: v4.8 {engineStats.status} ({engineStats.indexed_cases})
            </span>
          </div>
        </div>

        {/* Center: Animated Framer Nav Pill */}
        <div className="flex-1 flex items-center justify-center min-w-0 px-1 sm:px-2">
          <AnimatedNavFramer />
        </div>

        {/* Right: Search, Notification Option, Security & Profile */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          <button
            onClick={onOpenSearch}
            className="hidden xl:flex items-center gap-2 px-2.5 py-1.5 bg-[#141619] rounded-lg border border-[#2A2E35] hover:border-[#3B424D] text-[#9CA3AF] hover:text-[#F3F4F6] transition-colors cursor-pointer group shrink-0"
            title="Quick Search (⌘K)"
          >
            <Search className="w-3.5 h-3.5 text-[#6B7280] group-hover:text-white transition-colors" />
            <span className="text-xs">Search...</span>
            <span className="font-mono text-[10px] px-1.5 py-0.2 rounded bg-[#232830] text-[#6B7280] border border-[#2A2E35]">
              ⌘K
            </span>
          </button>

          <button
            onClick={onOpenSearch}
            className="flex xl:hidden items-center justify-center w-8 h-8 rounded-lg bg-[#141619] border border-[#2A2E35] hover:border-[#3B424D] text-[#9CA3AF] hover:text-[#F3F4F6] transition-colors cursor-pointer shrink-0"
            title="Quick Search (⌘K)"
          >
            <Search className="w-3.5 h-3.5 text-[#6B7280]" />
          </button>

          {/* Notifications Option */}
          <div className="relative shrink-0" ref={notificationRef}>
            <button
              onClick={() => {
                if (!notificationsOpen) loadHeaderState();
                setNotificationsOpen(!notificationsOpen);
              }}
              className={cn(
                'relative p-2 rounded-lg bg-[#141619] border text-[#9CA3AF] hover:text-[#F3F4F6] cursor-pointer transition-colors shrink-0',
                notificationsOpen ? 'border-white/50 text-white bg-[#1D2024]' : 'border-[#2A2E35] hover:border-[#3B424D]'
              )}
              title="Active Intelligence Alerts"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#EF4444] text-white font-mono text-[8px] font-bold shadow-sm">
                {notifications.length || 3}
              </span>
            </button>

            {notificationsOpen && (
              <div className="absolute right-0 top-12 w-80 sm:w-88 bg-[#141619] border border-[#2A2E35] rounded-xl shadow-2xl p-3.5 z-50 animate-in fade-in-0 zoom-in-95 duration-150">
                <div className="flex items-center justify-between pb-2.5 border-b border-[#2A2E35]">
                  <div className="flex items-center gap-2">
                    <Bell className="w-3.5 h-3.5 text-[#EF4444]" />
                    <span className="text-xs font-bold tracking-wider text-[#F3F4F6] uppercase font-mono">
                      Intelligence Alerts ({notifications.length})
                    </span>
                  </div>
                  <span className="text-[10px] font-mono text-[#10B981] bg-[#10B981]/10 px-1.5 py-0.5 rounded border border-[#10B981]/30">
                    LIVE AUDIT
                  </span>
                </div>

                <div className="mt-2.5 space-y-2 max-h-72 overflow-y-auto pr-1">
                  {notifications.map((n, idx) => (
                    <div
                      key={n.id || idx}
                      className="p-2.5 rounded-lg bg-[#0E1013] border border-[#2A2E35] hover:border-[#3B424D] transition-colors"
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className={`font-mono text-[10px] font-semibold ${
                            n.level === 'CRITICAL'
                              ? 'text-[#EF4444]'
                              : n.level === 'ELEVATED'
                              ? 'text-[#F59E0B]'
                              : 'text-[#10B981]'
                          }`}
                        >
                          {n.tag}
                        </span>
                        <span className="text-[10px] text-[#6B7280] font-mono">{n.time}</span>
                      </div>
                      <p className="text-xs text-[#E5E7EB] mt-1 font-medium leading-snug">
                        {n.message}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="mt-2.5 pt-2 border-t border-[#2A2E35] flex items-center justify-between text-[11px]">
                  <button
                    onClick={() => setNotificationsOpen(false)}
                    className="text-[#9CA3AF] hover:text-[#F3F4F6] transition-colors cursor-pointer"
                  >
                    Dismiss
                  </button>
                  <Link
                    to="/cases"
                    onClick={() => setNotificationsOpen(false)}
                    className="text-white font-medium hover:underline flex items-center gap-1"
                  >
                    All Dossiers <ExternalLink className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* Security Status */}
          <div className="hidden 2xl:flex items-center gap-1.5 px-2 py-1 rounded-lg bg-[#141619] border border-[#2A2E35] shrink-0">
            <ShieldCheck className="w-3.5 h-3.5 text-[#10B981]" />
            <span className="font-mono text-[10px] text-[#9CA3AF]">
              HMAC // RBAC
            </span>
          </div>

          {/* User Profile & Role Switcher */}
          <div className="relative pl-1.5 sm:pl-2 border-l border-[#2A2E35] shrink-0" ref={roleRef}>
            <button
              onClick={() => setRoleMenuOpen(!roleMenuOpen)}
              className="flex items-center gap-2 cursor-pointer text-left hover:opacity-90"
              title="Switch Investigator Role (RBAC)"
            >
              <div className="w-8 h-8 rounded-lg bg-[#1D2024] border border-[#2A2E35] flex items-center justify-center text-[#F3F4F6] shrink-0">
                <User className="w-4 h-4" />
              </div>
              <div className="hidden lg:flex flex-col text-left">
                <span className="text-xs leading-tight text-[#F3F4F6] font-semibold whitespace-nowrap">
                  {userSession.sub}
                </span>
                <span className="font-mono text-[9px] text-[#6B7280] leading-none whitespace-nowrap">
                  {userSession.role}
                </span>
              </div>
            </button>

            {roleMenuOpen && (
              <div className="absolute right-0 top-12 w-64 bg-[#141619] border border-[#3B424D] rounded-xl shadow-2xl p-2 z-50">
                <div className="px-2 py-1.5 border-b border-[#2A2E35] mb-1">
                  <span className="font-mono text-[10px] text-[#6B7280] uppercase font-semibold">
                    RBAC Session Switcher
                  </span>
                </div>
                {AVAILABLE_ROLES.map((item) => (
                  <button
                    key={item.role}
                    onClick={() => handleSwitchRole(item)}
                    className={cn(
                      'w-full text-left p-2 rounded-lg flex flex-col transition-colors cursor-pointer',
                      userSession.role === item.role
                        ? 'bg-white text-[#0B0C0E]'
                        : 'hover:bg-[#1D2024] text-[#F3F4F6]'
                    )}
                  >
                    <span className="text-xs font-semibold">{item.name}</span>
                    <span
                      className={cn(
                        'font-mono text-[10px]',
                        userSession.role === item.role ? 'text-[#0B0C0E]/70' : 'text-[#9CA3AF]'
                      )}
                    >
                      {item.role} • {item.unit}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
