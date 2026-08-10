/**
 * Explicit icon registry.
 *
 * Data files reference icons by string name; importing them individually here
 * (rather than `import * as icons`) keeps tree-shaking intact — only these
 * icons ever reach the bundle.
 */
import {
  AlertTriangle,
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  BrainCircuit,
  Calculator,
  Calendar,
  Check,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  ClipboardCheck,
  ClipboardList,
  CloudRain,
  CloudSun,
  Code2,
  Compass,
  Component,
  Copy,
  Cpu,
  Database,
  Download,
  Droplets,
  ExternalLink,
  FileCheck2,
  FileSpreadsheet,
  FileText,
  Filter,
  Fingerprint,
  Github,
  GitBranch,
  GitCompareArrows,
  GraduationCap,
  Hammer,
  Hexagon,
  Layers,
  LineChart,
  Linkedin,
  ListFilter,
  Mail,
  MapPin,
  Menu,
  MessageSquare,
  MonitorSmartphone,
  MousePointerClick,
  Network,
  PenTool,
  Phone,
  Presentation,
  Route,
  ScanSearch,
  School,
  ScrollText,
  Search,
  Send,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Sprout,
  Sun,
  TerminalSquare,
  TestTube2,
  Thermometer,
  TrendingUp,
  Webhook,
  Workflow,
  Wrench,
  X,
} from 'lucide-react';

const registry = {
  AlertTriangle,
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  BrainCircuit,
  Calculator,
  Calendar,
  Check,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  ClipboardCheck,
  ClipboardList,
  CloudRain,
  CloudSun,
  Code2,
  Compass,
  Component,
  Copy,
  Cpu,
  Database,
  Download,
  Droplets,
  ExternalLink,
  FileCheck2,
  FileSpreadsheet,
  FileText,
  Filter,
  Fingerprint,
  GitBranch,
  GitCompareArrows,
  Github,
  GraduationCap,
  Hammer,
  Hexagon,
  Layers,
  LineChart,
  Linkedin,
  ListFilter,
  Mail,
  MapPin,
  Menu,
  MessageSquare,
  MonitorSmartphone,
  MousePointerClick,
  Network,
  PenTool,
  Phone,
  Presentation,
  Route,
  ScanSearch,
  School,
  ScrollText,
  Search,
  Send,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Sprout,
  Sun,
  TerminalSquare,
  TestTube2,
  Thermometer,
  TrendingUp,
  Webhook,
  Workflow,
  Wrench,
  X,
};

/**
 * Renders a registered icon by name. Falls back to a neutral dot so a missing
 * name never breaks a layout. Decorative by default — pass a `title` only when
 * the icon carries meaning no adjacent text already conveys.
 */
export default function Icon({ name, className = 'h-5 w-5', strokeWidth = 1.6, title, ...rest }) {
  const Glyph = registry[name];

  if (!Glyph) {
    return <span className={`inline-block rounded-full bg-fg-dim/40 ${className}`} aria-hidden="true" />;
  }

  return (
    <Glyph
      className={className}
      strokeWidth={strokeWidth}
      aria-hidden={title ? undefined : true}
      role={title ? 'img' : undefined}
      aria-label={title}
      {...rest}
    />
  );
}

export { registry as iconRegistry };
