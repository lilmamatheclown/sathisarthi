import React from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Award,
  Bell,
  BellRing,
  BookOpen,
  Briefcase,
  Building2,
  CalendarCheck,
  CalendarHeart,
  Camera,
  Check,
  CheckCircle2,
  ChevronDown,
  Clapperboard,
  Clock,
  Coffee,
  Compass,
  Copy,
  CreditCard,
  Download,
  ExternalLink,
  FileText,
  Flame,
  Gamepad2,
  Globe,
  Headset,
  Heart,
  HeartHandshake,
  Hourglass,
  Info,
  Landmark,
  Languages,
  LayoutGrid,
  Lock,
  LogOut,
  Mail,
  Map as MapIcon,
  MapPin,
  Megaphone,
  MessageCircle,
  Moon,
  Music,
  Palette,
  PanelTop,
  PartyPopper,
  QrCode,
  Radar,
  Scale,
  Search,
  SearchX,
  Send,
  Share2,
  Shield,
  ShieldAlert,
  ShieldCheck,
  ShoppingBag,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  Star,
  Store,
  Sun,
  Tag,
  Ticket,
  TrendingUp,
  Upload,
  UserPlus,
  Users,
  Utensils,
  Wallet,
  X,
} from 'lucide-react';

interface IconProps {
  name: string;
  filled?: boolean;
  className?: string;
  size?: number;
}

function parseSize(className: string, explicitSize?: number): number {
  if (explicitSize) return explicitSize;
  const match = className.match(/text-\[(\d+)px\]/);
  if (match) return Math.max(12, Math.min(40, Number(match[1])));
  if (className.includes('text-2xl')) return 24;
  if (className.includes('text-xl')) return 20;
  if (className.includes('text-lg')) return 18;
  if (className.includes('text-sm')) return 15;
  if (className.includes('text-xs')) return 14;
  return 18;
}

const LUCIDE_MAP: Record<string, React.ComponentType<{ size?: number; strokeWidth?: number; fill?: string; className?: string; 'aria-hidden'?: boolean }>> = {
  account_balance: Landmark,
  account_balance_wallet: Wallet,
  admin_panel_settings: ShieldCheck,
  apps: LayoutGrid,
  arrow_back: ArrowLeft,
  arrow_forward: ArrowRight,
  award: Award,
  briefcase: Briefcase,
  calendar_today: CalendarCheck,
  campaign: Megaphone,
  celebration: PartyPopper,
  chat: MessageCircle,
  check: Check,
  check_circle: CheckCircle2,
  clock: Clock,
  close: X,
  coffee: Coffee,
  content_copy: Copy,
  credit_card: CreditCard,
  dark_mode: Moon,
  description: FileText,
  download: Download,
  emergency: ShieldAlert,
  emergency_share: AlertTriangle,
  error: AlertTriangle,
  event: CalendarHeart,
  event_available: CalendarCheck,
  expand_more: ChevronDown,
  explore: Compass,
  favorite: Heart,
  flame: Flame,
  gamepad: Gamepad2,
  gavel: Scale,
  gpp_maybe: ShieldAlert,
  grid_view: LayoutGrid,
  heart_handshake: HeartHandshake,
  hourglass_top: Hourglass,
  info: Info,
  ios_share: Share2,
  light_mode: Sun,
  local_cafe: Coffee,
  local_offer: Tag,
  location_city: Building2,
  location_on: MapPin,
  lock: Lock,
  logout: LogOut,
  mail: Mail,
  map: MapIcon,
  menu_book: BookOpen,
  museum: Landmark,
  music: Music,
  notifications: Bell,
  notifications_active: BellRing,
  open_in_new: ExternalLink,
  palette: Palette,
  payments: Wallet,
  pending: Hourglass,
  pending_actions: Hourglass,
  person_add: UserPlus,
  photo_camera: Camera,
  policy: ShieldCheck,
  publish: Upload,
  qr_code_2: QrCode,
  radar: Radar,
  search: Search,
  search_off: SearchX,
  send: Send,
  share: Share2,
  shield: Shield,
  shield_lock: ShieldCheck,
  shopping_bag: ShoppingBag,
  smartphone: Smartphone,
  sparkles: Sparkles,
  star: Star,
  storefront: Store,
  support_agent: Headset,
  task_alt: CheckCircle2,
  theater_comedy: Clapperboard,
  theaters: Ticket,
  tour: Compass,
  translate: Languages,
  trending_up: TrendingUp,
  tune: SlidersHorizontal,
  users: Users,
  utensils: Utensils,
  verified: ShieldCheck,
  verified_user: ShieldCheck,
  web_asset: PanelTop,
  language: Globe,
};

const FILLED_SUPPORTED = new Set([
  'favorite',
  'star',
  'verified_user',
  'shield',
  'shield_lock',
  'check_circle',
  'light_mode',
  'dark_mode',
]);

export const Icon: React.FC<IconProps> = ({
  name,
  filled = false,
  className = '',
  size,
}) => {
  const LucideComp = LUCIDE_MAP[name];
  if (LucideComp) {
    const px = parseSize(className, size);
    const shouldFill = filled && FILLED_SUPPORTED.has(name);
    return (
      <LucideComp
        aria-hidden={true}
        size={px}
        strokeWidth={filled ? 2.15 : 1.9}
        fill={shouldFill ? 'currentColor' : 'none'}
        className={`inline-block shrink-0 ${className}`}
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className={`material-symbols-outlined ${filled ? 'material-symbols-filled' : ''} ${className}`}
    >
      {name}
    </span>
  );
};
