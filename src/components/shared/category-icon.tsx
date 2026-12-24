"use client";

import {
  FlaskConical,
  Factory,
  SprayCan,
  Sparkles,
  ShieldCheck,
  Microscope,
  Waves,
  Droplets,
  Atom,
  ShieldPlus,
  Blend,
  Droplet,
  Beaker,
  Package,
  type LucideIcon,
} from "lucide-react";

const iconMap: Record<string, LucideIcon> = {
  FlaskConical,
  Factory,
  SprayCan,
  Sparkles,
  ShieldCheck,
  Microscope,
  Waves,
  Droplets,
  Atom,
  ShieldPlus,
  Blend,
  Droplet,
  Beaker,
  Package,
};

export function CategoryIcon({
  name,
  className,
}: {
  name: string;
  className?: string;
}) {
  const Icon = iconMap[name] ?? FlaskConical;
  return <Icon className={className} aria-hidden />;
}
