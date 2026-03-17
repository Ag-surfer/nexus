"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface NavItemProps {
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  shortcut?: string;
}

export const navItemVariants = {
  hidden: { opacity: 0, x: -12 },
  visible: { opacity: 1, x: 0 },
};

export function NavItem({ href, icon: Icon, label, shortcut }: NavItemProps) {
  const pathname = usePathname();
  const isActive = pathname === href;

  return (
    <motion.li variants={navItemVariants}>
      <Link
        href={href}
        className={cn(
          "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
          isActive
            ? "bg-garden-gold-soft text-garden-gold font-semibold"
            : "text-garden-text-muted hover:text-garden-text hover:bg-garden-surface-hover"
        )}
      >
        <Icon className="h-5 w-5 shrink-0" />
        <span className="hidden lg:block flex-1 truncate">{label}</span>
        {shortcut && (
          <kbd className="hidden lg:inline-flex ml-auto text-[10px] text-garden-text-faint font-mono">
            {shortcut}
          </kbd>
        )}
      </Link>
    </motion.li>
  );
}
