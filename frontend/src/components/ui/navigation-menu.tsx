"use client";

import * as React from "react";
import { NavLink, useLocation } from "react-router-dom";
import { motion, useScroll, useMotionValueEvent } from "framer-motion";
import { 
  Crosshair, 
  Menu,
  LayoutDashboard,
  BrainCircuit,
  Network,
  Clock,
  Compass,
  PhoneCall,
  FileCheck2,
  FolderKanban
} from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { name: "Overview", href: "/", icon: LayoutDashboard },
  { name: "MO Matcher", href: "/mo-matcher", icon: BrainCircuit, badge: "AI" },
  { name: "Link Analysis", href: "/link-analysis", icon: Network },
  { name: "Timeline", href: "/timeline", icon: Clock },
  { name: "Geospatial", href: "/geospatial", icon: Compass },
  { name: "CDRs & Ledger", href: "/cdrs-ledger", icon: PhoneCall },
  { name: "Dossier", href: "/dossier", icon: FileCheck2 },
  { name: "Repository", href: "/cases", icon: FolderKanban },
];

const EXPAND_SCROLL_THRESHOLD = 60;

const containerVariants = {
  expanded: {
    y: 0,
    opacity: 1,
    width: "auto",
    transition: {
      y: { type: "spring", damping: 18, stiffness: 250 },
      opacity: { duration: 0.25 },
      type: "spring",
      damping: 20,
      stiffness: 300,
      staggerChildren: 0.03,
      delayChildren: 0.05,
    },
  },
  collapsed: {
    y: 0,
    opacity: 1,
    width: "2.75rem",
    transition: {
      type: "spring",
      damping: 20,
      stiffness: 300,
      when: "afterChildren",
      staggerChildren: 0.02,
      staggerDirection: -1,
    },
  },
};

const logoVariants = {
  expanded: { opacity: 1, x: 0, rotate: 0, transition: { type: "spring", damping: 15 } },
  collapsed: { opacity: 0, x: -16, rotate: -180, transition: { duration: 0.2 } },
};

const itemVariants = {
  expanded: { opacity: 1, x: 0, scale: 1, transition: { type: "spring", damping: 15 } },
  collapsed: { opacity: 0, x: -12, scale: 0.95, transition: { duration: 0.15 } },
};

const collapsedIconVariants = {
  expanded: { opacity: 0, scale: 0.7, transition: { duration: 0.15 } },
  collapsed: { 
    opacity: 1, 
    scale: 1,
    transition: {
      type: "spring",
      damping: 15,
      stiffness: 300,
      delay: 0.1,
    }
  },
};

export function AnimatedNavFramer({ className }: { className?: string }) {
  const [isExpanded, setExpanded] = React.useState(true);
  const location = useLocation();
  
  const { scrollY } = useScroll();
  const lastScrollY = React.useRef(0);
  const scrollPositionOnCollapse = React.useRef(0);

  useMotionValueEvent(scrollY, "change", (latest) => {
    const previous = lastScrollY.current;
    
    if (isExpanded && latest > previous && latest > 120) {
      setExpanded(false);
      scrollPositionOnCollapse.current = latest; 
    } 
    else if (!isExpanded && latest < previous && (scrollPositionOnCollapse.current - latest > EXPAND_SCROLL_THRESHOLD)) {
      setExpanded(true);
    }
    
    lastScrollY.current = latest;
  });

  const handleNavClick = (e: React.MouseEvent) => {
    if (!isExpanded) {
      e.preventDefault();
      setExpanded(true);
    }
  };

  return (
    <div className={cn("fixed top-3 left-1/2 -translate-x-1/2 z-50 pointer-events-auto select-none", className)}>
      <motion.nav
        initial={{ y: -50, opacity: 0 }}
        animate={isExpanded ? "expanded" : "collapsed"}
        variants={containerVariants}
        whileHover={!isExpanded ? { scale: 1.08 } : {}}
        whileTap={!isExpanded ? { scale: 0.96 } : {}}
        onClick={handleNavClick}
        className={cn(
          "relative flex items-center overflow-hidden rounded-full border border-[#3B424D] bg-[#0E1013] shadow-2xl backdrop-blur-xl h-10 transition-colors",
          !isExpanded && "cursor-pointer justify-center hover:border-white/50 bg-[#141619]"
        )}
      >
        {/* Emblem on the left */}
        <motion.div
          variants={logoVariants}
          className="flex-shrink-0 flex items-center justify-center pl-3 pr-1.5"
        >
          <div className="w-5 h-5 rounded-full bg-[#1D2024] border border-[#3B424D] flex items-center justify-center">
            <Crosshair className="h-3 w-3 text-white" />
          </div>
        </motion.div>
        
        {/* Navigation Items (Overview to Repository) */}
        <motion.div
          className={cn(
            "flex items-center gap-0.5 sm:gap-1 pr-2.5 pl-0.5",
            !isExpanded && "pointer-events-none"
          )}
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = item.href === "/" 
              ? location.pathname === "/" 
              : location.pathname.startsWith(item.href);

            return (
              <motion.div key={item.name} variants={itemVariants}>
                <NavLink
                  to={item.href}
                  end={item.href === "/"}
                  onClick={(e) => e.stopPropagation()}
                  className={cn(
                    "flex items-center gap-1 text-[11px] font-medium rounded-full px-2 py-1 transition-all duration-150 select-none whitespace-nowrap",
                    isActive
                      ? "bg-white text-[#0B0C0E] font-semibold shadow-xs"
                      : "text-[#9CA3AF] hover:text-[#F3F4F6] hover:bg-white/[0.08]"
                  )}
                >
                  <Icon className="h-3 w-3 shrink-0" />
                  <span>{item.name}</span>
                  {item.badge && (
                    <span className={cn(
                      "font-mono text-[8px] px-1 py-0.2 rounded font-bold leading-none",
                      isActive 
                        ? "bg-[#0B0C0E] text-white" 
                        : "bg-[#232830] text-[#10B981]"
                    )}>
                      {item.badge}
                    </span>
                  )}
                </NavLink>
              </motion.div>
            );
          })}
        </motion.div>
        
        {/* Collapsed State Icon */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <motion.div
            variants={collapsedIconVariants}
            animate={isExpanded ? "expanded" : "collapsed"}
          >
            <Menu className="h-4 w-4 text-white" />
          </motion.div>
        </div>
      </motion.nav>
    </div>
  );
}

export default AnimatedNavFramer;
