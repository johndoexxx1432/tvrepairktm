import React from "react";

import {
  AcademicCapIcon,
  BoltIcon,
  CheckBadgeIcon,
  ClockIcon,
  Cog6ToothIcon,
  ComputerDesktopIcon,
  CurrencyDollarIcon,
  ShieldCheckIcon,
  SparklesIcon,
  TruckIcon,
  WrenchScrewdriverIcon,
} from "@heroicons/react/24/outline";

const iconMap = {
  repair: WrenchScrewdriverIcon,
  tvRepair: WrenchScrewdriverIcon,
  screenRepair: ComputerDesktopIcon,
  ledRepair: ComputerDesktopIcon,
  lcdRepair: ComputerDesktopIcon,
  smartTv: SparklesIcon,
  installation: Cog6ToothIcon,
  diagnostics: AcademicCapIcon,
  warranty: ShieldCheckIcon,
  fastService: ClockIcon,
  pickup: TruckIcon,
  delivery: TruckIcon,
  power: BoltIcon,
  pricing: CurrencyDollarIcon,
  quality: CheckBadgeIcon,
  default: WrenchScrewdriverIcon,
} satisfies Record<string, React.ComponentType<React.SVGProps<SVGSVGElement>>>;

export const serviceIconMapKeys = Object.keys(iconMap).filter((key) => key !== "default");

const normalizeIconKey = (iconIdentifier?: string) => {
  if (!iconIdentifier) return "default";
  const key = iconIdentifier.trim();
  return key in iconMap ? key : "default";
};

type ServiceIconMapProps = {
  iconIdentifier?: string;
  className?: string;
};

const ServiceIconMap: React.FC<ServiceIconMapProps> = ({ iconIdentifier, className = "h-6 w-6" }) => {
  const Icon = iconMap[normalizeIconKey(iconIdentifier) as keyof typeof iconMap] || iconMap.default;
  return <Icon className={className} aria-hidden />;
};

export default ServiceIconMap;
