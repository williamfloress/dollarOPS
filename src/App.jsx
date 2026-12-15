import React, { useState, useMemo, useEffect, useCallback, useRef } from 'react';
import { 
  Calendar, 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  PieChart, 
  Plus, 
  Trash2, 
  X, 
  ChevronLeft, 
  ChevronRight,
  ChevronDown,
  ChevronUp, 
  Save,
  Settings,
  Edit2,
  ArrowLeft,
  BarChart3,
  Target,
  Download,
  Activity,
  MousePointerClick,
  Image as ImageIcon, 
  UploadCloud,
  Upload,
  Palette,
  MessageSquare,
  List,
  ExternalLink,
  Sparkles,
  AlertTriangle,
  Play,
  Pause,
  Clock,
  Zap,
  Brain,
  CalendarX,
  LogOut,
  User,
  Trophy
} from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { 
  saveJournalData, 
  loadJournalData, 
  clearJournalData, 
  downloadJournalData, 
  importJournalDataFromFile,
  getStoredChallengeSettings,
  setStoredChallengeSettings,
} from './utils/storage';
import { 
  isSupabaseConfigured, 
  getCurrentUser, 
  signOut,
  uploadImageToStorage,
  deleteImageFromStorage,
  migrateBase64ToStorage
} from './utils/supabase.js';
import { getStorageMode } from './utils/storage.js';
import { Auth } from './components/Auth';
import { ProfileSettings } from './components/ProfileSettings';
import { ChallengeProgress } from './components/ChallengeProgress';

// --- DEFINICIÓN DE TEMAS ---
const THEMES = {
  // Dark Themes
  slate_blue: {
    id: 'slate_blue',
    name: 'Pro Blue',
    type: 'dark',
    colors: {
      bgMain: 'bg-slate-950',
      bgSec: 'bg-slate-900',
      bgCard: 'bg-slate-800',
      bgCard50: 'bg-slate-800/50',
      bgInput: 'bg-slate-900',
      bgHover: 'hover:bg-slate-700',
      border: 'border-slate-700',
      borderSec: 'border-slate-800',
      textMain: 'text-slate-200',
      textSec: 'text-slate-400',
      textMuted: 'text-slate-500',
      accentBg: 'bg-blue-600',
      accentHover: 'hover:bg-blue-500',
      accentText: 'text-blue-500',
      accentRing: 'ring-blue-500',
      accentBorder: 'border-blue-500',
      selection: 'selection:bg-blue-500/30'
    }
  },
  zinc_violet: {
    id: 'zinc_violet',
    name: 'Cyber Violet',
    type: 'dark',
    colors: {
      bgMain: 'bg-zinc-950',
      bgSec: 'bg-zinc-900',
      bgCard: 'bg-zinc-800',
      bgCard50: 'bg-zinc-800/50',
      bgInput: 'bg-zinc-900',
      bgHover: 'hover:bg-zinc-700',
      border: 'border-zinc-700',
      borderSec: 'border-zinc-800',
      textMain: 'text-zinc-200',
      textSec: 'text-zinc-400',
      textMuted: 'text-zinc-500',
      accentBg: 'bg-violet-600',
      accentHover: 'hover:bg-violet-500',
      accentText: 'text-violet-500',
      accentRing: 'ring-violet-500',
      accentBorder: 'border-violet-500',
      selection: 'selection:bg-violet-500/30'
    }
  },
  neutral_emerald: {
    id: 'neutral_emerald',
    name: 'Zen Emerald',
    type: 'dark',
    colors: {
      bgMain: 'bg-neutral-950',
      bgSec: 'bg-neutral-900',
      bgCard: 'bg-neutral-800',
      bgCard50: 'bg-neutral-800/50',
      bgInput: 'bg-neutral-900',
      bgHover: 'hover:bg-neutral-700',
      border: 'border-neutral-700',
      borderSec: 'border-neutral-800',
      textMain: 'text-neutral-200',
      textSec: 'text-neutral-400',
      textMuted: 'text-neutral-500',
      accentBg: 'bg-emerald-600',
      accentHover: 'hover:bg-emerald-500',
      accentText: 'text-emerald-500',
      accentRing: 'ring-emerald-500',
      accentBorder: 'border-emerald-500',
      selection: 'selection:bg-emerald-500/30'
    }
  },
  stone_orange: {
    id: 'stone_orange',
    name: 'Sunset Stone',
    type: 'dark',
    colors: {
      bgMain: 'bg-stone-950',
      bgSec: 'bg-stone-900',
      bgCard: 'bg-stone-800',
      bgCard50: 'bg-stone-800/50',
      bgInput: 'bg-stone-900',
      bgHover: 'hover:bg-stone-700',
      border: 'border-stone-700',
      borderSec: 'border-stone-800',
      textMain: 'text-stone-200',
      textSec: 'text-stone-400',
      textMuted: 'text-stone-500',
      accentBg: 'bg-orange-600',
      accentHover: 'hover:bg-orange-500',
      accentText: 'text-orange-500',
      accentRing: 'ring-orange-500',
      accentBorder: 'border-orange-500',
      selection: 'selection:bg-orange-500/30'
    }
  },
  gray_cyan: {
    id: 'gray_cyan',
    name: 'Ocean Cyan',
    type: 'dark',
    colors: {
      bgMain: 'bg-gray-950',
      bgSec: 'bg-gray-900',
      bgCard: 'bg-gray-800',
      bgCard50: 'bg-gray-800/50',
      bgInput: 'bg-gray-900',
      bgHover: 'hover:bg-gray-700',
      border: 'border-gray-700',
      borderSec: 'border-gray-800',
      textMain: 'text-gray-200',
      textSec: 'text-gray-400',
      textMuted: 'text-gray-500',
      accentBg: 'bg-cyan-600',
      accentHover: 'hover:bg-cyan-500',
      accentText: 'text-cyan-500',
      accentRing: 'ring-cyan-500',
      accentBorder: 'border-cyan-500',
      selection: 'selection:bg-cyan-500/30'
    }
  },
  slate_pink: {
    id: 'slate_pink',
    name: 'Neon Pink',
    type: 'dark',
    colors: {
      bgMain: 'bg-slate-950',
      bgSec: 'bg-slate-900',
      bgCard: 'bg-slate-800',
      bgCard50: 'bg-slate-800/50',
      bgInput: 'bg-slate-900',
      bgHover: 'hover:bg-slate-700',
      border: 'border-slate-700',
      borderSec: 'border-slate-800',
      textMain: 'text-slate-200',
      textSec: 'text-slate-400',
      textMuted: 'text-slate-500',
      accentBg: 'bg-pink-600',
      accentHover: 'hover:bg-pink-500',
      accentText: 'text-pink-500',
      accentRing: 'ring-pink-500',
      accentBorder: 'border-pink-500',
      selection: 'selection:bg-pink-500/30'
    }
  },
  zinc_amber: {
    id: 'zinc_amber',
    name: 'Golden Amber',
    type: 'dark',
    colors: {
      bgMain: 'bg-zinc-950',
      bgSec: 'bg-zinc-900',
      bgCard: 'bg-zinc-800',
      bgCard50: 'bg-zinc-800/50',
      bgInput: 'bg-zinc-900',
      bgHover: 'hover:bg-zinc-700',
      border: 'border-zinc-700',
      borderSec: 'border-zinc-800',
      textMain: 'text-zinc-200',
      textSec: 'text-zinc-400',
      textMuted: 'text-zinc-500',
      accentBg: 'bg-amber-600',
      accentHover: 'hover:bg-amber-500',
      accentText: 'text-amber-500',
      accentRing: 'ring-amber-500',
      accentBorder: 'border-amber-500',
      selection: 'selection:bg-amber-500/30'
    }
  },
  neutral_teal: {
    id: 'neutral_teal',
    name: 'Aqua Teal',
    type: 'dark',
    colors: {
      bgMain: 'bg-neutral-950',
      bgSec: 'bg-neutral-900',
      bgCard: 'bg-neutral-800',
      bgCard50: 'bg-neutral-800/50',
      bgInput: 'bg-neutral-900',
      bgHover: 'hover:bg-neutral-700',
      border: 'border-neutral-700',
      borderSec: 'border-neutral-800',
      textMain: 'text-neutral-200',
      textSec: 'text-neutral-400',
      textMuted: 'text-neutral-500',
      accentBg: 'bg-teal-600',
      accentHover: 'hover:bg-teal-500',
      accentText: 'text-teal-500',
      accentRing: 'ring-teal-500',
      accentBorder: 'border-teal-500',
      selection: 'selection:bg-teal-500/30'
    }
  },
  // Light/Clear Themes
  light_blue: {
    id: 'light_blue',
    name: 'Sky Blue',
    type: 'light',
    colors: {
      bgMain: 'bg-slate-50',
      bgSec: 'bg-white',
      bgCard: 'bg-slate-100',
      bgCard50: 'bg-slate-100/50',
      bgInput: 'bg-white',
      bgHover: 'hover:bg-slate-200',
      border: 'border-slate-300',
      borderSec: 'border-slate-200',
      textMain: 'text-slate-900',
      textSec: 'text-slate-700',
      textMuted: 'text-slate-500',
      accentBg: 'bg-blue-600',
      accentHover: 'hover:bg-blue-500',
      accentText: 'text-blue-600',
      accentRing: 'ring-blue-500',
      accentBorder: 'border-blue-500',
      selection: 'selection:bg-blue-500/30'
    }
  },
  light_violet: {
    id: 'light_violet',
    name: 'Lavender',
    type: 'light',
    colors: {
      bgMain: 'bg-zinc-50',
      bgSec: 'bg-white',
      bgCard: 'bg-zinc-100',
      bgCard50: 'bg-zinc-100/50',
      bgInput: 'bg-white',
      bgHover: 'hover:bg-zinc-200',
      border: 'border-zinc-300',
      borderSec: 'border-zinc-200',
      textMain: 'text-zinc-900',
      textSec: 'text-zinc-700',
      textMuted: 'text-zinc-500',
      accentBg: 'bg-violet-600',
      accentHover: 'hover:bg-violet-500',
      accentText: 'text-violet-600',
      accentRing: 'ring-violet-500',
      accentBorder: 'border-violet-500',
      selection: 'selection:bg-violet-500/30'
    }
  },
  light_emerald: {
    id: 'light_emerald',
    name: 'Mint Fresh',
    type: 'light',
    colors: {
      bgMain: 'bg-neutral-50',
      bgSec: 'bg-white',
      bgCard: 'bg-neutral-100',
      bgCard50: 'bg-neutral-100/50',
      bgInput: 'bg-white',
      bgHover: 'hover:bg-neutral-200',
      border: 'border-neutral-300',
      borderSec: 'border-neutral-200',
      textMain: 'text-neutral-900',
      textSec: 'text-neutral-700',
      textMuted: 'text-neutral-500',
      accentBg: 'bg-emerald-600',
      accentHover: 'hover:bg-emerald-500',
      accentText: 'text-emerald-600',
      accentRing: 'ring-emerald-500',
      accentBorder: 'border-emerald-500',
      selection: 'selection:bg-emerald-500/30'
    }
  },
  light_orange: {
    id: 'light_orange',
    name: 'Peach',
    type: 'light',
    colors: {
      bgMain: 'bg-stone-50',
      bgSec: 'bg-white',
      bgCard: 'bg-stone-100',
      bgCard50: 'bg-stone-100/50',
      bgInput: 'bg-white',
      bgHover: 'hover:bg-stone-200',
      border: 'border-stone-300',
      borderSec: 'border-stone-200',
      textMain: 'text-stone-900',
      textSec: 'text-stone-700',
      textMuted: 'text-stone-500',
      accentBg: 'bg-orange-600',
      accentHover: 'hover:bg-orange-500',
      accentText: 'text-orange-600',
      accentRing: 'ring-orange-500',
      accentBorder: 'border-orange-500',
      selection: 'selection:bg-orange-500/30'
    }
  }
};

// --- Componentes UI Base ---
const Card = ({ children, className = "", theme }) => (
  <div className={twMerge(clsx(theme.bgCard, "rounded-xl border", theme.border, "shadow-sm overflow-hidden"), className)}>
    {children}
  </div>
);

const Button = ({ children, onClick, variant = "primary", className = "", type="button", size="md", theme }) => {
  const baseStyle = "rounded-lg font-medium transition-all flex items-center justify-center gap-2";
  const sizes = { sm: "px-2 py-1 text-xs", md: "px-4 py-2 text-sm", icon: "p-2" };
  const variants = {
    primary: clsx(theme.accentBg, theme.accentHover, "text-white shadow-lg shadow-black/20"),
    danger: "bg-rose-600 hover:bg-rose-500 text-white",
    ghost: clsx(theme.bgHover, theme.textSec),
    outline: clsx("border", theme.border, theme.textSec, theme.bgHover)
  };
  return (
    <button type={type} onClick={onClick} className={twMerge(baseStyle, sizes[size], variants[variant], className)}>
      {children}
    </button>
  );
};

const Input = ({ label, value, onChange, type = "text", placeholder, autoFocus = false, onBlur, onKeyDown, theme, error }) => {
  const ringClass = theme.accentRing === 'ring-blue-500' ? 'focus:ring-blue-500' :
                    theme.accentRing === 'ring-violet-500' ? 'focus:ring-violet-500' :
                    theme.accentRing === 'ring-emerald-500' ? 'focus:ring-emerald-500' :
                    'focus:ring-orange-500';
  return (
    <div className="flex flex-col gap-1 w-full">
      {label && <label className={clsx("text-xs uppercase tracking-wider", theme.textSec, "font-semibold")}>{label}</label>}
      <input 
        type={type} value={value} onChange={onChange} onBlur={onBlur} onKeyDown={onKeyDown} autoFocus={autoFocus} placeholder={placeholder}
        className={clsx(theme.bgInput, theme.textMain, "border px-3 py-2 rounded-lg focus:outline-none focus:ring-2 transition-all placeholder:opacity-40", error ? "border-red-500 focus:ring-red-500" : clsx(theme.border, ringClass))}
      />
      {error && <p className="text-xs text-red-500 font-medium">Este campo es necesario</p>}
    </div>
  );
};

const Select = ({ label, value, onChange, options, theme, error }) => {
  const ringClass = theme.accentRing === 'ring-blue-500' ? 'focus:ring-blue-500' :
                    theme.accentRing === 'ring-violet-500' ? 'focus:ring-violet-500' :
                    theme.accentRing === 'ring-emerald-500' ? 'focus:ring-emerald-500' :
                    'focus:ring-orange-500';
  return (
    <div className="flex flex-col gap-1 w-full">
      {label && <label className={clsx("text-xs uppercase tracking-wider", theme.textSec, "font-semibold")}>{label}</label>}
      <div className="relative">
        <select 
          value={value} onChange={onChange}
          className={clsx(theme.bgInput, "border", theme.textMain, "px-3 py-2 rounded-lg focus:outline-none focus:ring-2 transition-all w-full appearance-none cursor-pointer", error ? "border-red-500 focus:ring-red-500" : clsx(theme.border, ringClass))}
        >
          <option value="" disabled>Seleccionar</option>
          {options.map(opt => <option key={opt} value={opt} className={clsx(theme.bgInput, theme.textMain)}>{opt}</option>)}
        </select>
        <div className={clsx("absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none", theme.textMuted)}>
          <ChevronDown size={14} />
        </div>
      </div>
      {error && <p className="text-xs text-red-500 font-medium">Este campo es necesario</p>}
    </div>
  );
};

// --- Componentes Gráficos ---
const DonutChart = ({ wins, losses, breakEven = 0, size = 60, theme, percentageType = 'winRate', profitPercentage = 0 }) => {
  const total = wins + losses + breakEven;
  const winPercentage = total > 0 ? (wins / total) * 100 : 0;
  const lossPercentage = total > 0 ? (losses / total) * 100 : 0;
  const breakEvenPercentage = total > 0 ? (breakEven / total) * 100 : 0;
  const radius = 15.9155;
  const safeWinPercentage = isNaN(winPercentage) ? 0 : winPercentage;
  const safeLossPercentage = isNaN(lossPercentage) ? 0 : lossPercentage;
  const safeBreakEvenPercentage = isNaN(breakEvenPercentage) ? 0 : breakEvenPercentage;
  
  // Determinar qué porcentaje mostrar
  const displayPercentage = percentageType === 'profitPercentage' 
    ? profitPercentage 
    : safeWinPercentage;
  const safeDisplayPercentage = isNaN(displayPercentage) ? 0 : displayPercentage;
  
  // Calcular offsets para los círculos
  const winOffset = 0;
  const lossOffset = -safeWinPercentage;
  const breakEvenOffset = -(safeWinPercentage + safeLossPercentage);
  
  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg viewBox="0 0 40 40" className="transform -rotate-90 w-full h-full">
        {/* Círculo base (fondo) */}
        <circle cx="20" cy="20" r={radius} fill="transparent" stroke="currentColor" className="text-slate-700 opacity-30" strokeWidth="5" />
        
        {/* Wins (verde) */}
        {wins > 0 && (
          <circle 
            cx="20" 
            cy="20" 
            r={radius} 
            fill="transparent" 
            stroke="#10B981" 
            strokeWidth="5" 
            strokeDasharray={`${safeWinPercentage} 100`} 
            strokeDashoffset={winOffset} 
            className="transition-all duration-1000 ease-out" 
          />
        )}
        
        {/* Losses (rojo) */}
        {losses > 0 && (
          <circle 
            cx="20" 
            cy="20" 
            r={radius} 
            fill="transparent" 
            stroke="#F43F5E" 
            strokeWidth="5" 
            strokeDasharray={`${safeLossPercentage} 100`} 
            strokeDashoffset={lossOffset} 
            className="transition-all duration-1000 ease-out" 
          />
        )}
        
        {/* Break Even (amarillo) */}
        {breakEven > 0 && (
          <circle 
            cx="20" 
            cy="20" 
            r={radius} 
            fill="transparent" 
            stroke="#EAB308" 
            strokeWidth="5" 
            strokeDasharray={`${safeBreakEvenPercentage} 100`} 
            strokeDashoffset={breakEvenOffset} 
            className="transition-all duration-1000 ease-out" 
          />
        )}
      </svg>
      <div className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">
        {Math.round(safeDisplayPercentage)}%
      </div>
    </div>
  );
};

const PieChartComponent = ({ wins, losses, breakEven = 0, size = 60, theme, percentageType = 'winRate', profitPercentage = 0 }) => {
  const total = wins + losses + breakEven;
  const winPercentage = total > 0 ? (wins / total) * 100 : 0;
  const lossPercentage = total > 0 ? (losses / total) * 100 : 0;
  const breakEvenPercentage = total > 0 ? (breakEven / total) * 100 : 0;
  const radius = 20;
  const safeWinPercentage = isNaN(winPercentage) ? 0 : winPercentage;
  const safeLossPercentage = isNaN(lossPercentage) ? 0 : lossPercentage;
  const safeBreakEvenPercentage = isNaN(breakEvenPercentage) ? 0 : breakEvenPercentage;
  
  // Determinar qué porcentaje mostrar
  const displayPercentage = percentageType === 'profitPercentage' 
    ? profitPercentage 
    : safeWinPercentage;
  const safeDisplayPercentage = isNaN(displayPercentage) ? 0 : displayPercentage;
  
  // Calcular los ángulos para cada segmento
  const winAngle = (safeWinPercentage / 100) * 360;
  const lossAngle = (safeLossPercentage / 100) * 360;
  const breakEvenAngle = (safeBreakEvenPercentage / 100) * 360;
  
  const createArc = (startAngle, endAngle) => {
    const start = (startAngle - 90) * (Math.PI / 180);
    const end = (endAngle - 90) * (Math.PI / 180);
    const x1 = 20 + radius * Math.cos(start);
    const y1 = 20 + radius * Math.sin(start);
    const x2 = 20 + radius * Math.cos(end);
    const y2 = 20 + radius * Math.sin(end);
    const largeArc = endAngle - startAngle > 180 ? 1 : 0;
    return `M 20 20 L ${x1} ${y1} A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2} Z`;
  };
  
  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg viewBox="0 0 40 40" className="w-full h-full">
        {/* Wins slice (verde) */}
        {wins > 0 && (
          <path
            d={createArc(0, winAngle)}
            fill="#10B981"
            className="transition-all duration-1000 ease-out"
          />
        )}
        {/* Losses slice (rojo) */}
        {losses > 0 && (
          <path
            d={createArc(winAngle, winAngle + lossAngle)}
            fill="#F43F5E"
            className="transition-all duration-1000 ease-out"
          />
        )}
        {/* Break Even slice (amarillo) */}
        {breakEven > 0 && (
          <path
            d={createArc(winAngle + lossAngle, winAngle + lossAngle + breakEvenAngle)}
            fill="#EAB308"
            className="transition-all duration-1000 ease-out"
          />
        )}
      </svg>
      <div className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">
        {Math.round(safeDisplayPercentage)}%
      </div>
    </div>
  );
};

const LineAreaChart = ({ dataPoints, size = 120, theme }) => {
  // dataPoints should be an array of { day: number, value: number }
  // If not provided, create a simple chart from wins/losses
  const chartHeight = 80;
  const chartWidth = 100;
  const padding = 15;
  const availableWidth = chartWidth - padding * 2;
  const availableHeight = chartHeight - padding * 2;
  
  // If dataPoints is not provided, create default empty chart
  const points = dataPoints || [];
  const pointCount = points.length || 1;
  const spacing = pointCount > 1 ? availableWidth / (pointCount - 1) : 0;
  
  // Calculate min and max values for scaling
  const values = points.map(p => p.value || 0);
  const minValue = Math.min(...values, 0);
  const maxValue = Math.max(...values, 0);
  const valueRange = maxValue - minValue || 1;
  
  // Convert data points to SVG coordinates
  const svgPoints = points.map((point, index) => {
    const x = padding + (index * spacing);
    const normalizedValue = (point.value || 0) - minValue;
    const y = chartHeight - padding - (normalizedValue / valueRange) * availableHeight;
    return { x, y, value: point.value || 0, day: point.day || index + 1 };
  });
  
  // Create path for the line
  const linePath = svgPoints.length > 0 
    ? svgPoints.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ')
    : '';
  
  // Create path for the area (closed path)
  const areaPath = svgPoints.length > 0
    ? `${linePath} L ${svgPoints[svgPoints.length - 1].x} ${chartHeight - padding} L ${svgPoints[0].x} ${chartHeight - padding} Z`
    : '';
  
  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="w-full h-full">
        {/* Grid lines (dashed green) */}
        {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => {
          const y = padding + (ratio * availableHeight);
          return (
            <line
              key={i}
              x1={padding}
              y1={y}
              x2={chartWidth - padding}
              y2={y}
              stroke="#10B981"
              strokeWidth="0.5"
              opacity="0.2"
              strokeDasharray="2 2"
            />
          );
        })}
        
        {/* Area fill */}
        {areaPath && (
          <path
            d={areaPath}
            fill="#10B981"
            fillOpacity="0.2"
            className="transition-all duration-500 ease-out"
          />
        )}
        
        {/* Line */}
        {linePath && (
          <path
            d={linePath}
            fill="none"
            stroke="#10B981"
            strokeWidth="2"
            className="transition-all duration-500 ease-out"
          />
        )}
        
        {/* Data points (circles) */}
        {svgPoints.map((point, index) => (
          <circle
            key={index}
            cx={point.x}
            cy={point.y}
            r="3"
            fill="#10B981"
            className="transition-all duration-500 ease-out"
          />
        ))}
        
        {/* X-axis labels (Día) */}
        {svgPoints.length > 0 && svgPoints.map((point, index) => {
          if (index % Math.ceil(svgPoints.length / 5) === 0 || index === svgPoints.length - 1) {
            return (
              <text
                key={index}
                x={point.x}
                y={chartHeight - 3}
                textAnchor="middle"
                className={clsx("text-[8px] fill-current font-medium", theme.textSec)}
              >
                Día {point.day}
              </text>
            );
          }
          return null;
        })}
      </svg>
    </div>
  );
};

// Gráfico de línea con área para semanas o meses (mostrando profit/loss acumulado)
const MultiLineAreaChart = ({ dataArray, labels, theme, type = 'week' }) => {
  const chartHeight = 200;
  const itemCount = dataArray.length;
  const chartWidth = type === 'week' ? Math.max(400, itemCount * 80) : Math.max(600, itemCount * 50);
  const padding = 50;
  const availableWidth = chartWidth - padding * 2;
  const availableHeight = chartHeight - padding * 2;
  
  // Calcular valores acumulados (profit/loss)
  let cumulativeValue = 0;
  const cumulativeData = dataArray.map((data, index) => {
    cumulativeValue += data.val || 0;
    return {
      x: padding + (index * (availableWidth / Math.max(itemCount - 1, 1))),
      value: cumulativeValue,
      label: labels[index] || `Item ${index + 1}`,
      period: index + 1
    };
  });
  
  // Calcular min y max para escalar el gráfico
  const values = cumulativeData.map(d => d.value);
  const minValue = Math.min(...values, 0);
  const maxValue = Math.max(...values, 0);
  const valueRange = maxValue - minValue || 1;
  
  // Convertir a coordenadas Y (invertido porque SVG Y aumenta hacia abajo)
  const points = cumulativeData.map(point => {
    const normalizedValue = point.value - minValue;
    const y = chartHeight - padding - (normalizedValue / valueRange) * availableHeight;
    return { ...point, y };
  });
  
  // Crear path para la línea
  const linePath = points.length > 0
    ? points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ')
    : '';
  
  // Crear path para el área (cerrado)
  const areaPath = points.length > 0
    ? `${linePath} L ${points[points.length - 1].x} ${chartHeight - padding} L ${points[0].x} ${chartHeight - padding} Z`
    : '';
  
  // Calcular valores para el eje Y (formato monetario)
  const yAxisSteps = 5;
  const yAxisValues = Array.from({ length: yAxisSteps }, (_, i) => {
    const ratio = i / (yAxisSteps - 1);
    return minValue + (ratio * valueRange);
  });
  
  return (
    <div className="w-full overflow-x-auto">
      <svg viewBox={`0 0 ${chartWidth} ${chartHeight + 50}`} className="w-full" style={{ minHeight: chartHeight + 50 }}>
        {/* Grid lines (dashed green) */}
        {yAxisValues.map((value, i) => {
          const ratio = i / (yAxisSteps - 1);
          const y = chartHeight - padding - (ratio * availableHeight);
          return (
            <line
              key={i}
              x1={padding}
              y1={y}
              x2={chartWidth - padding}
              y2={y}
              stroke="#10B981"
              strokeWidth="1"
              opacity="0.2"
              strokeDasharray="4 4"
            />
          );
        })}
        
        {/* Eje Y (valores monetarios) */}
        {yAxisValues.map((value, i) => {
          const ratio = i / (yAxisSteps - 1);
          const y = chartHeight - padding - (ratio * availableHeight);
          return (
            <g key={i}>
              <text
                x={padding - 5}
                y={y + 4}
                textAnchor="end"
                className={clsx("text-[10px] fill-current font-medium", theme.textSec)}
              >
                {value.toFixed(2)}$
              </text>
            </g>
          );
        })}
        
        {/* Eje X (línea base) */}
        <line 
          x1={padding} 
          y1={chartHeight - padding} 
          x2={chartWidth - padding} 
          y2={chartHeight - padding} 
          stroke="currentColor" 
          className={clsx(theme.textSec)} 
          strokeWidth="1" 
          opacity="0.3" 
        />
        
        {/* Área rellena */}
        {areaPath && (
          <path
            d={areaPath}
            fill="#10B981"
            fillOpacity="0.2"
            className="transition-all duration-500 ease-out"
          />
        )}
        
        {/* Línea */}
        {linePath && (
          <path
            d={linePath}
            fill="none"
            stroke="#10B981"
            strokeWidth="2.5"
            className="transition-all duration-500 ease-out"
          />
        )}
        
        {/* Puntos de datos (círculos) */}
        {points.map((point, index) => (
          <g key={index}>
            <circle
              cx={point.x}
              cy={point.y}
              r="4"
              fill="#10B981"
              className="transition-all duration-500 ease-out"
            />
            {/* Valor en el punto (opcional, solo para algunos puntos) */}
            {index % Math.ceil(points.length / 5) === 0 || index === points.length - 1 ? (
              <text
                x={point.x}
                y={point.y - 10}
                textAnchor="middle"
                className={clsx("text-[9px] font-bold fill-current", "fill-emerald-400")}
              >
                {point.value.toFixed(2)}$
              </text>
            ) : null}
          </g>
        ))}
        
        {/* Etiquetas del eje X */}
        {points.map((point, index) => {
          if (index % Math.ceil(points.length / 5) === 0 || index === points.length - 1) {
            return (
              <text
                key={index}
                x={point.x}
                y={chartHeight - padding + 20}
                textAnchor="middle"
                className={clsx("text-[10px] fill-current font-medium", theme.textSec)}
              >
                {point.label}
              </text>
            );
          }
          return null;
        })}
      </svg>
    </div>
  );
};

const LineChart = ({ wins, losses, size = 120, theme }) => {
  const total = wins + losses;
  const maxValue = Math.max(wins, losses, 1);
  const chartHeight = 80;
  const chartWidth = 100;
  const padding = 10;
  const winY = chartHeight - padding - ((wins / maxValue) * (chartHeight - padding * 2));
  const lossY = chartHeight - padding - ((losses / maxValue) * (chartHeight - padding * 2));
  
  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="w-full h-full">
        {/* Grid lines */}
        <line x1={padding} y1={chartHeight / 2} x2={chartWidth - padding} y2={chartHeight / 2} stroke="currentColor" className={clsx(theme.textSec)} strokeWidth="1" opacity="0.2" />
        <line x1={padding} y1={padding} x2={chartWidth - padding} y2={padding} stroke="currentColor" className={clsx(theme.textSec)} strokeWidth="1" opacity="0.1" />
        <line x1={padding} y1={chartHeight - padding} x2={chartWidth - padding} y2={chartHeight - padding} stroke="currentColor" className={clsx(theme.textSec)} strokeWidth="1" opacity="0.1" />
        
        {/* Line connecting wins and losses */}
        {total > 0 && (
          <line
            x1={padding + 20}
            y1={winY}
            x2={chartWidth - padding - 20}
            y2={lossY}
            stroke="currentColor"
            className={clsx(theme.textSec)}
            strokeWidth="2"
            opacity="0.3"
            strokeDasharray="4 4"
          />
        )}
        
        {/* Wins point and line */}
        {wins > 0 && (
          <g>
            <circle
              cx={padding + 20}
              cy={winY}
              r="5"
              fill="#10B981"
              className="transition-all duration-500 ease-out"
            />
            <line
              x1={padding + 20}
              y1={chartHeight - padding}
              x2={padding + 20}
              y2={winY}
              stroke="#10B981"
              strokeWidth="3"
              className="transition-all duration-500 ease-out"
              opacity="0.6"
            />
            <text
              x={padding + 20}
              y={winY - 8}
              textAnchor="middle"
              className={clsx("text-[8px] font-bold fill-current", theme.textMain)}
            >
              {wins}
            </text>
          </g>
        )}
        
        {/* Losses point and line */}
        {losses > 0 && (
          <g>
            <circle
              cx={chartWidth - padding - 20}
              cy={lossY}
              r="5"
              fill="#F43F5E"
              className="transition-all duration-500 ease-out"
            />
            <line
              x1={chartWidth - padding - 20}
              y1={chartHeight - padding}
              x2={chartWidth - padding - 20}
              y2={lossY}
              stroke="#F43F5E"
              strokeWidth="3"
              className="transition-all duration-500 ease-out"
              opacity="0.6"
            />
            <text
              x={chartWidth - padding - 20}
              y={lossY - 8}
              textAnchor="middle"
              className={clsx("text-[8px] font-bold fill-current", theme.textMain)}
            >
              {losses}
            </text>
          </g>
        )}
        
        {/* Labels */}
        <text x={padding + 20} y={chartHeight - 2} textAnchor="middle" className={clsx("text-[8px] fill-current", theme.textSec)}>Wins</text>
        <text x={chartWidth - padding - 20} y={chartHeight - 2} textAnchor="middle" className={clsx("text-[8px] fill-current", theme.textSec)}>Losses</text>
      </svg>
    </div>
  );
};

// --- Componente de Vista de Métricas ---
const MetricsView = ({ metrics, theme, accountBalance, showMetricsAsPercentage, chartType, onChartTypeChange, currentDate }) => {
  const monthNames = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
  const [selectedPeriod, setSelectedPeriod] = useState(null); // { type: 'week'|'month', index: number, label: string, data: object }
  const [donutPercentageType, setDonutPercentageType] = useState('winRate'); // 'winRate' | 'profitPercentage'
  // Estados para controlar secciones colapsables (por defecto retraídas)
  const [isWeeklyOpen, setIsWeeklyOpen] = useState(false);
  const [isMonthlyOpen, setIsMonthlyOpen] = useState(false);
  const [isAnnualOpen, setIsAnnualOpen] = useState(false);
  
  // Card completo para el año
  const MetricCard = ({ label, data, period }) => {
    const isPositive = data.val >= 0;
    const percentage = accountBalance > 0 ? ((data.val / accountBalance) * 100) : 0;
    const total = data.wins + data.losses + (data.breakEven || 0);
    const winPercentage = total > 0 ? (data.wins / total) * 100 : 0;
    
    const renderChart = () => {
      switch (chartType) {
        case 'bar':
          // Crear puntos de datos para el gráfico de línea mostrando el valor acumulado
          // Simulamos una progresión simple basada en el profit/loss total
          const maxDays = 5;
          const dataPoints = Array.from({ length: maxDays }, (_, i) => {
            const day = i + 1;
            // Distribuir el valor total a lo largo de los días de forma progresiva
            const progress = (day / maxDays);
            const value = data.val * progress;
            return { day, value };
          });
          return <LineAreaChart dataPoints={dataPoints} size={120} theme={theme} />;
        case 'pie':
          return <PieChartComponent wins={data.wins} losses={data.losses} breakEven={data.breakEven || 0} size={120} theme={theme} percentageType={donutPercentageType} profitPercentage={percentage} />;
        case 'donut':
        default:
          return <DonutChart wins={data.wins} losses={data.losses} breakEven={data.breakEven || 0} size={120} theme={theme} percentageType={donutPercentageType} profitPercentage={percentage} />;
      }
    };
    
    return (
      <div className={clsx(`${theme.bgCard} border ${theme.border} rounded-xl p-4 sm:p-6 flex flex-col items-center gap-4`)}>
        <div className="text-center">
          <h3 className={clsx("text-sm font-bold uppercase tracking-wider mb-2", theme.textSec)}>{label}</h3>
          {showMetricsAsPercentage && accountBalance > 0 ? (
            <div className={clsx("text-2xl sm:text-3xl font-mono font-bold", isPositive ? 'text-emerald-400' : 'text-rose-400')}>
              {isPositive ? '+' : ''}{percentage.toFixed(1)}%
            </div>
          ) : (
            <div className={clsx("text-2xl sm:text-3xl font-mono font-bold", isPositive ? 'text-emerald-400' : 'text-rose-400')}>
              {isPositive ? '+' : ''}{data.val.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}$
            </div>
          )}
          <div className={clsx("text-xs mt-1", theme.textMuted)}>{data.count} trades</div>
        </div>
        
        {total > 0 ? (
          <>
            {/* No mostrar gráfico de líneas para anual cuando chartType es 'bar' */}
            {!(period === 'annual' && chartType === 'bar') && renderChart()}
            <div className="w-full space-y-2">
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
                  <span className={theme.textSec}>Wins</span>
                </div>
                <span className={clsx("font-bold", theme.textMain)}>{data.wins}</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-rose-500"></div>
                  <span className={theme.textSec}>Losses</span>
                </div>
                <span className={clsx("font-bold", theme.textMain)}>{data.losses}</span>
              </div>
              {(data.breakEven || 0) > 0 && (
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                    <span className={theme.textSec}>Break Even</span>
                  </div>
                  <span className={clsx("font-bold", theme.textMain)}>{data.breakEven || 0}</span>
                </div>
              )}
              <div className={clsx("pt-2 mt-2 border-t", theme.borderSec, "flex justify-between items-center text-xs")}>
                <span className={theme.textMuted}>Profit/Loss %</span>
                <span className={clsx("font-bold", isPositive ? 'text-emerald-400' : 'text-rose-400')}>
                  {accountBalance > 0 ? (isPositive ? '+' : '') + percentage.toFixed(1) + '%' : 'N/A'}
                </span>
              </div>
              <div className={clsx("flex justify-between items-center text-xs", theme.borderSec)}>
                <span className={theme.textMuted}>Win Rate</span>
                <span className={clsx("font-bold", theme.textMain)}>{winPercentage.toFixed(1)}%</span>
              </div>
              <div className={clsx("flex justify-between items-center text-xs", theme.borderSec)}>
                <span className={theme.textMuted}>Profit Factor</span>
                <span className={clsx("font-bold font-mono", theme.textMain)}>
                  {data.losses === 0 ? '∞' : Math.abs(data.wins / data.losses).toFixed(2)}
                </span>
              </div>
            </div>
          </>
        ) : (
          <div className={clsx("text-center py-8", theme.textMuted)}>
            <PieChart size={48} className="mx-auto mb-2 opacity-40" />
            <p className="text-xs">Sin datos para este período</p>
          </div>
        )}
      </div>
    );
  };

  // Card compacto clickeable para semanas y meses (solo donut/pie)
  const ClickableChart = ({ label, data, index, type }) => {
    const total = data.wins + data.losses + (data.breakEven || 0);
    
    const isPositive = data.val >= 0;
    const profitPercentage = accountBalance > 0 ? ((data.val / accountBalance) * 100) : 0;
    
    const renderChart = () => {
      switch (chartType) {
        case 'pie':
          return <PieChartComponent wins={data.wins} losses={data.losses} breakEven={data.breakEven || 0} size={80} theme={theme} percentageType={donutPercentageType} profitPercentage={profitPercentage} />;
        case 'donut':
        default:
          return <DonutChart wins={data.wins} losses={data.losses} breakEven={data.breakEven || 0} size={80} theme={theme} percentageType={donutPercentageType} profitPercentage={profitPercentage} />;
      }
    };
    
    if (total === 0) {
      return (
        <div className={clsx("flex flex-col items-center gap-2 opacity-40")}>
          <h4 className={clsx("text-xs font-bold uppercase tracking-wider", theme.textSec)}>{label}</h4>
          <PieChart size={60} className="opacity-40" />
        </div>
      );
    }
    
    return (
      <div 
        className={clsx(
          "flex flex-col items-center gap-2 cursor-pointer transition-transform hover:scale-105",
          "lg:min-w-[100px]"
        )}
        onClick={() => setSelectedPeriod({ type, index, label, data })}
      >
        <h4 className={clsx("text-xs lg:text-sm font-bold uppercase tracking-wider", theme.textSec)}>{label}</h4>
        {renderChart()}
      </div>
    );
  };
  
  // Modal de detalles
  const DetailModal = () => {
    if (!selectedPeriod) return null;
    
    const { type, label, data } = selectedPeriod;
    const isPositive = data.val >= 0;
    const percentage = accountBalance > 0 ? ((data.val / accountBalance) * 100) : 0;
    const total = data.wins + data.losses + (data.breakEven || 0);
    const winPercentage = total > 0 ? (data.wins / total) * 100 : 0;
    
    return (
      <div 
        className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm animate-in fade-in duration-300"
        onClick={() => setSelectedPeriod(null)}
      >
        <div 
          className={clsx(
            "w-full max-w-md p-6 rounded-xl shadow-2xl border",
            theme.bgCard, theme.border,
            "transform transition-all scale-100 mx-4"
          )}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className={clsx("text-xl font-bold", theme.textMain)}>{label}</h3>
            <button
              onClick={() => setSelectedPeriod(null)}
              className={clsx("p-2 rounded-lg hover:bg-opacity-20", theme.bgHover)}
            >
              <X size={20} className={theme.textSec} />
            </button>
          </div>
          
          <div className="space-y-4">
            {/* Valor total */}
            <div className="text-center">
              {showMetricsAsPercentage && accountBalance > 0 ? (
                <div className={clsx("text-3xl font-mono font-bold", isPositive ? 'text-emerald-400' : 'text-rose-400')}>
                  {isPositive ? '+' : ''}{percentage.toFixed(1)}%
                </div>
              ) : (
                <div className={clsx("text-3xl font-mono font-bold", isPositive ? 'text-emerald-400' : 'text-rose-400')}>
                  {isPositive ? '+' : ''}{data.val.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}$
                </div>
              )}
              <div className={clsx("text-sm mt-1", theme.textMuted)}>{data.count} trades</div>
            </div>
            
            {/* Chart grande */}
            <div className="flex justify-center">
              {chartType === 'pie' ? (
                <PieChartComponent wins={data.wins} losses={data.losses} breakEven={data.breakEven || 0} size={150} theme={theme} percentageType={donutPercentageType} profitPercentage={percentage} />
              ) : (
                <DonutChart wins={data.wins} losses={data.losses} breakEven={data.breakEven || 0} size={150} theme={theme} percentageType={donutPercentageType} profitPercentage={percentage} />
              )}
            </div>
            
            {/* Detalles */}
            <div className={clsx("space-y-3 pt-4 border-t", theme.borderSec)}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
                  <span className={theme.textSec}>Wins</span>
                </div>
                <span className={clsx("font-bold text-lg", theme.textMain)}>{data.wins}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-rose-500"></div>
                  <span className={theme.textSec}>Losses</span>
                </div>
                <span className={clsx("font-bold text-lg", theme.textMain)}>{data.losses}</span>
              </div>
              {(data.breakEven || 0) > 0 && (
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                    <span className={theme.textSec}>Break Even</span>
                  </div>
                  <span className={clsx("font-bold text-lg", theme.textMain)}>{data.breakEven || 0}</span>
                </div>
              )}
              <div className={clsx("pt-3 mt-3 border-t", theme.borderSec, "flex justify-between items-center")}>
                <span className={theme.textMuted}>Profit/Loss %</span>
                <span className={clsx("font-bold text-lg", isPositive ? 'text-emerald-400' : 'text-rose-400')}>
                  {accountBalance > 0 ? (isPositive ? '+' : '') + percentage.toFixed(1) + '%' : 'N/A'}
                </span>
              </div>
              <div className={clsx("flex justify-between items-center")}>
                <span className={theme.textMuted}>Win Rate</span>
                <span className={clsx("font-bold text-lg", theme.textMain)}>{winPercentage.toFixed(1)}%</span>
              </div>
              <div className={clsx("flex justify-between items-center")}>
                <span className={theme.textMuted}>Profit Factor</span>
                <span className={clsx("font-bold font-mono text-lg", theme.textMain)}>
                  {data.losses === 0 ? '∞' : Math.abs(data.wins / data.losses).toFixed(2)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Chart Type Selector */}
      <div className={clsx("p-3 sm:p-4 border-b", theme.borderSec, "flex flex-col gap-3", theme.bgSec)}>
        <div className="flex items-center justify-center gap-3">
          <span className={clsx("text-xs font-semibold uppercase tracking-wider", theme.textSec)}>Tipo:</span>
          <div className={clsx("flex gap-1 p-1 rounded-lg border", theme.border)}>
            <button
              onClick={() => onChartTypeChange('donut')}
              className={clsx(
                "px-3 py-1.5 rounded-md text-xs font-medium transition-all flex items-center gap-1.5",
                chartType === 'donut'
                  ? `${theme.accentBg} text-white shadow-md`
                  : `${theme.bgCard} ${theme.textSec} hover:${theme.bgHover}`
              )}
              title="Gráfico Donut"
            >
              <PieChart size={14} />
              <span className="hidden sm:inline">Donut</span>
            </button>
            <button
              onClick={() => onChartTypeChange('pie')}
              className={clsx(
                "px-3 py-1.5 rounded-md text-xs font-medium transition-all flex items-center gap-1.5",
                chartType === 'pie'
                  ? `${theme.accentBg} text-white shadow-md`
                  : `${theme.bgCard} ${theme.textSec} hover:${theme.bgHover}`
              )}
              title="Gráfico Pie"
            >
              <PieChart size={14} />
              <span className="hidden sm:inline">Pie</span>
            </button>
            <button
              onClick={() => onChartTypeChange('bar')}
              className={clsx(
                "px-3 py-1.5 rounded-md text-xs font-medium transition-all flex items-center gap-1.5",
                chartType === 'bar'
                  ? `${theme.accentBg} text-white shadow-md`
                  : `${theme.bgCard} ${theme.textSec} hover:${theme.bgHover}`
              )}
              title="Gráfico de Líneas"
            >
              <BarChart3 size={14} />
              <span className="hidden sm:inline">Líneas</span>
            </button>
          </div>
        </div>
        {/* Percentage Type Selector (solo para donut y pie) */}
        {(chartType === 'donut' || chartType === 'pie') && (
          <div className="flex items-center justify-center gap-3">
            <span className={clsx("text-xs font-semibold uppercase tracking-wider", theme.textSec)}>Porcentaje:</span>
            <div className={clsx("flex gap-1 p-1 rounded-lg border", theme.border)}>
              <button
                onClick={() => setDonutPercentageType('winRate')}
                className={clsx(
                  "px-3 py-1.5 rounded-md text-xs font-medium transition-all",
                  donutPercentageType === 'winRate'
                    ? `${theme.accentBg} text-white shadow-md`
                    : `${theme.bgCard} ${theme.textSec} hover:${theme.bgHover}`
                )}
                title="Mostrar Win Rate"
              >
                Win Rate
              </button>
              <button
                onClick={() => setDonutPercentageType('profitPercentage')}
                className={clsx(
                  "px-3 py-1.5 rounded-md text-xs font-medium transition-all",
                  donutPercentageType === 'profitPercentage'
                    ? `${theme.accentBg} text-white shadow-md`
                    : `${theme.bgCard} ${theme.textSec} hover:${theme.bgHover}`
                )}
                title="Mostrar Profit %"
              >
                Profit %
              </button>
            </div>
          </div>
        )}
      </div>
      <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-6">
        {/* Semanal */}
        <div>
          <button
            onClick={() => setIsWeeklyOpen(!isWeeklyOpen)}
            className={clsx(
              "flex items-center justify-between w-full mb-4 p-2 rounded-lg transition-colors",
              "hover:bg-slate-800/50",
              theme.textSec
            )}
          >
            <h3 className={clsx("text-sm font-bold uppercase tracking-wider", theme.textSec)}>Semanal</h3>
            {isWeeklyOpen ? (
              <ChevronUp size={18} className={theme.textSec} />
            ) : (
              <ChevronDown size={18} className={theme.textSec} />
            )}
          </button>
          {isWeeklyOpen && (
            <>
              {chartType === 'bar' ? (
            // Gráfico de línea con área para todas las semanas + desglose
            <div className={clsx(theme.bgCard, "border", theme.border, "rounded-xl p-4 sm:p-6 flex flex-col gap-4")}>
              <MultiLineAreaChart 
                dataArray={metrics.weeklyStats || []}
                labels={(metrics.weeklyStats || []).map((_, i) => `Semana ${i + 1}`)}
                theme={theme}
                type="week"
              />
              {/* Desglose agregado de todas las semanas */}
              {(() => {
                const weeklyData = metrics.weeklyStats || [];
                const aggregated = weeklyData.reduce((acc, week) => ({
                  val: acc.val + week.val,
                  count: acc.count + week.count,
                  wins: acc.wins + week.wins,
                  losses: acc.losses + week.losses,
                  breakEven: acc.breakEven + (week.breakEven || 0)
                }), { val: 0, count: 0, wins: 0, losses: 0, breakEven: 0 });
                const total = aggregated.wins + aggregated.losses + aggregated.breakEven;
                const winPercentage = total > 0 ? (aggregated.wins / total) * 100 : 0;
                const isPositive = aggregated.val >= 0;
                const profitPercentage = accountBalance > 0 ? ((aggregated.val / accountBalance) * 100) : 0;
                
                if (total === 0) return null;
                
                return (
                  <div className="w-full space-y-2 pt-4 border-t border-slate-700">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
                        <span className={theme.textSec}>Wins</span>
                      </div>
                      <span className={clsx("font-bold", theme.textMain)}>{aggregated.wins}</span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-rose-500"></div>
                        <span className={theme.textSec}>Losses</span>
                      </div>
                      <span className={clsx("font-bold", theme.textMain)}>{aggregated.losses}</span>
                    </div>
                    {(aggregated.breakEven || 0) > 0 && (
                      <div className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                          <span className={theme.textSec}>Break Even</span>
                        </div>
                        <span className={clsx("font-bold", theme.textMain)}>{aggregated.breakEven || 0}</span>
                      </div>
                    )}
                    <div className={clsx("pt-2 mt-2 border-t", theme.borderSec, "flex justify-between items-center text-xs")}>
                      <span className={theme.textMuted}>Profit/Loss %</span>
                      <span className={clsx("font-bold", isPositive ? 'text-emerald-400' : 'text-rose-400')}>
                        {accountBalance > 0 ? (isPositive ? '+' : '') + profitPercentage.toFixed(1) + '%' : 'N/A'}
                      </span>
                    </div>
                    <div className={clsx("flex justify-between items-center text-xs", theme.borderSec)}>
                      <span className={theme.textMuted}>Win Rate</span>
                      <span className={clsx("font-bold", theme.textMain)}>{winPercentage.toFixed(1)}%</span>
                    </div>
                    <div className={clsx("flex justify-between items-center text-xs", theme.borderSec)}>
                      <span className={theme.textMuted}>Profit Factor</span>
                      <span className={clsx("font-bold font-mono", theme.textMain)}>
                        {aggregated.losses === 0 ? '∞' : Math.abs(aggregated.wins / aggregated.losses).toFixed(2)}
                      </span>
                    </div>
                  </div>
                );
              })()}
            </div>
          ) : (
            // Donas/Pies clickeables sin contenedores
            <div className={clsx(
              "flex flex-wrap justify-center gap-6 lg:gap-8",
              "px-2"
            )}>
              {(metrics.weeklyStats || []).map((weekData, index) => (
                <ClickableChart 
                  key={index}
                  label={`Semana ${index + 1}`} 
                  data={weekData} 
                  index={index}
                  type="week"
                />
              ))}
            </div>
          )}
            </>
          )}
        </div>

        {/* Mensual */}
        <div>
          <button
            onClick={() => setIsMonthlyOpen(!isMonthlyOpen)}
            className={clsx(
              "flex items-center justify-between w-full mb-4 p-2 rounded-lg transition-colors",
              "hover:bg-slate-800/50",
              theme.textSec
            )}
          >
            <h3 className={clsx("text-sm font-bold uppercase tracking-wider", theme.textSec)}>Mensual</h3>
            {isMonthlyOpen ? (
              <ChevronUp size={18} className={theme.textSec} />
            ) : (
              <ChevronDown size={18} className={theme.textSec} />
            )}
          </button>
          {isMonthlyOpen && (
            <>
              {chartType === 'bar' ? (
            // Gráfico de línea con área para todos los meses + desglose
            <div className={clsx(theme.bgCard, "border", theme.border, "rounded-xl p-4 sm:p-6 flex flex-col gap-4")}>
              <MultiLineAreaChart 
                dataArray={metrics.monthlyStats || []}
                labels={monthNames}
                theme={theme}
                type="month"
              />
              {/* Desglose agregado de todos los meses */}
              {(() => {
                const monthlyData = metrics.monthlyStats || [];
                const aggregated = monthlyData.reduce((acc, month) => ({
                  val: acc.val + month.val,
                  count: acc.count + month.count,
                  wins: acc.wins + month.wins,
                  losses: acc.losses + month.losses,
                  breakEven: acc.breakEven + (month.breakEven || 0)
                }), { val: 0, count: 0, wins: 0, losses: 0, breakEven: 0 });
                const total = aggregated.wins + aggregated.losses + aggregated.breakEven;
                const winPercentage = total > 0 ? (aggregated.wins / total) * 100 : 0;
                const isPositive = aggregated.val >= 0;
                const profitPercentage = accountBalance > 0 ? ((aggregated.val / accountBalance) * 100) : 0;
                
                if (total === 0) return null;
                
                return (
                  <div className="w-full space-y-2 pt-4 border-t border-slate-700">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
                        <span className={theme.textSec}>Wins</span>
                      </div>
                      <span className={clsx("font-bold", theme.textMain)}>{aggregated.wins}</span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-rose-500"></div>
                        <span className={theme.textSec}>Losses</span>
                      </div>
                      <span className={clsx("font-bold", theme.textMain)}>{aggregated.losses}</span>
                    </div>
                    {(aggregated.breakEven || 0) > 0 && (
                      <div className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                          <span className={theme.textSec}>Break Even</span>
                        </div>
                        <span className={clsx("font-bold", theme.textMain)}>{aggregated.breakEven || 0}</span>
                      </div>
                    )}
                    <div className={clsx("pt-2 mt-2 border-t", theme.borderSec, "flex justify-between items-center text-xs")}>
                      <span className={theme.textMuted}>Profit/Loss %</span>
                      <span className={clsx("font-bold", isPositive ? 'text-emerald-400' : 'text-rose-400')}>
                        {accountBalance > 0 ? (isPositive ? '+' : '') + profitPercentage.toFixed(1) + '%' : 'N/A'}
                      </span>
                    </div>
                    <div className={clsx("flex justify-between items-center text-xs", theme.borderSec)}>
                      <span className={theme.textMuted}>Win Rate</span>
                      <span className={clsx("font-bold", theme.textMain)}>{winPercentage.toFixed(1)}%</span>
                    </div>
                    <div className={clsx("flex justify-between items-center text-xs", theme.borderSec)}>
                      <span className={theme.textMuted}>Profit Factor</span>
                      <span className={clsx("font-bold font-mono", theme.textMain)}>
                        {aggregated.losses === 0 ? '∞' : Math.abs(aggregated.wins / aggregated.losses).toFixed(2)}
                      </span>
                    </div>
                  </div>
                );
              })()}
            </div>
          ) : (
            // Donas/Pies clickeables sin contenedores
            <div className={clsx(
              "flex flex-wrap justify-center gap-6 lg:gap-8",
              "px-2"
            )}>
              {(metrics.monthlyStats || []).map((monthData, index) => (
                <ClickableChart 
                  key={index}
                  label={monthNames[index]} 
                  data={monthData} 
                  index={index}
                  type="month"
                />
              ))}
            </div>
          )}
            </>
          )}
        </div>

        {/* Anual - 1 solo chart */}
        <div>
          <button
            onClick={() => setIsAnnualOpen(!isAnnualOpen)}
            className={clsx(
              "flex items-center justify-between w-full mb-4 p-2 rounded-lg transition-colors",
              "hover:bg-slate-800/50",
              theme.textSec
            )}
          >
            <h3 className={clsx("text-sm font-bold uppercase tracking-wider", theme.textSec)}>Anual</h3>
            {isAnnualOpen ? (
              <ChevronUp size={18} className={theme.textSec} />
            ) : (
              <ChevronDown size={18} className={theme.textSec} />
            )}
          </button>
          {isAnnualOpen && (
            <MetricCard label="Anual" data={metrics.annual} period="annual" />
          )}
        </div>
      </div>
      
      {/* Modal de detalles */}
      <DetailModal />
    </>
  );
};

const HeaderMetric = ({ label, data, theme, showAsPercentage = false, accountBalance = 0 }) => {
  const isPositive = data.val >= 0;
  const percentage = accountBalance > 0 ? ((data.val / accountBalance) * 100) : 0;
  
  return (
    <div className={clsx("relative group flex flex-col items-center px-4 py-1 cursor-pointer rounded-lg", theme.bgHover, "transition-colors")}>
      <span className={clsx("text-[10px] uppercase tracking-widest", theme.textMuted, "font-bold mb-0.5")}>{label}</span>
      {showAsPercentage ? (
        <span className={clsx("text-lg font-mono font-bold", isPositive ? 'text-emerald-400' : 'text-rose-400')}>
          {isPositive ? '+' : ''}{percentage.toFixed(1)}%
        </span>
      ) : (
        <span className={clsx("text-lg font-mono font-bold", isPositive ? 'text-emerald-400' : 'text-rose-400')}>
          {isPositive ? '+' : ''}{data.val.toLocaleString()}$
        </span>
      )}
      <div className={clsx("absolute top-full left-1/2 -translate-x-1/2 mt-4 w-64", theme.bgSec, "border", theme.border, "rounded-xl shadow-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-[100] p-4 translate-y-2 group-hover:translate-y-0 pointer-events-none group-hover:pointer-events-auto")}>
        <div className={clsx("absolute -top-2 left-1/2 -translate-x-1/2 w-4 h-4", theme.bgSec, "border-t border-l", theme.border, "rotate-45")}></div>
        <div className="relative z-10">
          <div className={clsx("flex justify-between items-center mb-4 pb-2 border-b", theme.borderSec)}>
            <span className={clsx("text-xs font-bold", theme.textMain, "uppercase")}>{label} Performance</span>
            <span className={clsx("text-xs", theme.bgCard, "px-2 py-1 rounded", theme.textSec)}>{data.count} Trades</span>
          </div>
          <div className="flex items-center gap-6 justify-center">
             <div className="flex-shrink-0"><DonutChart wins={data.wins} losses={data.losses} breakEven={data.breakEven || 0} size={70} theme={theme} percentageType="winRate" profitPercentage={percentage} /></div>
             <div className="flex flex-col gap-2 text-xs w-full">
                <div className="flex items-center justify-between"><div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-emerald-500"></div><span className={theme.textSec}>Wins</span></div><span className="text-emerald-400 font-bold">{data.wins}</span></div>
                <div className="flex items-center justify-between"><div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-rose-500"></div><span className={theme.textSec}>Losses</span></div><span className="text-rose-400 font-bold">{data.losses}</span></div>
                <div className="flex items-center justify-between"><div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-yellow-500"></div><span className={theme.textSec}>Break Even</span></div><span className="text-yellow-400 font-bold">{data.breakEven || 0}</span></div>
             </div>
          </div>
          <div className={clsx("mt-4 pt-3 border-t", theme.borderSec, "flex justify-between items-center")}>
             <span className={clsx("text-xs", theme.textMuted)}>Profit Factor</span>
             <span className={clsx("text-xs font-mono", theme.textMain, "font-bold")}>{data.losses === 0 ? '∞' : Math.abs(data.wins / data.losses).toFixed(2)}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

// --- Utilidades ---
const getDaysInMonth = (year, month) => new Date(year, month + 1, 0).getDate();
const getFirstDayOfMonth = (year, month) => new Date(year, month, 1).getDay(); 
const isSameDay = (d1, d2) => d1.getFullYear() === d2.getFullYear() && d1.getMonth() === d2.getMonth() && d1.getDate() === d2.getDate();
const getWeekNumber = (d) => {
  d = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7));
  var yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
};

// Obtener el número de semana dentro del mes (1-5)
// Considera que la semana comienza en domingo (0)
const getWeekInMonth = (date) => {
  const year = date.getFullYear();
  const month = date.getMonth();
  const day = date.getDate();
  const firstDay = new Date(year, month, 1);
  const firstDayWeek = firstDay.getDay(); // 0 = domingo, 6 = sábado
  // Calcular en qué semana del mes cae este día
  // Sumamos firstDayWeek para ajustar el inicio de la semana
  const weekNumber = Math.ceil((day + firstDayWeek) / 7);
  // Asegurar que el número de semana esté en el rango válido (1-5)
  return Math.max(1, Math.min(5, weekNumber));
};

// Obtener el rango de fechas de una semana específica del mes
const getWeekRangeInMonth = (year, month, weekNum) => {
  const firstDay = new Date(year, month, 1);
  const firstDayWeek = firstDay.getDay();
  const startDate = new Date(year, month, 1 + (weekNum - 1) * 7 - firstDayWeek);
  const endDate = new Date(year, month, Math.min(startDate.getDate() + 6, getDaysInMonth(year, month)));
  return { start: startDate, end: endDate };
};

// Obtener el número de semanas en un mes (4 o 5)
const getWeeksInMonth = (year, month) => {
  const daysInMonth = getDaysInMonth(year, month);
  const firstDay = getFirstDayOfMonth(year, month);
  return Math.ceil((daysInMonth + firstDay) / 7);
};

// --- HOOK DE PERSISTENCIA (Local Storage) ---
function useStickyState(defaultValue, key) {
  const [value, setValue] = useState(() => {
    try {
      const stickyValue = window.localStorage.getItem(key);
      return stickyValue !== null ? JSON.parse(stickyValue) : defaultValue;
    } catch (error) {
      console.warn(`Error reading localStorage key "${key}":`, error);
      return defaultValue;
    }
  });
  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.warn(`Error writing localStorage key "${key}" (quota exceeded or blocked):`, error);
    }
  }, [key, value]);
  return [value, setValue];
}

// Data persistence is handled via the storage utility module (Supabase-based)

// --- Loading Screen Component ---
const LoadingScreen = ({ progress, message, theme }) => {
  // Extract colors from theme object (theme can be THEMES[currentTheme] or theme.colors)
  const colors = theme?.colors || theme;
  
  // Get color values for SVG (approximate Tailwind colors)
  const getColorValue = (colorClass) => {
    const colorMap = {
      'border-slate-700': '#334155',
      'border-blue-500': '#3b82f6',
      'border-emerald-500': '#10b981',
      'border-orange-500': '#f97316',
      'border-purple-500': '#a855f7',
      'border-rose-500': '#f43f5e',
      'border-amber-500': '#f59e0b',
      'border-neutral-300': '#d4d4d8',
      'border-stone-300': '#d6d3d1',
    };
    return colorMap[colorClass] || '#3b82f6';
  };

  const borderColor = getColorValue(colors.border);
  const accentColor = getColorValue(colors.accentBorder);

  return (
    <div className={`min-h-screen flex items-center justify-center ${colors.bgMain}`}>
      <div className="text-center w-full max-w-md px-6">
        <div className="relative mb-8">
          {/* Main spinner with progress ring */}
          <div className="relative w-24 h-24 mx-auto">
            {/* Background circle */}
            <svg className="w-24 h-24 transform -rotate-90" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r="45"
                stroke={borderColor}
                strokeWidth="8"
                fill="none"
                opacity="0.2"
              />
              {/* Progress circle */}
              <circle
                cx="50"
                cy="50"
                r="45"
                stroke={accentColor}
                strokeWidth="8"
                fill="none"
                strokeDasharray={`${2 * Math.PI * 45}`}
                strokeDashoffset={`${2 * Math.PI * 45 * (1 - progress / 100)}`}
                strokeLinecap="round"
                className="transition-all duration-300 ease-out"
              />
            </svg>
            {/* Center spinner */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className={`animate-spin rounded-full h-12 w-12 border-4 ${colors.border} border-t-4 ${colors.accentBorder}`}></div>
            </div>
          </div>
          {/* Pulsing ring effect */}
          <div className={`absolute inset-0 rounded-full border-4 ${colors.accentBorder} opacity-10 animate-ping`}></div>
        </div>
        
        {/* Progress bar */}
        <div className={`w-full h-2 ${colors.bgSec} rounded-full overflow-hidden mb-6`}>
          <div
            className={`h-full ${colors.accentBg} transition-all duration-300 ease-out rounded-full`}
            style={{ width: `${progress}%` }}
          ></div>
        </div>
        
        <h2 className={`text-2xl font-bold ${colors.textMain} mb-3`}>
          Cargando tu diario...
        </h2>
        <p className={`text-base ${colors.textSec} mb-1 animate-pulse transition-all duration-300`}>
          {message}
        </p>
        <p className={`text-sm ${colors.textMuted} mt-2`}>
          {Math.round(progress)}%
        </p>
      </div>
    </div>
  );
};

// --- Welcome Modal Component ---
const WelcomeModal = ({ onComplete, defaultTheme }) => {
  const [journalTitle, setJournalTitle] = useState('');
  const [selectedTheme, setSelectedTheme] = useState('slate_blue');
  const [initialCapital, setInitialCapital] = useState('');
  const [selectedPairs, setSelectedPairs] = useState([]);
  const [newPairInput, setNewPairInput] = useState('');
  const [themeTypeFilter, setThemeTypeFilter] = useState('dark'); // 'dark' or 'light'
  
  const theme = THEMES[selectedTheme].colors;
  const commonPairs = ['XAUUSD', 'US30', 'EURUSD', 'GBPUSD', 'USDJPY', 'AUDUSD', 'USDCAD', 'GBPJPY', 'EURJPY', 'SPX500', 'NAS100', 'BTCUSD', 'ETHUSD'];
  
  const handleTogglePair = (pair) => {
    setSelectedPairs(prev => 
      prev.includes(pair) 
        ? prev.filter(p => p !== pair)
        : [...prev, pair]
    );
  };
  
  const handleAddCustomPair = () => {
    if (newPairInput && !selectedPairs.includes(newPairInput.toUpperCase()) && !commonPairs.includes(newPairInput.toUpperCase())) {
      setSelectedPairs([...selectedPairs, newPairInput.toUpperCase()]);
      setNewPairInput('');
    }
  };
  
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!journalTitle || !initialCapital || selectedPairs.length === 0) {
      alert('Por favor, completa todos los campos requeridos');
      return;
    }
    onComplete({
      title: journalTitle.trim() || 'ProTrader Journal',
      theme: selectedTheme,
      initialCapital: parseFloat(initialCapital) || 0,
      pairs: selectedPairs
    });
  };
  
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm animate-in fade-in duration-300">
      <div className={`w-full max-w-2xl p-4 sm:p-8 rounded-xl sm:rounded-2xl shadow-2xl border ${theme.bgCard} ${theme.border} transform transition-all scale-100 mx-2 sm:mx-4 max-h-[95vh] sm:max-h-[90vh] overflow-y-auto`}>
        <div className="flex items-center gap-3 mb-6">
          <div className={`p-3 rounded-xl ${theme.accentBg}`}>
            <Sparkles className={theme.textMain} size={24} />
          </div>
          <div>
            <h2 className={clsx("text-2xl font-bold", theme.textMain)}>¡Bienvenido a tu Journal!</h2>
            <p className={`text-sm ${theme.textSec} mt-1`}>Configura tu experiencia personalizada</p>
          </div>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Journal Title */}
          <div>
            <Input
              label="Nombre de tu Journal"
              type="text"
              value={journalTitle}
              onChange={(e) => setJournalTitle(e.target.value)}
              placeholder="Ej: Mi Trading Journal 2024"
              theme={theme}
              autoFocus
            />
            <p className={`text-xs ${theme.textMuted} mt-1`}>Personaliza el nombre que aparecerá en la parte superior</p>
          </div>
          
          {/* Theme Selection */}
          <div>
            <label className={`text-xs uppercase tracking-wider ${theme.textSec} font-semibold mb-3 block flex items-center gap-2`}>
              <Palette size={14} /> Selecciona tu Tema Preferido
            </label>
            {/* Theme Type Toggle */}
            <div className={`flex items-center gap-2 mb-4 p-1 ${theme.bgCard} rounded-lg border ${theme.border}`}>
              <button
                type="button"
                onClick={() => setThemeTypeFilter('dark')}
                className={`flex-1 px-3 py-2 rounded-md text-xs font-semibold transition-all ${
                  themeTypeFilter === 'dark'
                    ? `${theme.accentBg} text-white shadow`
                    : `${theme.textSec} hover:${theme.textMain}`
                }`}
              >
                Dark
              </button>
              <button
                type="button"
                onClick={() => setThemeTypeFilter('light')}
                className={`flex-1 px-3 py-2 rounded-md text-xs font-semibold transition-all ${
                  themeTypeFilter === 'light'
                    ? `${theme.accentBg} text-white shadow`
                    : `${theme.textSec} hover:${theme.textMain}`
                }`}
              >
                Clear
              </button>
            </div>
            {/* Filtered Themes */}
            <div className="grid grid-cols-2 gap-3">
              {Object.values(THEMES)
                .filter((t) => t.type === themeTypeFilter)
                .map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setSelectedTheme(t.id)}
                    className={`flex items-center gap-3 p-4 rounded-lg border transition-all ${
                      selectedTheme === t.id 
                        ? `${t.colors.accentBorder} ${t.colors.bgCard} ring-2 ${t.colors.accentRing}` 
                        : `${theme.border} hover:${theme.bgCard}`
                    }`}
                  >
                    <div className={`w-8 h-8 rounded-full ${t.colors.bgMain} border ${t.colors.border} flex items-center justify-center`}>
                      <div className={`w-4 h-4 rounded-full ${t.colors.accentBg}`}></div>
                    </div>
                    <div className="text-left">
                      <div className={`text-sm font-bold ${selectedTheme === t.id ? t.colors.accentText : theme.textSec}`}>
                        {t.name}
                      </div>
                    </div>
                  </button>
                ))}
            </div>
          </div>
          
          {/* Initial Capital */}
          <div>
            <Input
              label="Capital Inicial ($)"
              type="number"
              value={initialCapital}
              onChange={(e) => setInitialCapital(e.target.value)}
              placeholder="Ej: 10000"
              theme={theme}
              autoFocus
            />
          </div>
          
          {/* Pairs Selection */}
          <div>
            <label className={`text-xs uppercase tracking-wider ${theme.textSec} font-semibold mb-3 block flex items-center gap-2`}>
              <List size={14} /> Selecciona los Pares que Operarás
            </label>
            <div className={`${theme.bgInput} border ${theme.border} rounded-lg p-4 max-h-48 overflow-y-auto`}>
              <div className="grid grid-cols-3 gap-2 mb-4">
                {commonPairs.map(pair => (
                  <button
                    key={pair}
                    type="button"
                    onClick={() => handleTogglePair(pair)}
                    className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                      selectedPairs.includes(pair)
                        ? `${theme.accentBg} text-white`
                        : `${theme.bgCard} ${theme.textSec} hover:${theme.bgHover} border ${theme.border}`
                    }`}
                  >
                    {pair}
                  </button>
                ))}
              </div>
              
              {/* Custom Pair Input */}
              <div className={`flex gap-2 pt-3 border-t ${theme.border}`}>
                <Input
                  value={newPairInput}
                  onChange={(e) => setNewPairInput(e.target.value)}
                  placeholder="Agregar par personalizado (ej: AUDCAD)"
                  theme={theme}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddCustomPair();
                    }
                  }}
                />
                <Button
                  type="button"
                  onClick={handleAddCustomPair}
                  size="icon"
                  theme={theme}
                  variant="outline"
                >
                  <Plus size={18} />
                </Button>
              </div>
              
              {selectedPairs.length > 0 && (
                <div className={`mt-3 pt-3 border-t ${theme.border}`}>
                  <p className={`text-xs ${theme.textSec} mb-2`}>Pares seleccionados ({selectedPairs.length}):</p>
                  <div className="flex flex-wrap gap-2">
                    {selectedPairs.map(pair => (
                      <div
                        key={pair}
                        className={`text-xs px-2 py-1 rounded border ${theme.border} ${theme.accentBg} text-white flex items-center gap-1`}
                      >
                        {pair}
                        <button
                          type="button"
                          onClick={() => handleTogglePair(pair)}
                          className="hover:text-rose-300 ml-1"
                        >
                          <X size={12} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
          
          {/* Reminder about customization */}
          <div className={`${theme.bgSec} border ${theme.border} rounded-lg p-4`}>
            <div className="flex items-start gap-3">
              <Settings size={16} className={`${theme.accentText} mt-0.5 shrink-0`} />
              <div>
                <p className={`text-xs font-semibold ${theme.textMain} mb-1`}>Recuerda</p>
                <p className={`text-xs ${theme.textSec}`}>
                  Puedes personalizar estos ajustes en cualquier momento desde el botón de <span className={`font-semibold ${theme.accentText}`}>Configuración</span> en la barra superior.
                </p>
              </div>
            </div>
          </div>
          
          <div className="flex gap-3 pt-4">
            <Button
              type="submit"
              className="flex-1"
              theme={theme}
            >
              Comenzar
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

// --- Componente Principal ---
export default function TradingJournalApp() {
  // Check if it's the first time opening the app
  // For Supabase users, this will be determined from Supabase data
  const [isFirstTime, setIsFirstTime] = useState(true);
  
  // Estado Global con Persistencia (sin datos hardcodeados)
  const [entries, setEntries] = useStickyState([], 'journal_entries_v1');
  const [availablePairs, setAvailablePairs] = useStickyState([], 'journal_pairs_v1');
  const [motivationalImages, setMotivationalImages] = useStickyState([], 'journal_images_v1');
  const [appTitle, setAppTitle] = useStickyState("ProTrader Journal", 'journal_title_v1');
  const [accountBalance, setAccountBalance] = useStickyState(0, 'journal_balance_v1');
  const [currentTheme, setCurrentTheme] = useStickyState('slate_blue', 'journal_theme_v1');

  // Estados temporales (UI)
  const [isDragging, setIsDragging] = useState(false);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(null);
  const [showSidebar, setShowSidebar] = useState(false); // Mobile sidebar toggle (vision board)
  const [showMetrics, setShowMetrics] = useState(false); // Mobile metrics overlay toggle 
  const [showSettings, setShowSettings] = useState(false);
  const [showSettingsMenu, setShowSettingsMenu] = useState(false); // Dropdown menu for mobile
  const [isAddEntryModalOpen, setIsAddEntryModalOpen] = useState(false);
  const [isViewEntryModalOpen, setIsViewEntryModalOpen] = useState(false);
  const [isEditEntryModalOpen, setIsEditEntryModalOpen] = useState(false);
  const [viewingEntry, setViewingEntry] = useState(null);
  const [editingEntry, setEditingEntry] = useState(null);
  const [isAddThoughtModalOpen, setIsAddThoughtModalOpen] = useState(false);
  const [isEditThoughtModalOpen, setIsEditThoughtModalOpen] = useState(false);
  const [editingThought, setEditingThought] = useState(null);
  const [newPairInput, setNewPairInput] = useState('');
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [resetStep, setResetStep] = useState(1); // 1: initial warning, 2: export offer, 3: final confirmation
  const [showSettingsCloseConfirm, setShowSettingsCloseConfirm] = useState(false);
  const [showProfileSettings, setShowProfileSettings] = useState(false);
  // Track settings state for unsaved changes detection
  const [settingsBalance, setSettingsBalance] = useState(0); // Can be number or empty string while typing
  const [settingsTheme, setSettingsTheme] = useState('slate_blue');
  const [settingsTitle, setSettingsTitle] = useState('');
  // Challenge mode: settings (persisted) and run state (persisted)
  const defaultChallengeSettings = {
    enabled: false,
    phase1TargetPercent: 8,
    phase2TargetPercent: 12,
    dailyLossLimitPercent: 5,
    totalLossLimitPercent: 5,
    startingBalance: null,
    challengeStartDate: null,
  };
  const defaultChallengeState = {
    phase1PassedAt: null,
    phase2PassedAt: null,
    highWaterMark: null,
    dayStartBalance: null,
    dayStartDate: null,
    referenceBalance: null,
  };
  // Initialize challenge from localStorage so the progress bar is visible on first paint after refresh
  const [challengeSettings, setChallengeSettings] = useState(() => {
    const stored = getStoredChallengeSettings();
    if (stored && typeof stored === 'object' && Object.keys(stored).length > 0) {
      return { ...defaultChallengeSettings, ...stored };
    }
    return defaultChallengeSettings;
  });
  const [challengeState, setChallengeState] = useState(() => defaultChallengeState);
  const [settingsChallenge, setSettingsChallenge] = useState(() => ({ ...defaultChallengeSettings }));
  const [showPhase1PassedToast, setShowPhase1PassedToast] = useState(false);
  const [showPhase2CongratsModal, setShowPhase2CongratsModal] = useState(false);
  const [showNearLossToast, setShowNearLossToast] = useState(false);
  const [showChallengeFailedModal, setShowChallengeFailedModal] = useState(false);
  const lastNearLossWarningAt = useRef(null);
  const prevChallengeEnabledRef = useRef(false);
  const [settingsSectionsExpanded, setSettingsSectionsExpanded] = useState({
    general: true,
    theme: false,
    challenge: false,
    pairs: false,
    importExport: false,
    account: false,
    danger: false,
  });
  const toggleSettingsSection = (key) => setSettingsSectionsExpanded((s) => ({ ...s, [key]: !s[key] }));
  const [isSlideshowActive, setIsSlideshowActive] = useState(false);
  const [slideshowIndex, setSlideshowIndex] = useState(0);
  const [showPairSelectionModal, setShowPairSelectionModal] = useState(false);
  const [showVisionBoardConfig, setShowVisionBoardConfig] = useState(false);
  const [slideshowDuration, setSlideshowDuration] = useStickyState(4000, 'journal_slideshow_duration_v1'); // Duration in milliseconds
  const [slideshowAnimation, setSlideshowAnimation] = useStickyState('smooth', 'journal_slideshow_animation_v1'); // 'smooth' or 'plain'
  const [customDuration, setCustomDuration] = useState('');
  const [durationMode, setDurationMode] = useState('preset'); // 'preset' or 'custom'
  const [showMetricsView, setShowMetricsView] = useState(false); // Toggle between vision board and metrics view
  const [chartType, setChartType] = useStickyState('donut', 'journal_metrics_chart_type_v1'); // Chart type: 'donut', 'pie', 'bar'
  const [showMetricsAsPercentage, setShowMetricsAsPercentage] = useState(false);
  const [themeTypeFilter, setThemeTypeFilter] = useState(() => {
    // Initialize based on current theme type
    return THEMES[currentTheme]?.type || 'dark';
  }); // 'dark' or 'light'

  const theme = THEMES[currentTheme].colors; 
  const [formState, setFormState] = useState({ pair: '', type: 'BUY', rr: '', pnl: '', notes: '', screenshotUrl: '' });
  const [entryFormErrors, setEntryFormErrors] = useState({ pair: false, rr: false, pnl: false });
  const [thoughtFormState, setThoughtFormState] = useState({ message: '', tradingViewUrl: '' });
  const RR_OPTIONS = ['SL', 'BE', '1:1', '1:2', '1:3', '1:4', '1:5'];

  // Authentication state
  const [user, setUser] = useState(null);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  // Helper: check if running in Demo Mode (LocalStorage only)
  const isDemoMode = () => typeof window !== 'undefined' && window.__DEMO_MODE__ === true;
  // For Supabase users and demo mode, start with loading true to prevent welcome modal flash
  const [isLoadingData, setIsLoadingData] = useState(() => isSupabaseConfigured() || (typeof window !== 'undefined' && window.__DEMO_MODE__ === true));
  // Loading state with progress and dynamic messages
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [loadingMessage, setLoadingMessage] = useState('Iniciando carga...');


  // Auth change handler - memoized to prevent infinite loop in Auth component
  const handleAuthChange = useCallback((newUser) => {
    // CRITICAL: If we're in password recovery mode, don't process the user
    // The Auth component will handle the recovery flow and show the password update form
    // Check both sessionStorage and URL hash as fallback
    const storageRecoveryMode = sessionStorage.getItem('password_recovery_mode') === 'true';
    const hashParams = new URLSearchParams(window.location.hash.substring(1));
    const urlRecoveryType = hashParams.get('type');
    const hasAccessToken = hashParams.has('access_token');
    const urlRecoveryMode = urlRecoveryType === 'recovery' || hasAccessToken;
    const isRecoveryMode = storageRecoveryMode || urlRecoveryMode;
    
    if (isRecoveryMode) {
      console.log('🔐 Recovery mode active in handleAuthChange - ignoring user change');
      // Mark recovery mode if URL indicates it but sessionStorage doesn't
      if (urlRecoveryMode && !storageRecoveryMode) {
        sessionStorage.setItem('password_recovery_mode', 'true');
      }
      // Don't process the user - keep showing Auth component with password update form
      return;
    }
    
    const previousUser = user;
    setUser(newUser);
    
    if (newUser) {
      console.log('User signed in:', newUser.email);
      
      // CRITICAL: If user changed, clear all data immediately to prevent showing old user's data
      if (previousUser && previousUser.id !== newUser.id) {
        console.log('User changed - clearing previous user data');
        clearUserData();
      }
      
      // Set loading state - don't set isFirstTime yet, wait for data to load
      if (isSupabaseConfigured()) {
        setIsLoadingData(true);
      }
    } else {
      console.log('User signed out');
      // CRITICAL: Clear all data when user signs out
      clearUserData();
      setIsLoadingData(false);
    }
  }, [user]); // Only depend on user to prevent infinite loop

  // Helper function to clear all user data from state
  const clearUserData = () => {
    setEntries([]);
    setAvailablePairs([]);
    setMotivationalImages([]);
    setAppTitle('ProTrader Journal');
    setAccountBalance(0);
    setCurrentTheme('slate_blue');
    setIsFirstTime(true);
  };

  const handleSignOut = async () => {
    if (!isSupabaseConfigured()) {
      return;
    }

    const { error } = await signOut();
    if (!error) {
      setUser(null);
      setShowSettings(false);
      console.log('User signed out successfully');
    } else {
      console.error('Error signing out:', error);
      alert('Error al cerrar sesión. Por favor, intenta de nuevo.');
    }
  };

  // Helper function to save all journal data
  // Requires Supabase to be configured and user to be authenticated
  const saveAllJournalData = async (updates = {}) => {
    setIsSaving(true);
    try {
      const nextChallengeSettings = updates.challengeSettings !== undefined ? updates.challengeSettings : challengeSettings;
      // Persist challenge settings to localStorage immediately so enable/disable survives refresh (even without Supabase)
      setStoredChallengeSettings(nextChallengeSettings);

      // In demo mode, skip Supabase auth check — saveJournalData routes to localStorage
      if (!isDemoMode() && (!isSupabaseConfigured() || !user)) {
        console.warn('Cannot save: User must be authenticated');
        return;
      }

      const { success, error } = await saveJournalData({
        entries: updates.entries !== undefined ? updates.entries : entries,
        availablePairs: updates.availablePairs !== undefined ? updates.availablePairs : availablePairs,
        motivationalImages: updates.motivationalImages !== undefined ? updates.motivationalImages : motivationalImages,
        appTitle: updates.appTitle !== undefined ? updates.appTitle : appTitle,
        accountBalance: updates.accountBalance !== undefined ? updates.accountBalance : accountBalance,
        currentTheme: updates.currentTheme !== undefined ? updates.currentTheme : currentTheme,
        initialized: true,
        challengeSettings: nextChallengeSettings,
        challengeState: updates.challengeState !== undefined ? updates.challengeState : challengeState,
      });

      if (!success && error) {
        console.error('Error saving journal data:', error);
      }
    } catch (error) {
      console.error('Error saving journal data:', error);
    } finally {
      setIsSaving(false);
    }
  };

  // Check authentication status on mount
  useEffect(() => {
    const checkAuth = async () => {
      // Demo Mode: skip Supabase auth entirely
      if (isDemoMode()) {
        setIsCheckingAuth(false);
        return;
      }
      if (!isSupabaseConfigured()) {
        setIsCheckingAuth(false);
        return;
      }
      
      // CRITICAL: Check for password recovery token in URL FIRST (synchronously)
      // This must happen before checking for existing session
      const hashParams = new URLSearchParams(window.location.hash.substring(1));
      const type = hashParams.get('type');
      const isRecoveryFlow = type === 'recovery';
      const isEmailVerificationFlow = type === 'email' || type === 'signup' || type === 'email_change';
      
      // CRITICAL: Only mark recovery mode if type is explicitly 'recovery'
      // Email verification also has access_token, so we must check type first
      // If it's email verification, clear any recovery mode flags
      if (isEmailVerificationFlow) {
        console.log('🔐 Email verification/change detected in URL during mount - clearing recovery mode');
        sessionStorage.removeItem('password_recovery_mode');
      } else if (isRecoveryFlow) {
        console.log('🔐 Recovery token detected in URL during mount - marking recovery mode');
        sessionStorage.setItem('password_recovery_mode', 'true');
        // Don't set user - let Auth component handle the recovery flow
        setIsCheckingAuth(false);
        return;
      }
      
      try {
        const { user: currentUser } = await getCurrentUser();
        // Only set user if we're not in recovery mode
        const isRecoveryMode = sessionStorage.getItem('password_recovery_mode') === 'true';
        if (!isRecoveryMode) {
          setUser(currentUser);
        }
      } catch (error) {
        console.error('Error checking auth:', error);
      } finally {
        setIsCheckingAuth(false);
      }
    };
    
    checkAuth();
  }, []);

  // Listen for hash changes to detect password recovery token
  // This handles the case where user clicks recovery link while already logged in
  useEffect(() => {
    const handleHashChange = () => {
      const hashParams = new URLSearchParams(window.location.hash.substring(1));
      const type = hashParams.get('type');
      const isRecoveryFlow = type === 'recovery';
      const isEmailVerificationFlow = type === 'email' || type === 'signup' || type === 'email_change';
      
      // CRITICAL: Only mark recovery mode if type is explicitly 'recovery'
      // Email verification also has access_token, so we must check type first
      if (isEmailVerificationFlow) {
        console.log('🔐 Email verification/change detected in URL hash change - clearing recovery mode');
        sessionStorage.removeItem('password_recovery_mode');
        // Don't clear user - let them log in automatically
      } else if (isRecoveryFlow) {
        console.log('🔐 Recovery token detected in URL hash change - marking recovery mode');
        sessionStorage.setItem('password_recovery_mode', 'true');
        // Force re-render to show Auth component
        setUser(null);
      }
    };

    // Check immediately in case hash is already present
    handleHashChange();
    
    // Listen for hash changes
    window.addEventListener('hashchange', handleHashChange);
    
    return () => {
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, []);

  // Sync theme type filter when current theme changes
  useEffect(() => {
    const currentThemeType = THEMES[currentTheme]?.type;
    if (currentThemeType) {
      setThemeTypeFilter(currentThemeType);
    }
  }, [currentTheme]);

  // Trade outcome: prioritize R:R selection over PnL sign
  const getTradeOutcome = (entry, pnl) => {
    const rr = typeof entry?.rr === 'string' ? entry.rr.trim().toUpperCase() : '';
    if (rr === 'BE' || rr === 'BREAK-EVEN' || rr === 'BREAK EVEN') return 'BREAK-EVEN';
    if (rr === 'SL' || rr === 'STOP LOSS' || rr === 'STOP-LOSS') return 'LOSS';
    if (rr) return 'WIN';

    // Fallback for old/invalid entries: use PnL sign
    if (pnl > 0) return 'WIN';
    if (pnl < 0) return 'LOSS';
    return 'BREAK-EVEN';
  };

  // Métricas
  const metrics = useMemo(() => {
    const currentYear = currentDate.getFullYear();
    const currentMonth = currentDate.getMonth();
    const createStat = () => ({ val: 0, count: 0, wins: 0, losses: 0, breakEven: 0, winRate: 0 });
    const stats = { daily: createStat(), weekly: createStat(), monthly: createStat(), annual: createStat(), global: createStat() };
    
    // Inicializar arrays para semanas del mes y meses del año
    const weeksInMonth = getWeeksInMonth(currentYear, currentMonth);
    const weeklyStats = Array.from({ length: weeksInMonth }, () => createStat());
    const monthlyStats = Array.from({ length: 12 }, () => createStat());

    entries.forEach(entry => {
      // Skip non-trading entries (thoughts, dayoff) - these are visual only
      if (entry.entryType === 'thought' || entry.entryType === 'dayoff') return;
      
      // Only process entries that have a valid pnl (trading entries)
      if (entry.pnl === undefined || entry.pnl === null) return;
      
      const entryDate = new Date(entry.date);
      const pnl = parseFloat(entry.pnl);
      
      // Safety check: skip if pnl is not a valid number
      if (isNaN(pnl)) return;
      
      const outcome = getTradeOutcome(entry, pnl);
      const isWin = outcome === 'WIN';
      const isLoss = outcome === 'LOSS';
      const isBreakEven = outcome === 'BREAK-EVEN';
      const updateStat = (statObj) => {
        statObj.val += pnl;
        statObj.count++;
        if (isWin) statObj.wins++;
        if (isLoss) statObj.losses++;
        if (isBreakEven) statObj.breakEven++;
      };
      updateStat(stats.global);
      if (entryDate.getFullYear() === currentYear) {
        updateStat(stats.annual);
        
        // Actualizar estadísticas mensuales (12 meses)
        const entryMonth = entryDate.getMonth();
        updateStat(monthlyStats[entryMonth]);
        
        if (entryDate.getMonth() === currentMonth) {
          updateStat(stats.monthly);
          
          // Actualizar estadísticas semanales del mes actual
          const weekInMonth = getWeekInMonth(entryDate);
          if (weekInMonth >= 1 && weekInMonth <= weeksInMonth) {
            updateStat(weeklyStats[weekInMonth - 1]);
          }
        }
        
        const contextDate = selectedDate || new Date();
        if (getWeekNumber(entryDate) === getWeekNumber(contextDate)) updateStat(stats.weekly);
      }
      if (selectedDate && isSameDay(entryDate, selectedDate)) updateStat(stats.daily);
    });

    // Calcular winRate para todas las estadísticas
    const calculateWinRate = (statObj) => {
      const totalDecisive = statObj.wins + statObj.losses;
      statObj.winRate = totalDecisive > 0 ? (statObj.wins / totalDecisive) * 100 : 0;
    };
    
    Object.keys(stats).forEach(key => {
      calculateWinRate(stats[key]);
    });
    
    weeklyStats.forEach(calculateWinRate);
    monthlyStats.forEach(calculateWinRate);
    
    return { 
      ...stats, 
      weeklyStats, // Array de semanas del mes
      monthlyStats, // Array de meses del año
      currentBalance: accountBalance + stats.annual.val 
    };
  }, [entries, currentDate, selectedDate, accountBalance]);

  // Challenge mode: reference balance, profit %, daily loss %, total loss % (drawdown)
  const challengeMetrics = useMemo(() => {
    const currentBalance = metrics.currentBalance;
    const ref = challengeSettings.startingBalance ?? challengeState.referenceBalance;
    const referenceBalance = (ref != null && ref !== undefined) ? ref : (challengeSettings.enabled ? currentBalance : null);
    let profitPercent = null;
    if (challengeSettings.enabled && referenceBalance != null && referenceBalance > 0 && typeof currentBalance === 'number') {
      profitPercent = ((currentBalance - referenceBalance) / referenceBalance) * 100;
    }
    // Daily loss: derive "balance at start of today" from current balance minus today's PnL (no persisted dayStart needed)
    const today = new Date();
    const todayPnL = entries
      .filter((e) => e.pnl != null && !isNaN(parseFloat(e.pnl)) && e.entryType !== 'thought' && e.entryType !== 'dayoff')
      .filter((e) => isSameDay(new Date(e.date), today))
      .reduce((sum, e) => sum + parseFloat(e.pnl), 0);
    const dayStartBalanceForToday = typeof currentBalance === 'number' ? currentBalance - todayPnL : null;
    let dailyLossPercent = 0;
    if (challengeSettings.enabled && dayStartBalanceForToday != null && dayStartBalanceForToday > 0 && typeof currentBalance === 'number' && currentBalance < dayStartBalanceForToday) {
      dailyLossPercent = ((dayStartBalanceForToday - currentBalance) / dayStartBalanceForToday) * 100;
    }
    const hwm = challengeState.highWaterMark ?? referenceBalance;
    let totalLossPercent = 0;
    if (challengeSettings.enabled && hwm != null && hwm > 0 && typeof currentBalance === 'number' && currentBalance < hwm) {
      totalLossPercent = ((hwm - currentBalance) / hwm) * 100;
    }
    return {
      referenceBalance: challengeSettings.enabled ? referenceBalance : null,
      currentBalance: challengeSettings.enabled ? currentBalance : null,
      profitPercent: profitPercent ?? 0,
      dailyLossPercent,
      totalLossPercent,
    };
  }, [challengeSettings.enabled, challengeSettings.startingBalance, challengeState.referenceBalance, challengeState.highWaterMark, metrics.currentBalance, entries]);

  // When challenge is enabled with "use current balance", snapshot reference balance once
  useEffect(() => {
    if (!challengeSettings.enabled || challengeSettings.startingBalance != null) return;
    if (challengeState.referenceBalance != null && challengeState.referenceBalance !== undefined) return;
    if (typeof metrics.currentBalance !== 'number') return;
    setChallengeState((s) => ({ ...s, referenceBalance: metrics.currentBalance }));
  }, [challengeSettings.enabled, challengeSettings.startingBalance, challengeState.referenceBalance, metrics.currentBalance]);

  // Update high water mark when current balance exceeds it
  useEffect(() => {
    if (!challengeSettings.enabled || typeof metrics.currentBalance !== 'number') return;
    const ref = challengeSettings.startingBalance ?? challengeState.referenceBalance ?? metrics.currentBalance;
    const hwm = challengeState.highWaterMark ?? ref;
    if (metrics.currentBalance > hwm) {
      setChallengeState((s) => ({ ...s, highWaterMark: metrics.currentBalance }));
    }
  }, [challengeSettings.enabled, challengeSettings.startingBalance, challengeState.referenceBalance, challengeState.highWaterMark, metrics.currentBalance]);

  // Sync ref on mount so restoring Challenge ON from localStorage doesn't trigger "just turned ON" logic
  useEffect(() => {
    prevChallengeEnabledRef.current = challengeSettings.enabled;
  }, []);

  // When challenge is turned ON, start a fresh run so profit % uses current capital (fixes wrong % after reset/re-enable)
  useEffect(() => {
    const enabled = challengeSettings.enabled;
    const wasEnabled = prevChallengeEnabledRef.current;
    if (enabled && !wasEnabled) {
      const refBalance = challengeSettings.startingBalance != null ? challengeSettings.startingBalance : (typeof metrics.currentBalance === 'number' ? metrics.currentBalance : null);
      const freshState = {
        ...defaultChallengeState,
        referenceBalance: refBalance,
      };
      setChallengeState(freshState);
      saveAllJournalData({ challengeState: freshState });
    }
    prevChallengeEnabledRef.current = enabled;
  }, [challengeSettings.enabled, challengeSettings.startingBalance, metrics.currentBalance]);

  // Step 5: Alert logic — Phase 1 passed, Phase 2 passed, Near loss warning (throttled)
  useEffect(() => {
    if (!challengeSettings.enabled) return;
    if (isLoadingData) return;
    const refBalance = challengeSettings.startingBalance ?? challengeState.referenceBalance ?? metrics.currentBalance;
    if (refBalance == null || refBalance <= 0) return;
    const now = new Date().toISOString();
    const { profitPercent, dailyLossPercent, totalLossPercent } = challengeMetrics;
    const p1Target = challengeSettings.phase1TargetPercent;
    const p2Target = challengeSettings.phase2TargetPercent;
    const dailyLimit = challengeSettings.dailyLossLimitPercent;
    const totalLimit = challengeSettings.totalLossLimitPercent;
    const p1Passed = !!challengeState.phase1PassedAt;
    const p2Passed = !!challengeState.phase2PassedAt;

    if (typeof profitPercent === 'number' && profitPercent >= p2Target && !p2Passed) {
      const newState = {
        ...challengeState,
        phase1PassedAt: challengeState.phase1PassedAt || now,
        phase2PassedAt: now,
      };
      setChallengeState(newState);
      saveAllJournalData({ challengeState: newState });
      setShowPhase2CongratsModal(true);
      return;
    }
    if (typeof profitPercent === 'number' && profitPercent >= p1Target && !p1Passed) {
      const newState = { ...challengeState, phase1PassedAt: now };
      setChallengeState(newState);
      saveAllJournalData({ challengeState: newState });
      setShowPhase1PassedToast(true);
      return;
    }
    const failedDaily = dailyLimit > 0 && typeof dailyLossPercent === 'number' && dailyLossPercent >= dailyLimit;
    const failedTotal = totalLimit > 0 && typeof totalLossPercent === 'number' && totalLossPercent >= totalLimit;
    if (failedDaily || failedTotal) {
      setShowChallengeFailedModal(true);
      return;
    }
    const warningThreshold = 0.8;
    const nearDaily = dailyLimit > 0 && dailyLossPercent >= dailyLimit * warningThreshold;
    const nearTotal = totalLimit > 0 && totalLossPercent >= totalLimit * warningThreshold;
    if (nearDaily || nearTotal) {
      const throttleMs = 120000;
      const last = lastNearLossWarningAt.current;
      if (last == null || Date.now() - last >= throttleMs) {
        lastNearLossWarningAt.current = Date.now();
        setShowNearLossToast(true);
      }
    }
  }, [
    challengeSettings.enabled,
    challengeSettings.startingBalance,
    challengeSettings.phase1TargetPercent,
    challengeSettings.phase2TargetPercent,
    challengeSettings.dailyLossLimitPercent,
    challengeSettings.totalLossLimitPercent,
    challengeMetrics.profitPercent,
    challengeMetrics.dailyLossPercent,
    challengeMetrics.totalLossPercent,
    challengeState.referenceBalance,
    challengeState.phase1PassedAt,
    challengeState.phase2PassedAt,
    isLoadingData,
    metrics.currentBalance,
  ]);

  // Handlers
  const handleDayClick = (day) => setSelectedDate(new Date(currentDate.getFullYear(), currentDate.getMonth(), day));
  const handleBackToDashboard = () => setSelectedDate(null);
  const handleAddEntry = async (e) => {
    e.preventDefault();
    const err = {
      pair: !formState.pair || (typeof formState.pair === 'string' && !formState.pair.trim()),
      rr: !formState.rr || (typeof formState.rr === 'string' && !formState.rr.trim()),
      pnl: formState.pnl === '' || formState.pnl === undefined,
    };
    if (err.pair || err.rr || err.pnl) {
      setEntryFormErrors(err);
      return;
    }
    setEntryFormErrors({ pair: false, rr: false, pnl: false });
    const newEntry = { 
      id: Date.now(), date: selectedDate.toISOString(), pair: formState.pair.toUpperCase(), type: formState.type, 
      rr: formState.rr || '1:1', pnl: parseFloat(formState.pnl), notes: formState.notes, screenshotUrl: formState.screenshotUrl
    };
    const updatedEntries = [...entries, newEntry];
    setEntries(updatedEntries);
    setFormState({ pair: '', type: 'BUY', rr: '', pnl: '', notes: '', screenshotUrl: '' }); 
    setIsAddEntryModalOpen(false);
    await saveAllJournalData({ entries: updatedEntries });
  };
  const handleAddPair = async () => {
    if (newPairInput && !availablePairs.includes(newPairInput.toUpperCase())) {
      const updatedPairs = [...availablePairs, newPairInput.toUpperCase()];
      setAvailablePairs(updatedPairs);
      setNewPairInput('');
      await saveAllJournalData({ availablePairs: updatedPairs });
    }
  };
  
  const handleTogglePairFromModal = async (pair) => {
    const upperPair = pair.toUpperCase();
    let updatedPairs;
    if (availablePairs.includes(upperPair)) {
      updatedPairs = availablePairs.filter(p => p !== upperPair);
    } else {
      updatedPairs = [...availablePairs, upperPair];
    }
    setAvailablePairs(updatedPairs);
    await saveAllJournalData({ availablePairs: updatedPairs });
  };
  const handleRemovePair = async (pair) => {
    const updatedPairs = availablePairs.filter(p => p !== pair);
    setAvailablePairs(updatedPairs);
    await saveAllJournalData({ availablePairs: updatedPairs });
  };
  const handleDeleteEntry = async (id) => {
    const updatedEntries = entries.filter(e => e.id !== id);
    setEntries(updatedEntries);
    await saveAllJournalData({ entries: updatedEntries });
  };

  const handleViewEntry = (entry) => {
    // Safety check: only view trading entries (not thoughts or dayoff)
    if (entry.entryType === 'thought' || entry.entryType === 'dayoff') return;
    setViewingEntry(entry);
    setIsViewEntryModalOpen(true);
  };
  const handleEditEntry = (entry) => {
    // Safety check: only edit trading entries (not thoughts or dayoff)
    if (entry.entryType === 'thought' || entry.entryType === 'dayoff') return;
    setEditingEntry(entry);
    setEntryFormErrors({ pair: false, rr: false, pnl: false });
    setFormState({
      pair: entry.pair,
      type: entry.type,
      rr: entry.rr,
      // Preserve 0 values for break even trades
      pnl: entry.pnl != null ? entry.pnl.toString() : '',
      notes: entry.notes || '',
      screenshotUrl: entry.screenshotUrl || ''
    });
    setIsViewEntryModalOpen(false);
    setIsEditEntryModalOpen(true);
  };
  const handleUpdateEntry = async (e) => {
    e.preventDefault();
    if (!editingEntry) return;
    const err = {
      pair: !formState.pair || (typeof formState.pair === 'string' && !formState.pair.trim()),
      rr: !formState.rr || (typeof formState.rr === 'string' && !formState.rr.trim()),
      pnl: formState.pnl === '' || formState.pnl === undefined,
    };
    if (err.pair || err.rr || err.pnl) {
      setEntryFormErrors(err);
      return;
    }
    setEntryFormErrors({ pair: false, rr: false, pnl: false });
    const updatedEntry = {
      ...editingEntry,
      pair: formState.pair.toUpperCase(),
      type: formState.type,
      rr: formState.rr || '1:1',
      pnl: parseFloat(formState.pnl),
      notes: formState.notes,
      screenshotUrl: formState.screenshotUrl
    };
    const updatedEntries = entries.map(e => e.id === editingEntry.id ? updatedEntry : e);
    setEntries(updatedEntries);
    setFormState({ pair: '', type: 'BUY', rr: '', pnl: '', notes: '', screenshotUrl: '' });
    setEditingEntry(null);
    setIsEditEntryModalOpen(false);
    await saveAllJournalData({ entries: updatedEntries });
  };
  
  // Thought handlers
  const handleAddThought = (e) => {
    e.preventDefault();
    if (!selectedDate) {
      alert('Por favor selecciona un día primero');
      return;
    }
    if (!thoughtFormState.message && !thoughtFormState.tradingViewUrl) return;
    const newThought = { 
      id: Date.now(), 
      date: selectedDate.toISOString(), 
      entryType: 'thought',
      message: thoughtFormState.message,
      tradingViewUrl: thoughtFormState.tradingViewUrl
    };
    setEntries([...entries, newThought]);
    setThoughtFormState({ message: '', tradingViewUrl: '' });
    setIsAddThoughtModalOpen(false);
  };
  
  const handleEditThought = (thought) => {
    setEditingThought(thought);
    setThoughtFormState({
      message: thought.message || '',
      tradingViewUrl: thought.tradingViewUrl || ''
    });
    setIsEditThoughtModalOpen(true);
  };
  
  const handleUpdateThought = (e) => {
    e.preventDefault();
    if (!editingThought) return;
    if (!thoughtFormState.message && !thoughtFormState.tradingViewUrl) return;
    const updatedThought = {
      ...editingThought,
      message: thoughtFormState.message,
      tradingViewUrl: thoughtFormState.tradingViewUrl
    };
    setEntries(entries.map(e => e.id === editingThought.id ? updatedThought : e));
    setThoughtFormState({ message: '', tradingViewUrl: '' });
    setEditingThought(null);
    setIsEditThoughtModalOpen(false);
  };
  
  const handleDeleteThought = (id) => setEntries(entries.filter(e => e.id !== id));
  
  // Day Off handler
  const handleToggleDayOff = () => {
    if (!selectedDate) return;
    
    const dayEntries = entries.filter(e => isSameDay(new Date(e.date), selectedDate));
    const existingDayOff = dayEntries.find(e => e.entryType === 'dayoff');
    
    if (existingDayOff) {
      // Remove day off
      setEntries(entries.filter(e => e.id !== existingDayOff.id));
    } else {
      // Add day off
      const newDayOff = {
        id: Date.now(),
        date: selectedDate.toISOString(),
        entryType: 'dayoff',
        message: 'DAY OFF'
      };
      setEntries([...entries, newDayOff]);
    }
  };
  const changeMonth = (offset) => setCurrentDate(new Date(currentDate.setMonth(currentDate.getMonth() + offset)));
  
  // Image Upload Handler
  const handleImageUpload = async (files) => {
    const imageFiles = Array.from(files).filter(file => file.type.startsWith('image/'));
    if (imageFiles.length === 0) return;

    const { useSupabase, userId } = await getStorageMode();
    const newImages = [];
    const uploadErrors = [];
    const MAX_STORAGE_FILE_SIZE = 5 * 1024 * 1024; // 5 MB (matches Supabase bucket limit)
    const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/jpg', 'image/png'];

    const readFileAsDataUrl = (file) => new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (event) => resolve(event.target.result);
      reader.onerror = () => reject(new Error(`No se pudo leer "${file.name}"`));
      reader.readAsDataURL(file);
    });

    for (const file of imageFiles) {
      try {
        if (useSupabase && userId) {
          if (!ALLOWED_MIME_TYPES.includes(file.type.toLowerCase())) {
            uploadErrors.push(`"${file.name}": formato no soportado (usa JPG o PNG).`);
            continue;
          }
          if (file.size > MAX_STORAGE_FILE_SIZE) {
            const sizeMb = (file.size / (1024 * 1024)).toFixed(2);
            uploadErrors.push(`"${file.name}" (${sizeMb} MB) supera el límite de 5 MB.`);
            continue;
          }

          // Upload to Supabase Storage without falling back to oversized base64
          const { url, error } = await uploadImageToStorage(file, userId);
          if (error || !url) {
            console.error('Error uploading image:', error);
            uploadErrors.push(`"${file.name}": ${error?.message || 'error al subir a Storage'}`);
          } else {
            newImages.push({
              id: Date.now() + Math.random(),
              src: url
            });
          }
        } else {
          // Local / Demo mode only: store as base64
          const dataUrl = await readFileAsDataUrl(file);
          newImages.push({
            id: Date.now() + Math.random(),
            src: dataUrl
          });
        }
      } catch (error) {
        console.error('Error processing image:', error);
        uploadErrors.push(`"${file.name}": ${error?.message || 'error al procesar la imagen'}`);
      }
    }

    if (newImages.length > 0) {
      const updatedImages = [...motivationalImages, ...newImages];
      setMotivationalImages(updatedImages);
      await saveAllJournalData({ motivationalImages: updatedImages });
    }

    if (uploadErrors.length > 0) {
      alert(`No se pudieron subir algunas imágenes:\n\n${uploadErrors.join('\n')}`);
    }
  };

  // Drag & Drop
  const handleDragOver = (e) => { e.preventDefault(); setIsDragging(true); };
  const handleDragLeave = () => setIsDragging(false);
  const handleDrop = async (e) => {
    e.preventDefault();
    setIsDragging(false);
    const files = Array.from(e.dataTransfer.files);
    await handleImageUpload(files);
  };
  
  const handleDeleteImage = async (id, e) => {
    e.stopPropagation();
    
    const imageToDelete = motivationalImages.find(img => img.id === id);
    if (!imageToDelete) return;
    
    const { useSupabase, userId } = await getStorageMode();
    
    // If image is stored in Supabase Storage, delete it
    if (useSupabase && userId && imageToDelete.src && !imageToDelete.src.startsWith('data:')) {
      const { error } = await deleteImageFromStorage(imageToDelete.src, userId);
      if (error) {
        console.error('Error deleting image from storage:', error);
        // Continue with deletion from state even if storage delete fails
      }
    }
    
    // Remove from state
    const updatedImages = motivationalImages.filter(img => img.id !== id);
    setMotivationalImages(updatedImages);
    await saveAllJournalData({ motivationalImages: updatedImages });
  };

  // Migrate base64 images to Supabase Storage
  const migrateImagesToStorage = async (imagesToCheck = null) => {
    if (!isSupabaseConfigured() || !user) return;
    
    // Use provided images or fall back to state
    const images = imagesToCheck || motivationalImages;
    
    const imagesNeedingMigration = images.filter(
      img => img.src && img.src.startsWith('data:') && img.needsMigration !== false
    );
    
    if (imagesNeedingMigration.length === 0) return;
    
    console.log(`Migrating ${imagesNeedingMigration.length} images to Supabase Storage...`);
    
    const migratedImages = [...images];
    let migrationCount = 0;
    
    for (let i = 0; i < imagesNeedingMigration.length; i++) {
      const image = imagesNeedingMigration[i];
      const imageIndex = migratedImages.findIndex(img => img.id === image.id);
      
      if (imageIndex === -1) continue;
      
      try {
        const { url, error } = await migrateBase64ToStorage(image.src, user.id);
        if (error) {
          console.error(`Failed to migrate image ${image.id}:`, error);
          // Mark as not needing migration to avoid retrying
          migratedImages[imageIndex].needsMigration = false;
        } else {
          // Update image source to URL
          migratedImages[imageIndex].src = url;
          migratedImages[imageIndex].needsMigration = false;
          migrationCount++;
        }
      } catch (error) {
        console.error(`Error migrating image ${image.id}:`, error);
        migratedImages[imageIndex].needsMigration = false;
      }
    }
    
    if (migrationCount > 0) {
      console.log(`Successfully migrated ${migrationCount} images`);
      setMotivationalImages(migratedImages);
      await saveAllJournalData({ motivationalImages: migratedImages });
    }
  };

  // Slideshow handlers
  const toggleSlideshow = () => {
    if (motivationalImages.length >= 3) {
      setIsSlideshowActive(!isSlideshowActive);
      if (!isSlideshowActive) {
        setSlideshowIndex(0);
      }
    }
  };

  const handleSlideshowNext = () => {
    setSlideshowIndex((prev) => (prev + 1) % motivationalImages.length);
  };

  const handleSlideshowPrev = () => {
    setSlideshowIndex((prev) => (prev - 1 + motivationalImages.length) % motivationalImages.length);
  };

  // Auto-advance slideshow
  useEffect(() => {
    if (isSlideshowActive && motivationalImages.length >= 3) {
      const interval = setInterval(() => {
        setSlideshowIndex((prev) => (prev + 1) % motivationalImages.length);
      }, slideshowDuration); // Use configurable duration
      return () => clearInterval(interval);
    }
  }, [isSlideshowActive, motivationalImages.length, slideshowDuration]);

  // Reset slideshow index when images change or slideshow is disabled
  useEffect(() => {
    if (!isSlideshowActive || motivationalImages.length < 3) {
      setSlideshowIndex(0);
    }
    if (slideshowIndex >= motivationalImages.length && motivationalImages.length > 0) {
      setSlideshowIndex(0);
    }
  }, [motivationalImages.length, isSlideshowActive, slideshowIndex]);

  // Initialize duration mode when Vision Board config modal opens
  useEffect(() => {
    if (showVisionBoardConfig) {
      const currentSeconds = slideshowDuration / 1000;
      if (currentSeconds === 3 || currentSeconds === 5 || currentSeconds === 10) {
        setDurationMode('preset');
        setCustomDuration('');
      } else {
        setDurationMode('custom');
        setCustomDuration(currentSeconds.toString());
      }
    } else {
      // Reset when modal closes
      setCustomDuration('');
      setDurationMode('preset');
    }
  }, [showVisionBoardConfig, slideshowDuration]);

  // Handle Welcome Modal Completion
  const handleWelcomeComplete = async (preferences) => {
    setAppTitle(preferences.title || 'ProTrader Journal');
    setCurrentTheme(preferences.theme);
    setAccountBalance(preferences.initialCapital);
    setAvailablePairs(preferences.pairs);
    setIsFirstTime(false);
    
    // Save initialized state immediately
    // For Supabase users and demo mode, this will be saved to storage
    if ((isSupabaseConfigured() && user) || isDemoMode()) {
      const dataToSave = {
        entries: [],
        availablePairs: preferences.pairs || [],
        motivationalImages: [],
        appTitle: preferences.title || 'ProTrader Journal',
        accountBalance: preferences.initialCapital || 0,
        currentTheme: preferences.theme || 'slate_blue',
        initialized: true
      };
      await saveJournalData(dataToSave);
    }
  };

  // --- Load data from Supabase (when authenticated) ---
  useEffect(() => {
    const loadData = async () => {
      // CRITICAL: Clear data immediately when starting to load for a new user
      // This prevents showing old user's data while loading
      if (isSupabaseConfigured() && user) {
        setIsLoadingData(true);
        setLoadingProgress(0);
        setLoadingMessage('Iniciando carga...');
        // Clear data immediately to prevent showing stale data
        setEntries([]);
        setAvailablePairs([]);
        setMotivationalImages([]);
        setAppTitle('ProTrader Journal');
        setAccountBalance(0);
        setCurrentTheme('slate_blue');
      } else if (isDemoMode()) {
        // Demo Mode: just show a brief loading screen
        setIsLoadingData(true);
        setLoadingProgress(0);
        setLoadingMessage('Cargando datos locales...');
      }
      
      try {
        console.log('Loading journal data...', { user: user?.email, isSupabaseConfigured: isSupabaseConfigured() });
        
        // Simulate loading steps with progress
        setLoadingMessage('Conectando con el servidor...');
        setLoadingProgress(10);
        await new Promise(resolve => setTimeout(resolve, 200));
        
        setLoadingMessage('Cargando datos de entradas...');
        setLoadingProgress(25);
        await new Promise(resolve => setTimeout(resolve, 300));
        
        setLoadingMessage('Cargando preferencias de usuario...');
        setLoadingProgress(50);
        await new Promise(resolve => setTimeout(resolve, 200));
        
        setLoadingMessage('Cargando métricas operacionales...');
        setLoadingProgress(70);
        
        const { data, error } = await loadJournalData();
        
        if (error) {
          console.error('Error loading journal data:', error);
          // If user is authenticated but data load fails, show error
          if (isSupabaseConfigured() && user) {
            alert('Error al cargar los datos. Por favor, recarga la página.');
            setIsLoadingData(false);
            return;
          }
        }
        setLoadingMessage('Procesando datos...');
        setLoadingProgress(85);
        await new Promise(resolve => setTimeout(resolve, 200));
        
        console.log('Loaded journal data:', { 
          hasData: !!data, 
          entriesCount: data?.entries?.length || 0,
          pairsCount: data?.availablePairs?.length || 0,
          imagesCount: data?.motivationalImages?.length || 0,
          initialized: data?.initialized
        });
        
        if (data) {
          setLoadingMessage('Aplicando configuración...');
          setLoadingProgress(90);
          await new Promise(resolve => setTimeout(resolve, 150));
          
          setLoadingMessage('Finalizando...');
          setLoadingProgress(100);
          await new Promise(resolve => setTimeout(resolve, 200));
          
          if (data.entries) setEntries(data.entries);
          if (data.availablePairs) setAvailablePairs(data.availablePairs);
          if (data.motivationalImages) setMotivationalImages(data.motivationalImages);
          if (data.appTitle) setAppTitle(data.appTitle);
          if (data.accountBalance !== undefined) setAccountBalance(data.accountBalance);
          if (data.currentTheme) setCurrentTheme(data.currentTheme);
          const serverChallenge = { ...defaultChallengeSettings, ...(data.challengeSettings || {}) };
          const storedChallenge = getStoredChallengeSettings();
          const mergedChallenge = (storedChallenge?.enabled === true)
            ? { ...serverChallenge, ...storedChallenge }
            : serverChallenge;
          setChallengeSettings(mergedChallenge);
          setChallengeState({ ...defaultChallengeState, ...(data.challengeState || {}) });
          prevChallengeEnabledRef.current = !!(mergedChallenge.enabled);
          
          // Use initialized field from Supabase or LocalStorage (demo mode)
          if (isSupabaseConfigured() && user) {
            setIsFirstTime(data.initialized !== true);
            console.log('Supabase user - isFirstTime:', data.initialized !== true, 'initialized:', data.initialized);
            
            // Trigger migration after data is loaded
            if (data.motivationalImages) {
              // Small delay to ensure state is updated, pass images directly to avoid state timing issues
              setTimeout(() => {
                migrateImagesToStorage(data.motivationalImages);
              }, 1000);
            }
          } else if (isDemoMode()) {
            // Demo Mode: use initialized flag from localStorage
            setIsFirstTime(data.initialized !== true);
            console.log('[Demo] isFirstTime:', data.initialized !== true, 'initialized:', data.initialized);
          } else {
            // If Supabase is not configured, show first-time setup
            setIsFirstTime(true);
          }
        } else {
          console.log('No data loaded - will show first-time setup');
          setIsFirstTime(true);
        }
        
        setLoadingMessage('Finalizando...');
        setLoadingProgress(100);
        await new Promise(resolve => setTimeout(resolve, 300));
      } catch (error) {
        console.error('Error loading journal data:', error);
        // On error, assume first time to be safe
        setIsFirstTime(true);
      } finally {
        // Data loading is complete
        setIsLoadingData(false);
        setLoadingProgress(0);
      }
    };

    // Only load if user is authenticated OR we are in demo mode
    if (isSupabaseConfigured() && user) {
      loadData();
    } else if (isDemoMode()) {
      // Demo Mode: load from localStorage
      loadData();
    } else if (!isSupabaseConfigured()) {
      // If Supabase is not configured (and not demo), show first-time setup but restore challenge mode from localStorage
      setIsLoadingData(false);
      setIsFirstTime(true);
      const stored = getStoredChallengeSettings();
      if (stored && typeof stored === 'object' && Object.keys(stored).length > 0) {
        setChallengeSettings((prev) => ({ ...prev, ...stored }));
      }
    } else {
      // If Supabase is configured but no user, don't load data
      setIsLoadingData(false);
    }
  }, [user]); // Reload when user changes


  // --- Auto-save when data changes (debounced) ---
  useEffect(() => {
    if (isFirstTime) return;

    const saveTimeout = setTimeout(() => {
      const allData = {
        entries,
        availablePairs,
        motivationalImages,
        appTitle,
        accountBalance,
        currentTheme,
        // For Supabase users and demo mode, initialized should be true if not first time
        initialized: (isSupabaseConfigured() && user) || isDemoMode() ? true : false,
        challengeSettings,
        challengeState,
      };
      saveJournalData(allData);
      setStoredChallengeSettings(challengeSettings);
    }, 1000); // Save 1 second after last change

    return () => clearTimeout(saveTimeout);
  }, [entries, availablePairs, motivationalImages, appTitle, accountBalance, currentTheme, isFirstTime, user, challengeSettings, challengeState]);

  // CSV Parser Helper
  const parseCSVLine = (line) => {
    const result = [];
    let current = '';
    let inQuotes = false;
    
    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      const nextChar = line[i + 1];
      
      if (char === '"') {
        if (inQuotes && nextChar === '"') {
          current += '"';
          i++; // Skip next quote
        } else {
          inQuotes = !inQuotes;
        }
      } else if (char === ',' && !inQuotes) {
        result.push(current.trim());
        current = '';
      } else {
        current += char;
      }
    }
    result.push(current.trim()); // Push last field
    return result;
  };

  // Importar CSV
  const handleImportData = () => {
    if (isDemoMode()) { alert('La importación de datos no está disponible en la versión Demo.\nSolicita acceso Premium para esta función.'); return; }
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.csv';
    input.onchange = (e) => {
      const file = e.target.files[0];
      if (!file) return;

      
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const text = event.target.result;
          const lines = text.split('\n').filter(line => line.trim());
          
          if (lines.length < 2) {
            alert('El archivo CSV está vacío o no tiene el formato correcto');
            return;
          }
          
          // Skip header row
          const dataLines = lines.slice(1);
          const importedEntries = [];
          const existingIds = new Set(entries.map(e => e.id));
          
          dataLines.forEach((line, index) => {
            if (!line.trim()) return;
            
            try {
              const fields = parseCSVLine(line);
              
              if (fields.length < 8) {
                console.warn(`Línea ${index + 2} tiene formato incorrecto, se omite`);
                return;
              }
              
              const [idStr, fecha, hora, pair, type, rr, pnlStr, status, notes, screenshotUrl] = fields;
              
              // Parse date (format: DD/MM/YYYY)
              const [day, month, year] = fecha.split('/').map(Number);
              // Parse time (format: HH:MM:SS)
              const [hours, minutes, seconds] = hora.split(':').map(Number);
              
              const dateObj = new Date(year, month - 1, day, hours || 0, minutes || 0, seconds || 0);
              
              if (isNaN(dateObj.getTime())) {
                console.warn(`Fecha inválida en línea ${index + 2}, se omite`);
                return;
              }
              
              // Clean up pair (remove quotes if present)
              const cleanPair = pair.replace(/^"|"$/g, '');
              
              // Clean up notes and URL (remove quotes and unescape)
              const cleanNotes = notes ? notes.replace(/^"|"$/g, '').replace(/""/g, '"') : '';
              const cleanUrl = screenshotUrl ? screenshotUrl.replace(/^"|"$/g, '').replace(/""/g, '"') : '';
              
              const id = parseInt(idStr, 10);
              const pnl = parseFloat(pnlStr);
              
              if (isNaN(id) || isNaN(pnl)) {
                console.warn(`ID o P/L inválido en línea ${index + 2}, se omite`);
                return;
              }
              
              // Generate new ID if duplicate
              let finalId = id;
              if (existingIds.has(finalId)) {
                finalId = Date.now() + index;
              }
              existingIds.add(finalId);
              
              importedEntries.push({
                id: finalId,
                date: dateObj.toISOString(),
                pair: cleanPair.toUpperCase(),
                type: type.toUpperCase(),
                rr: rr || '1:1',
                pnl: pnl,
                notes: cleanNotes,
                screenshotUrl: cleanUrl
              });
            } catch (error) {
              console.warn(`Error procesando línea ${index + 2}:`, error);
            }
          });
          
          if (importedEntries.length === 0) {
            alert('No se pudieron importar entradas del archivo CSV');
            return;
          }
          
          // Ask user if they want to merge or replace
          const merge = window.confirm(
            `Se encontraron ${importedEntries.length} entradas.\n\n` +
            `¿Deseas fusionar con las entradas existentes (OK) o reemplazarlas (Cancelar)?`
          );
          
          if (merge) {
            // Merge: add new entries, avoid duplicates by ID
            const existingIdsSet = new Set(entries.map(e => e.id));
            const newEntries = importedEntries.filter(e => !existingIdsSet.has(e.id));
            const duplicates = importedEntries.length - newEntries.length;
            
            setEntries([...entries, ...newEntries]);
            
            if (duplicates > 0) {
              alert(`Se importaron ${newEntries.length} entradas nuevas. ${duplicates} entradas duplicadas se omitieron.`);
            } else {
              alert(`Se importaron ${newEntries.length} entradas exitosamente.`);
            }
          } else {
            // Replace: replace all entries
            setEntries(importedEntries);
            alert(`Se importaron ${importedEntries.length} entradas. Las entradas anteriores fueron reemplazadas.`);
          }
          
          // Update available pairs with imported pairs
          const importedPairs = new Set(importedEntries.map(e => e.pair));
          const currentPairs = new Set(availablePairs);
          const newPairs = Array.from(importedPairs).filter(p => !currentPairs.has(p));
          if (newPairs.length > 0) {
            setAvailablePairs([...availablePairs, ...newPairs]);
          }
          
        } catch (error) {
          console.error('Error importing CSV:', error);
          alert('Error al importar el archivo CSV: ' + error.message);
        }
      };
      
      reader.onerror = () => {
        alert('Error al leer el archivo');
      };
      
      reader.readAsText(file, 'UTF-8');
    };
    
    input.click();
  };

  // Exportar CSV
  const handleExportData = () => {
    if (isDemoMode()) { alert('La exportación de datos no está disponible en la versión Demo.\nSolicita acceso Premium para esta función.'); return; }
    // Filter out thoughts and dayoff - only export trading entries
    const tradingEntries = entries.filter(e => !e.entryType || (e.entryType !== 'thought' && e.entryType !== 'dayoff'));
    if (tradingEntries.length === 0) { alert("No hay datos para exportar"); return; }
    const headers = ["ID,Fecha,Hora,Par,Tipo,R:R,Resultado ($),Estado,Notas,URL Captura"];
    const rows = tradingEntries.map(e => {
      const dateObj = new Date(e.date);
      const status = getTradeOutcome(e, parseFloat(e.pnl));
      const safeNotes = e.notes ? `"${e.notes.replace(/"/g, '""')}"` : '""';
      const safeUrl = e.screenshotUrl ? `"${e.screenshotUrl}"` : '""';
      return `${e.id},${dateObj.toLocaleDateString('es-ES')},${dateObj.toLocaleTimeString('es-ES')},"${e.pair}",${e.type},${e.rr},${e.pnl},${status},${safeNotes},${safeUrl}`;
    });
    const csvContent = [headers, ...rows].join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `Trading_Journal_${new Date().toISOString().slice(0,10)}.csv`;
    document.body.appendChild(link); link.click(); document.body.removeChild(link);
  };

  // Exportar JSON (all journal data)
  const handleExportJSON = async () => {
    if (isDemoMode()) { alert('La exportación de datos no está disponible en la versión Demo.\nSolicita acceso Premium para esta función.'); return; }
    const success = await downloadJournalData();
    if (success) {
      alert('Datos exportados exitosamente en formato JSON');
    } else {
      alert('Error al exportar los datos');
    }
  };

  // Importar JSON
  const handleImportJSON = () => {
    if (isDemoMode()) { alert('La importación de datos no está disponible en la versión Demo.\nSolicita acceso Premium para esta función.'); return; }
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = async (e) => {
      const file = e.target.files[0];
      if (!file) return;

      const merge = window.confirm(
        '¿Deseas fusionar los datos importados con los existentes?\n\n' +
        'Sí: Los datos importados se combinarán con los actuales\n' +
        'No: Los datos importados reemplazarán los actuales'
      );

      const result = await importJournalDataFromFile(file, merge);
      
      if (result.success) {
        // Reload data from Supabase
        const data = await loadJournalData();
        if (data) {
          if (data.entries) setEntries(data.entries);
          if (data.availablePairs) setAvailablePairs(data.availablePairs);
          if (data.motivationalImages) setMotivationalImages(data.motivationalImages);
          if (data.appTitle) setAppTitle(data.appTitle);
          if (data.accountBalance !== undefined) setAccountBalance(data.accountBalance);
          if (data.currentTheme) setCurrentTheme(data.currentTheme);
          if (data.challengeSettings) setChallengeSettings({ ...defaultChallengeSettings, ...data.challengeSettings });
          if (data.challengeState) setChallengeState({ ...defaultChallengeState, ...data.challengeState });
          if (data.initialized) setIsFirstTime(false);
        }
        alert('Datos importados exitosamente');
      } else {
        const errorMsg = result.errors && result.errors.length > 0 
          ? result.errors.join('\n')
          : 'Error desconocido al importar los datos';
        alert(`Error al importar los datos:\n\n${errorMsg}`);
      }
    };
    input.click();
  };

  // Reset Data Handler
  const handleResetData = () => {
    setShowResetConfirm(true);
    setResetStep(1);
  };

  const handleResetCancel = () => {
    setShowResetConfirm(false);
    setResetStep(1);
  };

  const handleResetExportAndContinue = () => {
    if (entries.length > 0) {
      handleExportData();
    }
    setResetStep(3); // Go to final confirmation
  };

  const handleResetSkipExport = () => {
    setResetStep(3); // Go to final confirmation
  };

  const handleResetConfirm = async () => {
    // Clear all Supabase data using utility
    await clearJournalData();
    
    // Reset all state immediately
    setEntries([]);
    setAvailablePairs([]);
    setMotivationalImages([]);
    setAppTitle("ProTrader Journal");
    setAccountBalance(0);
    setCurrentTheme('slate_blue');
    setSelectedDate(null);
    setFormState({ pair: '', type: 'BUY', rr: '', pnl: '', notes: '', screenshotUrl: '' });
    setThoughtFormState({ message: '', tradingViewUrl: '' });
    setIsFirstTime(true);
    
    // Close modals
    setShowResetConfirm(false);
    setShowSettings(false);
    setResetStep(1);
    
    alert('Todos los datos han sido eliminados. El journal se reiniciará.');
  };

  // Render Calendario - Desktop Grid
  const renderCalendarDays = () => {
    const daysInMonth = getDaysInMonth(currentDate.getFullYear(), currentDate.getMonth());
    const firstDay = getFirstDayOfMonth(currentDate.getFullYear(), currentDate.getMonth());
    const days = [];
    for (let i = 0; i < firstDay; i++) days.push(<div key={`empty-${i}`} className={`h-full min-h-[100px] ${theme.bgCard50} opacity-30 border ${theme.border} border-opacity-50`}></div>);
    for (let d = 1; d <= daysInMonth; d++) {
      const dateToCheck = new Date(currentDate.getFullYear(), currentDate.getMonth(), d);
      const dayEntries = entries.filter(e => isSameDay(new Date(e.date), dateToCheck));
      const dayTrades = dayEntries.filter(e => e.entryType !== 'thought' && e.entryType !== 'dayoff');
      const dayThoughts = dayEntries.filter(e => e.entryType === 'thought');
      const isDayOff = dayEntries.some(e => e.entryType === 'dayoff');
      const dayPnL = dayTrades.reduce((acc, curr) => acc + parseFloat(curr.pnl || 0), 0);
      const hasTrades = dayTrades.length > 0;
      const hasThoughts = dayThoughts.length > 0;
      const isProfit = dayPnL > 0;
      const isBreakEven = dayPnL === 0;
      const isLoss = dayPnL < 0;
      const isSelected = selectedDate && isSameDay(dateToCheck, selectedDate);
      let bgClass = `${theme.bgCard} hover:${theme.bgHover}`;
      if (hasTrades) {
        if (isProfit) bgClass = `bg-gradient-to-br from-emerald-900/40 to-${theme.bgCard.replace('bg-', '')}`;
        else if (isBreakEven) bgClass = `bg-gradient-to-br from-yellow-900/40 to-${theme.bgCard.replace('bg-', '')}`;
        else bgClass = `bg-gradient-to-br from-rose-900/40 to-${theme.bgCard.replace('bg-', '')}`;
      } else if (isDayOff && !hasTrades) {
        bgClass = `bg-gradient-to-br from-gray-700/50 to-${theme.bgCard.replace('bg-', '')}`;
      } else if (hasThoughts && !hasTrades) {
        bgClass = `bg-gradient-to-br from-purple-900/30 to-${theme.bgCard.replace('bg-', '')}`;
      }
      days.push(
        <div key={d} onClick={() => handleDayClick(d)} className={`h-full min-h-[100px] p-3 cursor-pointer transition-all relative group flex flex-col justify-between border ${theme.border} ${bgClass} ${isSelected ? `ring-2 ${theme.accentRing} z-10 shadow-xl` : ''}`}>
          <div className="flex justify-between items-start gap-1">
            <span className={`text-lg font-bold ${isSelected ? theme.textMain : `${theme.textMuted} group-hover:${theme.textMain}`}`}>{d}</span>
            <div className="flex items-center gap-1">
              {hasTrades && (<div className={`text-xs font-bold px-1.5 py-0.5 rounded shrink-0 ${isProfit ? 'bg-emerald-500/20 text-emerald-300' : isBreakEven ? 'bg-yellow-500/20 text-yellow-300' : 'bg-rose-500/20 text-rose-300'}`}>{dayTrades.length} Op</div>)}
              {isDayOff && (<div className={`text-xs font-bold px-1.5 py-0.5 rounded shrink-0 bg-gray-500/20 text-gray-300 flex items-center gap-1`} title="Day Off"><CalendarX size={10} /> OFF</div>)}
              {hasThoughts && !isDayOff && (<div className={`text-xs font-bold px-1.5 py-0.5 rounded shrink-0 bg-purple-500/20 text-purple-300 flex items-center gap-1`} title={`${dayThoughts.length} ${dayThoughts.length === 1 ? 'pensamiento' : 'pensamientos'}`}><Brain size={10} /> {dayThoughts.length}</div>)}
            </div>
          </div>
          {hasTrades ? (<div className={`text-lg font-mono font-bold tracking-tight truncate ${theme.textSec}`}>{dayPnL > 0 ? '+' : ''}{dayPnL.toFixed(2)}$</div>) : isDayOff ? (<div className={`text-xs ${theme.textMuted} font-bold uppercase flex items-center gap-1`}><CalendarX size={14} /> Day Off</div>) : hasThoughts ? (<div className={`text-xs ${theme.textMuted} flex items-center gap-1`}><Brain size={14} /> Pensamiento</div>) : (<div className="opacity-0 group-hover:opacity-100 transition-opacity absolute inset-0 flex items-center justify-center bg-black/20"><Plus className={theme.textSec} size={16} /></div>)}
        </div>
      );
    }
    return days;
  };

  // Render Calendario - Mobile Round Cards
  const renderCalendarDaysMobile = () => {
    const daysInMonth = getDaysInMonth(currentDate.getFullYear(), currentDate.getMonth());
    const firstDay = getFirstDayOfMonth(currentDate.getFullYear(), currentDate.getMonth());
    const today = new Date();
    const days = [];
    
    // Add empty cells for days before the first day of the month
    for (let i = 0; i < firstDay; i++) {
      days.push(<div key={`empty-${i}`} className="w-full aspect-square"></div>);
    }
    
    // Add day cards
    for (let d = 1; d <= daysInMonth; d++) {
      const dateToCheck = new Date(currentDate.getFullYear(), currentDate.getMonth(), d);
      const dayEntries = entries.filter(e => isSameDay(new Date(e.date), dateToCheck));
      const dayTrades = dayEntries.filter(e => e.entryType !== 'thought' && e.entryType !== 'dayoff');
      const dayThoughts = dayEntries.filter(e => e.entryType === 'thought');
      const isDayOff = dayEntries.some(e => e.entryType === 'dayoff');
      const dayPnL = dayTrades.reduce((acc, curr) => acc + parseFloat(curr.pnl || 0), 0);
      const hasTrades = dayTrades.length > 0;
      const hasThoughts = dayThoughts.length > 0;
      const isProfit = dayPnL > 0;
      const isBreakEven = dayPnL === 0;
      const isSelected = selectedDate && isSameDay(dateToCheck, selectedDate);
      const isToday = isSameDay(dateToCheck, today);
      
      let cardClass = `${theme.bgCard} border-2 ${theme.border}`;
      if (hasTrades) {
        if (isProfit) cardClass = `bg-gradient-to-br from-emerald-600/80 to-emerald-500/60 border-emerald-400`;
        else if (isBreakEven) cardClass = `bg-gradient-to-br from-yellow-600/80 to-yellow-500/60 border-yellow-400`;
        else cardClass = `bg-gradient-to-br from-rose-600/80 to-rose-500/60 border-rose-400`;
      } else if (isDayOff && !hasTrades) {
        cardClass = `bg-gradient-to-br from-gray-700/70 to-gray-600/50 border-gray-500`;
      } else if (hasThoughts && !hasTrades) {
        cardClass = `bg-gradient-to-br from-purple-600/70 to-purple-500/50 border-purple-400`;
      }
      if (isSelected) cardClass += ` ring-4 ${theme.accentRing} shadow-2xl scale-105`;
      if (isToday && !isSelected && !hasTrades && !hasThoughts) cardClass += ` ring-2 ring-blue-500/50`;
      
      days.push(
        <div 
          key={d} 
          onClick={() => { handleDayClick(d); setShowSidebar(true); }} 
          className={`w-full aspect-square rounded-full ${cardClass} cursor-pointer transition-all relative flex flex-col items-center justify-center p-1.5 sm:p-2 ${isSelected ? 'z-10' : ''} active:scale-95 shadow-lg`}
        >
          <span className={`text-sm sm:text-base font-bold ${hasTrades || hasThoughts || isDayOff || isSelected ? 'text-white' : theme.textMain}`}>{d}</span>
          {isDayOff && !hasTrades && (
            <CalendarX size={12} className="absolute -top-1 -right-1 text-gray-300 bg-gray-700/50 rounded-full p-0.5" />
          )}
          {hasThoughts && !hasTrades && !isDayOff && (
            <Brain size={12} className="absolute -top-1 -right-1 text-purple-300 bg-purple-700/50 rounded-full p-0.5" />
          )}
          {!hasTrades && !hasThoughts && !isDayOff && isToday && (
            <div className="absolute -top-1 -right-1 w-2.5 h-2.5 sm:w-3 sm:h-3 bg-blue-500 rounded-full border-2 border-white shadow"></div>
          )}
        </div>
      );
    }
    return days;
  };

  // Loading state check - show loading while checking authentication
  if (isCheckingAuth) {
    return (
      <LoadingScreen 
        progress={50} 
        message="Verificando autenticación..."
        theme={THEMES[currentTheme]} 
      />
    );
  }

  // CRITICAL: Check for password recovery mode FIRST
  // Check both sessionStorage (the source of truth) and URL hash (fallback detection)
  const hashParams = new URLSearchParams(window.location.hash.substring(1));
  const urlRecoveryType = hashParams.get('type');
  const hasAccessToken = hashParams.has('access_token');
  const urlRecoveryMode = urlRecoveryType === 'recovery' || hasAccessToken;
  const storageRecoveryMode = sessionStorage.getItem('password_recovery_mode') === 'true';
  const isRecoveryMode = storageRecoveryMode || urlRecoveryMode;
  
  // If URL indicates recovery but sessionStorage doesn't, mark it now
  if (urlRecoveryMode && !storageRecoveryMode) {
    console.log('🔐 URL recovery mode detected - marking in sessionStorage');
    sessionStorage.setItem('password_recovery_mode', 'true');
  }
  
  // Authentication check - show Auth component if:
  // 1. Supabase is configured AND user is not logged in, OR
  // 2. Recovery mode is active (even if user exists from recovery session)
  // BUT: In Demo Mode, skip authentication entirely — no login required
  if (isSupabaseConfigured() && !isDemoMode() && (!user || isRecoveryMode)) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${THEMES[currentTheme].colors.bgMain} p-4`}>
        <Auth onAuthChange={handleAuthChange} theme={THEMES[currentTheme]} />
      </div>
    );
  }

  // Loading state check - show loading screen while data is being loaded
  if (isLoadingData) {
    return (
      <LoadingScreen 
        progress={loadingProgress} 
        message={loadingMessage}
        theme={THEMES[currentTheme]} 
      />
    );
  }

  return (
    <>
    <div className={clsx("h-screen w-full", theme.bgMain, theme.textMain, "font-sans", theme.selection, "flex flex-col overflow-hidden transition-colors duration-500")}>
      {/* Welcome Modal - Only show if not loading data */}
      {isFirstTime && !isLoadingData && (
        <WelcomeModal 
          onComplete={handleWelcomeComplete}
          defaultTheme={currentTheme}
        />
      )}
      
      {/* Header */}
      <header className={clsx("h-auto min-h-14 lg:min-h-20", theme.bgSec, "border-b", theme.borderSec, "px-3 lg:px-6 py-2 lg:py-0 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-2 lg:gap-0 shrink-0 z-20 relative shadow-md")}>
        <div className="flex items-center gap-2 lg:gap-4 w-full lg:w-auto">
          <div className="flex-1 lg:flex-none min-w-0 flex items-center gap-2">
            <h1 className={clsx("text-sm sm:text-base lg:text-xl font-bold truncate", theme.textMain, theme.accentText)}>
              {appTitle}
            </h1>
            {isSaving && (
              <div className="flex items-center gap-2 text-xs" title="Saving...">
                <div className={`animate-spin rounded-full h-3 w-3 border-b-2 ${theme.accentBorder}`}></div>
                <span className={theme.textSec}>Saving...</span>
              </div>
            )}
          </div>
          {/* Mobile/Tablet: Balance, VisionBoard, Metrics, Settings */}
          <div className="flex items-center gap-2 lg:hidden">
            {/* Total Balance */}
            <div className="flex flex-col items-end">
              <span className={`text-[10px] uppercase tracking-widest ${theme.textMuted} font-bold`}>Balance Total</span>
              <span className={`text-lg font-mono font-bold ${metrics.currentBalance >= accountBalance ? 'text-emerald-400' : 'text-rose-400'}`}>{metrics.currentBalance.toLocaleString()}</span>
            </div>
            {/* VisionBoard icon - Hide when sidebar is always visible (sm and above) */}
            <button
              onClick={() => setShowSidebar(!showSidebar)}
              className={`sm:hidden p-2.5 ${theme.bgCard} rounded-lg border ${theme.border} ${theme.textMain} hover:${theme.bgSec} active:scale-95 transition-all`}
              title="Vision Board"
              aria-label="Vision Board"
            >
              <ImageIcon size={20} />
            </button>
            {/* Metrics icon */}
            <button
              onClick={() => setShowMetrics(!showMetrics)}
              className={`p-2.5 ${theme.bgCard} rounded-lg border ${theme.border} ${theme.textMain} hover:${theme.bgSec} active:scale-95 transition-all`}
              title="Mostrar Métricas"
              aria-label="Mostrar Métricas"
            >
              <BarChart3 size={20} />
            </button>
            {/* Settings icon */}
            <button
              onClick={() => {
                setSettingsBalance(accountBalance);
                setSettingsTheme(currentTheme);
                setSettingsTitle(appTitle);
                setSettingsChallenge({ ...challengeSettings });
                setShowSettings(true);
                if (showSettings === false) {
                  const currentThemeType = THEMES[currentTheme]?.type || 'dark';
                  setThemeTypeFilter(currentThemeType);
                }
              }}
              className={`p-2.5 ${theme.bgCard} rounded-lg border ${theme.border} ${theme.textMain} hover:${theme.bgSec} active:scale-95 transition-all`}
              title="Configuración"
              aria-label="Configuración"
            >
              <Settings size={20} />
            </button>
          </div>
        </div>
        {/* Metrics - Hidden on mobile/tablet/laptop, shown on xl screens */}
        <div className={`hidden xl:flex items-center ${theme.bgCard50} rounded-xl border ${theme.border} px-2 shadow-inner justify-end overflow-x-auto xl:overflow-visible`}>
            <div className={`px-2 lg:px-4 py-2 flex flex-col items-center border-r ${theme.border} shrink-0`}><div className={`text-[10px] uppercase tracking-widest ${theme.textMuted} font-bold flex items-center gap-1 mb-0.5`}><Activity size={12} /> Win Rate</div><span className={`text-sm lg:text-lg font-mono font-bold ${metrics.global.winRate >= 50 ? 'text-emerald-400' : 'text-orange-400'}`}>{metrics.global.winRate.toFixed(1)}%</span></div>
            <div className={`px-2 lg:px-4 py-2 flex flex-col items-center border-r ${theme.border} shrink-0`}><div className={`text-[10px] uppercase tracking-widest ${theme.textMuted} font-bold flex items-center gap-1 mb-0.5`}><BarChart3 size={12} /> Total Trades</div><span className={`text-sm lg:text-lg font-mono font-bold ${theme.textMain}`}>{metrics.global.count}</span></div>
            <div className={`px-2 lg:px-4 py-2 flex flex-col items-center border-r ${theme.border} shrink-0`}><div className={`text-[10px] uppercase tracking-widest ${theme.textMuted} font-bold flex items-center gap-1 mb-0.5`}><TrendingUp size={12} /> Wins</div><span className={`text-sm lg:text-lg font-mono font-bold text-emerald-400`}>{showMetricsAsPercentage && metrics.global.count > 0 ? `${((metrics.global.wins / metrics.global.count) * 100).toFixed(1)}%` : metrics.global.wins}</span></div>
            <div className={`px-2 lg:px-4 py-2 flex flex-col items-center border-r ${theme.border} shrink-0`}><div className={`text-[10px] uppercase tracking-widest ${theme.textMuted} font-bold flex items-center gap-1 mb-0.5`}><TrendingDown size={12} /> Losses</div><span className={`text-sm lg:text-lg font-mono font-bold text-rose-400`}>{showMetricsAsPercentage && metrics.global.count > 0 ? `${((metrics.global.losses / metrics.global.count) * 100).toFixed(1)}%` : metrics.global.losses}</span></div>
            <div className={`px-2 lg:px-4 py-2 flex flex-col items-center border-r ${theme.border} shrink-0`}><div className={`text-[10px] uppercase tracking-widest ${theme.textMuted} font-bold flex items-center gap-1 mb-0.5`}><Target size={12} /> Break Even</div><span className={`text-sm lg:text-lg font-mono font-bold text-yellow-400`}>{showMetricsAsPercentage && metrics.global.count > 0 ? `${((metrics.global.breakEven / metrics.global.count) * 100).toFixed(1)}%` : metrics.global.breakEven}</span></div>
            <div className={`px-2 flex items-center shrink-0`}>
              <button
                onClick={() => setShowMetricsAsPercentage(!showMetricsAsPercentage)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  showMetricsAsPercentage ? theme.accentBg : `${theme.bgCard} ${theme.border} border`
                }`}
                title={showMetricsAsPercentage ? "Mostrar valores absolutos" : "Mostrar porcentajes"}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    showMetricsAsPercentage ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
            <HeaderMetric label="Semana" data={metrics.weekly} theme={theme} showAsPercentage={showMetricsAsPercentage} accountBalance={accountBalance} /><div className={`w-px h-8 ${theme.border} shrink-0`}></div><HeaderMetric label="Mes" data={metrics.monthly} theme={theme} showAsPercentage={showMetricsAsPercentage} accountBalance={accountBalance} /><div className={`w-px h-8 ${theme.border} shrink-0`}></div><HeaderMetric label="Año" data={metrics.annual} theme={theme} showAsPercentage={showMetricsAsPercentage} accountBalance={accountBalance} />
        </div>
        <div className="flex items-center gap-2 lg:gap-6 w-full lg:w-auto justify-end lg:justify-end">
          {/* Laptop/Desktop: Balance, Metrics button (laptop only), and Settings */}
          <div className="hidden lg:flex items-center gap-4">
            <div className="flex flex-col items-end">
              <span className={`text-[10px] uppercase tracking-widest ${theme.textMuted} font-bold`}>Balance Total</span>
              <span className={`text-lg lg:text-xl font-mono font-bold ${metrics.currentBalance >= accountBalance ? 'text-emerald-400' : 'text-rose-400'}`}>{metrics.currentBalance.toLocaleString()}</span>
            </div>
            {/* Metrics button - Show on laptop, hide on xl (where metrics bar is shown) */}
            <button
              onClick={() => setShowMetrics(!showMetrics)}
              className={`xl:hidden p-2.5 ${theme.bgCard} rounded-lg border ${theme.border} ${theme.textMain} hover:${theme.bgSec} active:scale-95 transition-all`}
              title="Mostrar Métricas"
              aria-label="Mostrar Métricas"
            >
              <BarChart3 size={18} />
            </button>
            <Button variant="ghost" size="icon" onClick={() => {
              setSettingsBalance(accountBalance);
              setSettingsTheme(currentTheme);
              setSettingsTitle(appTitle);
              setSettingsChallenge({ ...challengeSettings });
              setShowSettings(!showSettings);
              if (showSettings === false) {
                const currentThemeType = THEMES[currentTheme]?.type || 'dark';
                setThemeTypeFilter(currentThemeType);
              }
            }} title="Configuración" theme={theme}>
              <Settings size={18} />
            </Button>
            {isSupabaseConfigured() && user && (
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={handleSignOut} 
                title="Cerrar Sesión" 
                theme={theme}
                className="text-red-400 hover:text-red-300"
              >
                <LogOut size={18} />
              </Button>
            )}
          </div>
        </div>
      </header>

      {/* Challenge mode progress — only when enabled */}
      {challengeSettings.enabled && (
        <div className={clsx('shrink-0 px-3 lg:px-6 py-2 border-b', theme.borderSec, theme.bgCard50)}>
          <ChallengeProgress
            profitPercent={challengeMetrics.profitPercent}
            phase1Target={challengeSettings.phase1TargetPercent}
            phase2Target={challengeSettings.phase2TargetPercent}
            dailyLossPercent={challengeMetrics.dailyLossPercent}
            totalLossPercent={challengeMetrics.totalLossPercent}
            dailyLossLimit={challengeSettings.dailyLossLimitPercent}
            totalLossLimit={challengeSettings.totalLossLimitPercent}
            phase1Passed={!!challengeState.phase1PassedAt}
            phase2Passed={!!challengeState.phase2PassedAt}
            dailyLimitExceeded={challengeSettings.dailyLossLimitPercent > 0 && challengeMetrics.dailyLossPercent >= challengeSettings.dailyLossLimitPercent}
            totalLimitExceeded={challengeSettings.totalLossLimitPercent > 0 && challengeMetrics.totalLossPercent >= challengeSettings.totalLossLimitPercent}
            theme={theme}
          />
        </div>
      )}

      {/* Settings Modal */}
      {showSettings && (
        <div className={`fixed lg:absolute top-0 lg:top-20 right-0 lg:right-6 w-full lg:w-96 h-full lg:h-auto ${theme.bgSec} border ${theme.border} rounded-none lg:rounded-xl shadow-2xl z-30 animate-in slide-in-from-top-5 p-4 lg:p-6 overflow-y-auto lg:max-h-[80vh]`}>
          <div className="flex justify-between items-center mb-4 lg:mb-6">
            <h3 className={clsx("text-base lg:text-lg font-bold", theme.textMain, "flex items-center gap-2")}>
              <Settings size={18} /> Configuración
            </h3>
            <button 
              onClick={() => {
                // Check for unsaved changes
                const challengeChanged = JSON.stringify(settingsChallenge) !== JSON.stringify(challengeSettings);
                const hasChanges =
                  settingsBalance !== accountBalance ||
                  settingsTheme !== currentTheme ||
                  (settingsTitle || '').trim() !== (appTitle || '').trim() ||
                  challengeChanged;
                if (hasChanges) {
                  setShowSettingsCloseConfirm(true);
                } else {
                  setShowSettings(false);
                }
              }} 
              className={`p-1 ${theme.textMuted} hover:${theme.textMain} active:scale-95 transition-all`}
              aria-label="Cerrar"
            >
              <X size={18} />
            </button>
          </div>
          <div className="space-y-1">
            {/* Section: General */}
            <div className={clsx('rounded-lg border', theme.border, theme.bgCard50)}>
              <button type="button" onClick={() => toggleSettingsSection('general')} className={clsx('w-full flex items-center justify-between gap-2 px-4 py-3 text-left', theme.textMain, theme.bgHover, 'rounded-t-lg')}>
                <span className={clsx('text-xs uppercase tracking-wider font-semibold flex items-center gap-2', theme.textSec)}><Settings size={14} /> General</span>
                {settingsSectionsExpanded.general ? <ChevronUp size={16} className={theme.textMuted} /> : <ChevronDown size={16} className={theme.textMuted} />}
              </button>
              {settingsSectionsExpanded.general && (
                <div className={clsx('px-4 pb-4 pt-1 border-t', theme.borderSec)}>
                  <Input label="Título del Journal" value={settingsTitle} onChange={(e) => setSettingsTitle(e.target.value)} placeholder="Ej: WJT 2026" theme={theme} />
                  <p className={clsx('text-xs mt-2', theme.textMuted)}>Se mostrará en la barra superior.</p>
                  <Input label="Balance Inicial ($)" type="number" value={settingsBalance === '' ? '' : settingsBalance} onChange={(e) => { const val = e.target.value; if (val === '' || val === '-') setSettingsBalance(''); else { const numVal = parseFloat(val); if (!isNaN(numVal)) setSettingsBalance(numVal); else setSettingsBalance(val); } }} onBlur={(e) => { const val = parseFloat(e.target.value); if (isNaN(val) || val === '') setSettingsBalance(0); else setSettingsBalance(val); }} theme={theme} />
                </div>
              )}
            </div>
            {/* Section: Apariencia e Interfaz */}
            <div className={clsx('rounded-lg border', theme.border, theme.bgCard50)}>
              <button type="button" onClick={() => toggleSettingsSection('theme')} className={clsx('w-full flex items-center justify-between gap-2 px-4 py-3 text-left', theme.textMain, theme.bgHover, 'rounded-t-lg')}>
                <span className={clsx('text-xs uppercase tracking-wider font-semibold flex items-center gap-2', theme.textSec)}><Palette size={14} /> Apariencia e Interfaz</span>
                {settingsSectionsExpanded.theme ? <ChevronUp size={16} className={theme.textMuted} /> : <ChevronDown size={16} className={theme.textMuted} />}
              </button>
              {settingsSectionsExpanded.theme && (
                <div className={clsx('px-4 pb-4 pt-1 border-t', theme.borderSec)}>
              {/* Theme Type Toggle */}
              <div className={`flex items-center gap-2 mb-4 p-1 ${theme.bgCard} rounded-lg border ${theme.border}`}>
                <button
                  onClick={() => {
                    setThemeTypeFilter('dark');
                    // If settings theme is not dark, switch to first dark theme
                    if (THEMES[settingsTheme]?.type !== 'dark') {
                      const firstDarkTheme = Object.values(THEMES).find(t => t.type === 'dark');
                      if (firstDarkTheme) setSettingsTheme(firstDarkTheme.id);
                    }
                  }}
                  className={`flex-1 px-3 py-2 rounded-md text-xs font-semibold transition-all ${
                    themeTypeFilter === 'dark'
                      ? `${theme.accentBg} text-white shadow`
                      : `${theme.textSec} hover:${theme.textMain}`
                  }`}
                >
                  Dark
                </button>
                <button
                  onClick={() => {
                    setThemeTypeFilter('light');
                    // If settings theme is not light, switch to first light theme
                    if (THEMES[settingsTheme]?.type !== 'light') {
                      const firstLightTheme = Object.values(THEMES).find(t => t.type === 'light');
                      if (firstLightTheme) setSettingsTheme(firstLightTheme.id);
                    }
                  }}
                  className={`flex-1 px-3 py-2 rounded-md text-xs font-semibold transition-all ${
                    themeTypeFilter === 'light'
                      ? `${theme.accentBg} text-white shadow`
                      : `${theme.textSec} hover:${theme.textMain}`
                  }`}
                >
                  Clear
                </button>
              </div>
              {/* Filtered Themes */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {Object.values(THEMES)
                  .filter((t) => t.type === themeTypeFilter)
                  .map((t) => (
                    <button
                      key={t.id}
                      onClick={() => setSettingsTheme(t.id)}
                      className={`flex items-center gap-3 p-3 rounded-lg border transition-all ${
                        settingsTheme === t.id
                          ? `${t.colors.accentBorder} ${theme.bgCard} ring-2 ${t.colors.accentRing}`
                          : `${theme.border} hover:${theme.bgCard}`
                      }`}
                    >
                      <div className={`w-6 h-6 rounded-full ${t.colors.bgMain} border ${t.colors.border} flex items-center justify-center`}>
                        <div className={`w-3 h-3 rounded-full ${t.colors.accentBg}`}></div>
                      </div>
                      <div className="text-left">
                        <div className={`text-sm font-bold ${settingsTheme === t.id ? t.colors.accentText : theme.textSec}`}>
                          {t.name}
                        </div>
                      </div>
                    </button>
                  ))}
              </div>
                </div>
              )}
            </div>
            {/* Section: Challenge mode */}
            <div className={clsx('rounded-lg border', theme.border, theme.bgCard50)}>
              <button type="button" onClick={() => toggleSettingsSection('challenge')} className={clsx('w-full flex items-center justify-between gap-2 px-4 py-3 text-left', theme.textMain, theme.bgHover, 'rounded-t-lg')}>
                <span className={clsx('text-xs uppercase tracking-wider font-semibold flex items-center gap-2', theme.textSec)}><Trophy size={14} /> Challenge mode</span>
                {settingsSectionsExpanded.challenge ? <ChevronUp size={16} className={theme.textMuted} /> : <ChevronDown size={16} className={theme.textMuted} />}
              </button>
              {settingsSectionsExpanded.challenge && (
                <div className={clsx('px-4 pb-4 pt-1 border-t', theme.borderSec)}>
              <p className={clsx('text-sm mb-3', theme.textSec)}>Simular reglas de prop firm (objetivos y límites de pérdida)</p>
              <div className="flex items-center justify-between gap-3 mb-3">
                <button
                  type="button"
                  role="switch"
                  aria-checked={settingsChallenge.enabled}
                  onClick={() => setSettingsChallenge((c) => ({ ...c, enabled: !c.enabled }))}
                  className={clsx(
                    'relative inline-flex h-6 w-11 shrink-0 rounded-full border transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-transparent',
                    settingsChallenge.enabled ? `${theme.accentBg} ${theme.border}` : `${theme.bgCard} ${theme.border}`,
                    theme.accentRing
                  )}
                >
                  <span className={clsx('pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow ring-0 transition-transform', settingsChallenge.enabled ? 'translate-x-5' : 'translate-x-0.5')} style={{ marginTop: 2 }} />
                </button>
              </div>
              {settingsChallenge.enabled && (
                <div className={`space-y-4 p-4 rounded-lg border ${theme.border} ${theme.bgCard}`}>
                  <Input label="Phase 1 target (%)" type="number" value={settingsChallenge.phase1TargetPercent} onChange={(e) => setSettingsChallenge((c) => ({ ...c, phase1TargetPercent: parseFloat(e.target.value) || 0 }))} theme={theme} />
                  <Input label="Phase 2 target (%)" type="number" value={settingsChallenge.phase2TargetPercent} onChange={(e) => setSettingsChallenge((c) => ({ ...c, phase2TargetPercent: parseFloat(e.target.value) || 0 }))} theme={theme} />
                  <Input label="Daily loss limit (%)" type="number" value={settingsChallenge.dailyLossLimitPercent} onChange={(e) => setSettingsChallenge((c) => ({ ...c, dailyLossLimitPercent: parseFloat(e.target.value) || 0 }))} theme={theme} />
                  <Input label="Total loss limit (%)" type="number" value={settingsChallenge.totalLossLimitPercent} onChange={(e) => setSettingsChallenge((c) => ({ ...c, totalLossLimitPercent: parseFloat(e.target.value) || 0 }))} theme={theme} />
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="challenge-use-current-balance"
                      checked={settingsChallenge.startingBalance == null}
                      onChange={(e) => setSettingsChallenge((c) => ({ ...c, startingBalance: e.target.checked ? null : (accountBalance || 0) }))}
                      className={clsx('rounded border', theme.border, theme.accentRing, 'focus:ring-2')}
                    />
                    <label htmlFor="challenge-use-current-balance" className={`text-sm ${theme.textMain}`}>Use current balance when starting</label>
                  </div>
                  {settingsChallenge.startingBalance != null && (
                    <Input label="Starting balance ($)" type="number" value={settingsChallenge.startingBalance} onChange={(e) => setSettingsChallenge((c) => ({ ...c, startingBalance: parseFloat(e.target.value) || null }))} theme={theme} />
                  )}
                </div>
              )}
                </div>
              )}
            </div>
            {/* Section: Gestión de Pares */}
            <div className={clsx('rounded-lg border', theme.border, theme.bgCard50)}>
              <button type="button" onClick={() => toggleSettingsSection('pairs')} className={clsx('w-full flex items-center justify-between gap-2 px-4 py-3 text-left', theme.textMain, theme.bgHover, 'rounded-t-lg')}>
                <span className={clsx('text-xs uppercase tracking-wider font-semibold flex items-center gap-2', theme.textSec)}><List size={14} /> Gestión de Pares</span>
                {settingsSectionsExpanded.pairs ? <ChevronUp size={16} className={theme.textMuted} /> : <ChevronDown size={16} className={theme.textMuted} />}
              </button>
              {settingsSectionsExpanded.pairs && (
                <div className={clsx('px-4 pb-4 pt-1 border-t', theme.borderSec)}>
              <div className="flex gap-2 mb-3">
                <Input 
                  value={newPairInput} 
                  onChange={(e) => setNewPairInput(e.target.value)} 
                  placeholder="Nuevo Par (ej: AUDCAD)" 
                  theme={theme}
                  onFocus={() => setShowPairSelectionModal(true)}
                />
                <Button onClick={handleAddPair} size="icon" theme={theme}><Plus size={18} /></Button>
                <Button 
                  onClick={() => setShowPairSelectionModal(true)} 
                  size="icon" 
                  theme={theme}
                  variant="outline"
                  title="Seleccionar pares comunes"
                >
                  <List size={18} />
                </Button>
              </div>
              <div className={clsx('flex flex-wrap gap-2', theme.textMain)}>{availablePairs.map(pair => (<div key={pair} className={clsx('text-xs px-2 py-1 rounded border flex items-center gap-1', theme.border, theme.bgCard, theme.textMain)}>{pair}<button onClick={() => handleRemovePair(pair)} className="hover:text-rose-500 ml-1 opacity-50 hover:opacity-100"><X size={12}/></button></div>))}</div>
                </div>
              )}
            </div>
            {/* Section: Importar / Exportar — hidden in Demo Mode */}
            {!isDemoMode() && (
            <div className={clsx('rounded-lg border', theme.border, theme.bgCard50)}>
              <button type="button" onClick={() => toggleSettingsSection('importExport')} className={clsx('w-full flex items-center justify-between gap-2 px-4 py-3 text-left', theme.textMain, theme.bgHover, 'rounded-t-lg')}>
                <span className={clsx('text-xs uppercase tracking-wider font-semibold flex items-center gap-2', theme.textSec)}><Download size={14} /> Importar / Exportar</span>
                {settingsSectionsExpanded.importExport ? <ChevronUp size={16} className={theme.textMuted} /> : <ChevronDown size={16} className={theme.textMuted} />}
              </button>
              {settingsSectionsExpanded.importExport && (
                <div className={clsx('px-4 pb-4 pt-1 border-t', theme.borderSec)}>
              <div className="grid grid-cols-2 gap-2">
                <Button variant="outline" onClick={handleImportData} theme={theme} className="flex items-center justify-center gap-2">
                  <Upload size={16} /> Importar CSV
                </Button>
                <Button variant="outline" onClick={handleExportData} theme={theme} className="flex items-center justify-center gap-2">
                  <Download size={16} /> Exportar CSV
                </Button>
                <Button variant="outline" onClick={handleImportJSON} theme={theme} className="flex items-center justify-center gap-2">
                  <UploadCloud size={16} /> Importar JSON
                </Button>
                <Button variant="outline" onClick={handleExportJSON} theme={theme} className="flex items-center justify-center gap-2">
                  <Download size={16} /> Exportar JSON
                </Button>
              </div>
                </div>
              )}
            </div>
            )}

            {isSupabaseConfigured() && user && (
            <div className={clsx('rounded-lg border', theme.border, theme.bgCard50)}>
              <button type="button" onClick={() => toggleSettingsSection('account')} className={clsx('w-full flex items-center justify-between gap-2 px-4 py-3 text-left', theme.textMain, theme.bgHover, 'rounded-t-lg')}>
                <span className={clsx('text-xs uppercase tracking-wider font-semibold flex items-center gap-2', theme.textSec)}><Settings size={14} /> Cuenta</span>
                {settingsSectionsExpanded.account ? <ChevronUp size={16} className={theme.textMuted} /> : <ChevronDown size={16} className={theme.textMuted} />}
              </button>
              {settingsSectionsExpanded.account && (
                <div className={clsx('px-4 pb-4 pt-1 border-t', theme.borderSec)}>
                <div className="mb-3">
                  <p className={`text-sm ${theme.textMain} mb-2`}>
                    Conectado como: <span className={`font-semibold ${theme.accentText}`}>{user.email}</span>
                  </p>
                </div>
                <div className="space-y-2">
                  <Button 
                    variant="outline" 
                    onClick={() => setShowProfileSettings(true)} 
                    theme={theme} 
                    className="w-full flex items-center justify-center gap-2"
                  >
                    <User size={18} /> Profile Settings
                  </Button>
                  <Button 
                    variant="outline" 
                    onClick={handleSignOut} 
                    theme={theme} 
                    className="w-full flex items-center justify-center gap-2"
                  >
                    <LogOut size={18} /> Cerrar Sesión
                  </Button>
                </div>
                </div>
              )}
              </div>
            )}
            {/* Section: Zona de Peligro — hidden in Demo Mode */}
            {!isDemoMode() && (
            <div className={clsx('rounded-lg border border-rose-500/50', theme.bgCard50)}>
              <button type="button" onClick={() => toggleSettingsSection('danger')} className={clsx('w-full flex items-center justify-between gap-2 px-4 py-3 text-left', theme.textMain, theme.bgHover, 'rounded-t-lg')}>
                <span className="text-xs uppercase tracking-wider font-semibold flex items-center gap-2 text-rose-400"><AlertTriangle size={14} /> Zona de Peligro</span>
                {settingsSectionsExpanded.danger ? <ChevronUp size={16} className={theme.textMuted} /> : <ChevronDown size={16} className={theme.textMuted} />}
              </button>
              {settingsSectionsExpanded.danger && (
                <div className={clsx('px-4 pb-4 pt-1 border-t', theme.borderSec)}>
              <Button variant="danger" onClick={handleResetData} theme={theme} className="w-full flex items-center justify-center gap-2">
                <Trash2 size={18} /> Resetear Todos los Datos
              </Button>
              <p className={clsx('text-xs mt-2 text-center', theme.textMuted)}>Eliminará todas las operaciones, pares e imágenes</p>
                </div>
              )}
            </div>
            )}

            <Button 
              variant="primary" 
              onClick={async () => {
                // Save changes
                const newBalance = typeof settingsBalance === 'number' ? settingsBalance : parseFloat(settingsBalance) || 0;
                const newTitle = (settingsTitle || '').trim() || 'ProTrader Journal';
                setAccountBalance(newBalance);
                setCurrentTheme(settingsTheme);
                setAppTitle(newTitle);
                setChallengeSettings(settingsChallenge);
                setShowSettings(false);
                await saveAllJournalData({ accountBalance: newBalance, currentTheme: settingsTheme, appTitle: newTitle, challengeSettings: settingsChallenge });
              }} 
              theme={theme} 
              className="w-full mt-4"
            >
              Guardar Cambios
            </Button>
          </div>
        </div>
      )}

      {/* Pair Selection Modal */}
      {showPairSelectionModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm animate-in fade-in duration-300">
          <div className={`w-full max-w-lg p-4 sm:p-6 rounded-xl sm:rounded-2xl shadow-2xl border ${theme.bgCard} ${theme.border} transform transition-all scale-100 mx-2 sm:mx-4 max-h-[95vh] overflow-y-auto`}>
            <div className="flex justify-between items-center mb-6">
              <h3 className={clsx("text-xl font-bold", theme.textMain, "flex items-center gap-2")}>
                <List size={20} /> Seleccionar Pares Comunes
              </h3>
              <button onClick={() => setShowPairSelectionModal(false)} className={theme.textMuted}>
                <X size={20} />
              </button>
            </div>
            <div className={`${theme.bgSec} border ${theme.border} rounded-lg p-4 max-h-96 overflow-y-auto`}>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {['XAUUSD', 'US30', 'EURUSD', 'GBPUSD', 'USDJPY', 'AUDUSD', 'USDCAD', 'GBPJPY', 'EURJPY', 'SPX500', 'NAS100', 'BTCUSD', 'ETHUSD'].map(pair => (
                  <button
                    key={pair}
                    onClick={() => handleTogglePairFromModal(pair)}
                    className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                      availablePairs.includes(pair)
                        ? `${theme.accentBg} text-white`
                        : `${theme.bgCard} ${theme.textSec} hover:${theme.bgHover} border ${theme.border}`
                    }`}
                  >
                    {pair}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <Button 
                variant="ghost" 
                onClick={() => setShowPairSelectionModal(false)} 
                theme={theme} 
                className="flex-1"
              >
                Cerrar
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Vision Board Configuration Modal */}
      {showVisionBoardConfig && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm animate-in fade-in duration-300">
          <div className={`w-full max-w-md p-4 sm:p-6 rounded-xl sm:rounded-2xl shadow-2xl border ${theme.bgCard} ${theme.border} transform transition-all scale-100 mx-2 sm:mx-4 max-h-[95vh] overflow-y-auto`}>
            <div className="flex justify-between items-center mb-6">
              <h3 className={clsx("text-xl font-bold", theme.textMain, "flex items-center gap-2")}>
                <Settings size={20} /> Configuración del Vision Board
              </h3>
              <button onClick={() => setShowVisionBoardConfig(false)} className={theme.textMuted}>
                <X size={20} />
              </button>
            </div>
            <div className="space-y-6">
              <div>
                <label className={`text-xs uppercase tracking-wider ${theme.textSec} font-semibold mb-3 block flex items-center gap-2`}>
                  <Clock size={14} /> Duración de cada Imagen
                </label>
                <div className={`flex items-center gap-2 p-1 ${theme.bgCard} rounded-lg border ${theme.border} mb-3`}>
                  <button
                    onClick={() => {
                      setDurationMode('preset');
                      setSlideshowDuration(3000);
                    }}
                    className={`flex-1 px-3 py-2 rounded-md text-xs font-semibold transition-all ${
                      durationMode === 'preset' && slideshowDuration === 3000
                        ? `${theme.accentBg} text-white shadow`
                        : `${theme.textSec} hover:${theme.textMain}`
                    }`}
                  >
                    3 seg
                  </button>
                  <button
                    onClick={() => {
                      setDurationMode('preset');
                      setSlideshowDuration(5000);
                    }}
                    className={`flex-1 px-3 py-2 rounded-md text-xs font-semibold transition-all ${
                      durationMode === 'preset' && slideshowDuration === 5000
                        ? `${theme.accentBg} text-white shadow`
                        : `${theme.textSec} hover:${theme.textMain}`
                    }`}
                  >
                    5 seg
                  </button>
                  <button
                    onClick={() => {
                      setDurationMode('preset');
                      setSlideshowDuration(10000);
                    }}
                    className={`flex-1 px-3 py-2 rounded-md text-xs font-semibold transition-all ${
                      durationMode === 'preset' && slideshowDuration === 10000
                        ? `${theme.accentBg} text-white shadow`
                        : `${theme.textSec} hover:${theme.textMain}`
                    }`}
                  >
                    10 seg
                  </button>
                  <button
                    onClick={() => {
                      setDurationMode('custom');
                      setCustomDuration((slideshowDuration / 1000).toString());
                    }}
                    className={`flex-1 px-3 py-2 rounded-md text-xs font-semibold transition-all ${
                      durationMode === 'custom'
                        ? `${theme.accentBg} text-white shadow`
                        : `${theme.textSec} hover:${theme.textMain}`
                    }`}
                  >
                    Personalizado
                  </button>
                </div>
                {durationMode === 'custom' && (
                  <div className="mt-3">
                    <Input
                      type="number"
                      value={customDuration}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (val === '' || val === '-') {
                          setCustomDuration('');
                        } else {
                          const seconds = parseFloat(val);
                          if (!isNaN(seconds) && seconds >= 1 && seconds <= 20) {
                            setCustomDuration(val);
                            setSlideshowDuration(seconds * 1000);
                          } else if (!isNaN(seconds) && seconds > 20) {
                            setCustomDuration('20');
                            setSlideshowDuration(20000);
                          } else if (!isNaN(seconds) && seconds < 1) {
                            setCustomDuration('1');
                            setSlideshowDuration(1000);
                          }
                        }
                      }}
                      onBlur={(e) => {
                        const seconds = parseFloat(e.target.value) || 1;
                        const clampedSeconds = Math.max(1, Math.min(20, seconds));
                        setCustomDuration(clampedSeconds.toString());
                        setSlideshowDuration(clampedSeconds * 1000);
                      }}
                      min="1"
                      max="20"
                      placeholder="1-20 segundos"
                      theme={theme}
                    />
                    <p className={`text-xs ${theme.textMuted} mt-2`}>
                      Tiempo personalizado (máximo 20 segundos)
                    </p>
                  </div>
                )}
              </div>
              <div>
                <label className={`text-xs uppercase tracking-wider ${theme.textSec} font-semibold mb-3 block flex items-center gap-2`}>
                  <Zap size={14} /> Tipo de Animación
                </label>
                <div className={`flex items-center gap-2 p-1 ${theme.bgCard} rounded-lg border ${theme.border}`}>
                  <button
                    onClick={() => setSlideshowAnimation('smooth')}
                    className={`flex-1 px-3 py-2 rounded-md text-xs font-semibold transition-all ${
                      slideshowAnimation === 'smooth'
                        ? `${theme.accentBg} text-white shadow`
                        : `${theme.textSec} hover:${theme.textMain}`
                    }`}
                  >
                    Suave
                  </button>
                  <button
                    onClick={() => setSlideshowAnimation('plain')}
                    className={`flex-1 px-3 py-2 rounded-md text-xs font-semibold transition-all ${
                      slideshowAnimation === 'plain'
                        ? `${theme.accentBg} text-white shadow`
                        : `${theme.textSec} hover:${theme.textMain}`
                    }`}
                  >
                    Simple
                  </button>
                </div>
                <p className={`text-xs ${theme.textMuted} mt-2`}>
                  {slideshowAnimation === 'smooth' 
                    ? 'Transiciones suaves con efecto de desvanecimiento' 
                    : 'Cambios instantáneos sin animación'}
                </p>
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <Button 
                variant="primary" 
                onClick={() => setShowVisionBoardConfig(false)} 
                theme={theme} 
                className="flex-1"
              >
                Guardar
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Settings Close Confirmation Modal */}
      {showSettingsCloseConfirm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm animate-in fade-in duration-300">
          <div className={`w-full max-w-md p-4 sm:p-6 rounded-xl sm:rounded-2xl shadow-2xl border ${theme.bgCard} ${theme.border} transform transition-all scale-100 mx-2 sm:mx-4 max-h-[95vh] overflow-y-auto`}>
            <div className="flex items-center gap-3 mb-6">
              <div className={`p-3 rounded-xl ${theme.accentBg}/20 border ${theme.accentBorder}/50`}>
                <AlertTriangle className={theme.accentText} size={24} />
              </div>
              <div>
                <h3 className={clsx("text-xl font-bold", theme.textMain)}>¿Descartar Cambios?</h3>
                <p className={`text-sm ${theme.textSec} mt-1`}>Tienes cambios sin guardar</p>
              </div>
            </div>
            <div className={`${theme.bgSec} border ${theme.border} rounded-lg p-4 mb-6`}>
              <p className={`text-sm ${theme.textMain} mb-2`}>Los siguientes cambios se perderán:</p>
              <ul className={`text-xs ${theme.textSec} space-y-1 list-disc list-inside`}>
                {(settingsTitle || '').trim() !== (appTitle || '').trim() && (
                  <li>Título: {(appTitle || '').trim() || 'ProTrader Journal'} → {(settingsTitle || '').trim() || 'ProTrader Journal'}</li>
                )}
                {settingsBalance !== accountBalance && (
                  <li>Balance Inicial: {accountBalance} → {typeof settingsBalance === 'number' ? settingsBalance : settingsBalance || 0}</li>
                )}
                {settingsTheme !== currentTheme && (
                  <li>Tema: {THEMES[currentTheme]?.name} → {THEMES[settingsTheme]?.name}</li>
                )}
                {JSON.stringify(settingsChallenge) !== JSON.stringify(challengeSettings) && (
                  <li>Challenge mode: configuración modificada</li>
                )}
              </ul>
            </div>
            <div className="flex gap-3">
              <Button 
                variant="ghost" 
                onClick={() => {
                  // Discard changes - reset to original values
                  setSettingsTitle(appTitle);
                  setSettingsBalance(accountBalance);
                  setSettingsTheme(currentTheme);
                  setSettingsChallenge({ ...challengeSettings });
                  setShowSettingsCloseConfirm(false);
                  setShowSettings(false);
                }} 
                theme={theme} 
                className="flex-1"
              >
                Descartar
              </Button>
              <Button 
                onClick={async () => {
                  // Save changes and close
                  const newBalance = typeof settingsBalance === 'number' ? settingsBalance : parseFloat(settingsBalance) || 0;
                  const newTitle = (settingsTitle || '').trim() || 'ProTrader Journal';
                  setAccountBalance(newBalance);
                  setCurrentTheme(settingsTheme);
                  setAppTitle(newTitle);
                  setChallengeSettings(settingsChallenge);
                  setShowSettingsCloseConfirm(false);
                  setShowSettings(false);
                  await saveAllJournalData({ accountBalance: newBalance, currentTheme: settingsTheme, appTitle: newTitle, challengeSettings: settingsChallenge });
                }} 
                theme={theme} 
                className="flex-1"
              >
                Guardar y Cerrar
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Profile Settings Modal */}
      {showProfileSettings && user && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm animate-in fade-in duration-300">
          <ProfileSettings
            user={user}
            theme={THEMES[currentTheme]}
            onClose={() => setShowProfileSettings(false)}
          />
        </div>
      )}

      {/* Challenge: Phase 2 passed — congrats modal */}
      {showPhase2CongratsModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm animate-in fade-in duration-300">
          <div className={clsx('w-full max-w-md p-6 rounded-xl shadow-2xl border animate-in zoom-in-95 duration-200', theme.bgCard, theme.border)}>
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 rounded-full bg-emerald-500/20 border border-emerald-500/50">
                <Trophy className="text-emerald-400" size={28} />
              </div>
              <h3 className={clsx('text-xl font-bold', theme.textMain)}>Congratulations!</h3>
            </div>
            <p className={clsx('text-sm', theme.textSec, 'mb-6')}>
              You're a funded trader! You've passed the challenge.
            </p>
            <Button variant="primary" onClick={() => setShowPhase2CongratsModal(false)} theme={theme} className="w-full">
              OK
            </Button>
          </div>
        </div>
      )}

      {/* Challenge: Phase 1 passed — modal (more noticeable) */}
      {showPhase1PassedToast && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm animate-in fade-in duration-300 p-4">
          <div className={clsx('w-full max-w-md p-6 rounded-xl shadow-2xl border-2 border-amber-500/50 animate-in zoom-in-95 duration-200', theme.bgCard, theme.border)}>
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 rounded-full bg-amber-500/20 border-2 border-amber-500/50">
                <Trophy className="text-amber-400" size={28} />
              </div>
              <h3 className={clsx('text-xl font-bold', theme.textMain)}>Phase 1 passed</h3>
            </div>
            <p className={clsx('text-base', theme.textSec, 'mb-6')}>
              You've reached your first profit target.
            </p>
            <Button variant="primary" onClick={() => setShowPhase1PassedToast(false)} theme={theme} className="w-full">
              OK
            </Button>
          </div>
        </div>
      )}

      {/* Challenge: Near loss warning — modal (more noticeable) */}
      {showNearLossToast && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm animate-in fade-in duration-300 p-4">
          <div className={clsx('w-full max-w-md p-6 rounded-xl shadow-2xl border-2 border-amber-500/60 animate-in zoom-in-95 duration-200', theme.bgCard, theme.border)}>
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 rounded-full bg-amber-500/20 border-2 border-amber-500/50">
                <AlertTriangle className="text-amber-400" size={28} />
              </div>
              <h3 className={clsx('text-xl font-bold', theme.textMain)}>Warning</h3>
            </div>
            <p className={clsx('text-base', theme.textSec, 'mb-6')}>
              You're close to the loss limit. Further losses may fail the challenge.
            </p>
            <Button variant="primary" onClick={() => setShowNearLossToast(false)} theme={theme} className="w-full">
              OK
            </Button>
          </div>
        </div>
      )}

      {/* Challenge: Failed — daily or total loss limit exceeded */}
      {showChallengeFailedModal && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/90 backdrop-blur-sm animate-in fade-in duration-300 p-4">
          <div className={clsx('w-full max-w-md p-6 rounded-xl shadow-2xl border-2 border-rose-500 animate-in zoom-in-95 duration-200', theme.bgCard, theme.border)}>
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 rounded-full bg-rose-500/20 border-2 border-rose-500/50">
                <AlertTriangle className="text-rose-400" size={28} />
              </div>
              <h3 className={clsx('text-xl font-bold', theme.textMain)}>Challenge failed</h3>
            </div>
            <p className={clsx('text-base', theme.textSec, 'mb-4')}>
              You've exceeded the allowed loss limit (daily or total drawdown).
            </p>
            <p className={clsx('text-sm', theme.textMuted, 'mb-6')}>
              Export your entries to keep a copy, then restart from your current balance or exit challenge mode.
            </p>
            <div className="flex flex-col gap-3">
              <Button
                variant="outline"
                onClick={async () => {
                  const success = await downloadJournalData();
                  if (success) setShowChallengeFailedModal(false);
                }}
                theme={theme}
                className="w-full flex items-center justify-center gap-2"
              >
                <Download size={16} /> Export entries (backup)
              </Button>
              <Button
                variant="outline"
                onClick={async () => {
                  const currentRef = typeof metrics.currentBalance === 'number' ? metrics.currentBalance : accountBalance;
                  const resetState = { ...defaultChallengeState, referenceBalance: currentRef };
                  setChallengeState(resetState);
                  setShowChallengeFailedModal(false);
                  await saveAllJournalData({ challengeState: resetState });
                }}
                theme={theme}
                className="flex-1"
              >
                Restart from current balance
              </Button>
              <Button
                variant="primary"
                onClick={async () => {
                  setChallengeSettings((c) => ({ ...c, enabled: false }));
                  setShowChallengeFailedModal(false);
                  await saveAllJournalData({ challengeSettings: { ...challengeSettings, enabled: false } });
                }}
                theme={theme}
                className="flex-1"
              >
                Exit challenge mode
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Reset Confirmation Modal */}
      {showResetConfirm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm animate-in fade-in duration-300">
          <div className={`w-full max-w-md p-4 sm:p-6 rounded-xl sm:rounded-2xl shadow-2xl border ${theme.bgCard} ${theme.border} transform transition-all scale-100 mx-2 sm:mx-4 max-h-[95vh] overflow-y-auto`}>
            {resetStep === 1 && (
              <>
                <div className="flex items-center gap-3 mb-6">
                  <div className={`p-3 rounded-xl bg-rose-600/20 border border-rose-500/50`}>
                    <AlertTriangle className="text-rose-500" size={24} />
                  </div>
                  <div>
                    <h3 className={clsx("text-xl font-bold", theme.textMain)}>¿Resetear Todos los Datos?</h3>
                    <p className={`text-sm ${theme.textSec} mt-1`}>Esta acción no se puede deshacer</p>
                  </div>
                </div>
                <div className={`${theme.bgSec} border ${theme.border} rounded-lg p-4 mb-6`}>
                  <p className={`text-sm ${theme.textMain} mb-3`}>Se eliminará permanentemente:</p>
                  <ul className={`text-xs ${theme.textSec} space-y-2 list-disc list-inside`}>
                    <li>Todas las operaciones registradas ({entries.length} entradas)</li>
                    <li>Todos los pares personalizados ({availablePairs.length} pares)</li>
                    <li>Todas las imágenes del vision board ({motivationalImages.length} imágenes)</li>
                    <li>El balance inicial y configuración</li>
                  </ul>
                </div>
                <div className="flex gap-3">
                  <Button variant="ghost" onClick={handleResetCancel} theme={theme} className="flex-1">Cancelar</Button>
                  <Button variant="danger" onClick={() => setResetStep(2)} theme={theme} className="flex-1">Continuar</Button>
                </div>
              </>
            )}
            {resetStep === 2 && (
              <>
                <div className="flex items-center gap-3 mb-6">
                  <div className={`p-3 rounded-xl ${theme.accentBg}/20 border ${theme.accentBorder}/50`}>
                    <Download className={theme.accentText} size={24} />
                  </div>
                  <div>
                    <h3 className={clsx("text-xl font-bold", theme.textMain)}>Exportar Antes de Resetear</h3>
                    <p className={`text-sm ${theme.textSec} mt-1`}>Recomendamos exportar tus datos</p>
                  </div>
                </div>
                <div className={`${theme.bgSec} border ${theme.border} rounded-lg p-4 mb-6`}>
                  <p className={`text-sm ${theme.textMain} mb-3`}>
                    {entries.length > 0 
                      ? `Tienes ${entries.length} operaciones registradas. ¿Deseas exportarlas antes de eliminar todo?`
                      : 'No hay operaciones para exportar.'}
                  </p>
                  <p className={`text-xs ${theme.textMuted}`}>
                    El archivo CSV incluirá todas tus operaciones con fechas, pares, resultados y notas.
                  </p>
                </div>
                <div className="flex gap-3">
                  <Button variant="ghost" onClick={handleResetCancel} theme={theme} className="flex-1">Cancelar</Button>
                  {entries.length > 0 && (
                    <Button variant="outline" onClick={handleResetExportAndContinue} theme={theme} className="flex-1 flex items-center justify-center gap-2">
                      <Download size={16} /> Exportar y Continuar
                    </Button>
                  )}
                  <Button variant="danger" onClick={handleResetSkipExport} theme={theme} className="flex-1">
                    {entries.length > 0 ? 'Omitir Exportación' : 'Continuar'}
                  </Button>
                </div>
              </>
            )}
            {resetStep === 3 && (
              <>
                <div className="flex items-center gap-3 mb-6">
                  <div className={`p-3 rounded-xl bg-rose-600/20 border border-rose-500/50`}>
                    <AlertTriangle className="text-rose-500" size={24} />
                  </div>
                  <div>
                    <h3 className={clsx("text-xl font-bold", theme.textMain)}>Confirmación Final</h3>
                    <p className={`text-sm ${theme.textSec} mt-1`}>Última oportunidad</p>
                  </div>
                </div>
                <div className={`${theme.bgSec} border-2 border-rose-500/50 rounded-lg p-4 mb-6`}>
                  <p className={`text-sm font-bold text-rose-400 mb-2 text-center`}>
                    ⚠️ ESTA ACCIÓN ES IRREVERSIBLE ⚠️
                  </p>
                  <p className={`text-sm ${theme.textMain} text-center`}>
                    ¿Estás completamente seguro de que deseas eliminar todos los datos del journal?
                  </p>
                </div>
                <div className="flex gap-3">
                  <Button variant="ghost" onClick={handleResetCancel} theme={theme} className="flex-1">Cancelar</Button>
                  <Button variant="danger" onClick={handleResetConfirm} theme={theme} className="flex-1 flex items-center justify-center gap-2">
                    <Trash2 size={18} /> Sí, Eliminar Todo
                  </Button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Add Entry Modal */}
      {isAddEntryModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className={`w-full max-w-md p-6 rounded-2xl shadow-2xl border ${theme.bgCard} ${theme.border} transform transition-all scale-100`}>
            <div className="flex justify-between items-center mb-6"><h3 className={clsx("text-xl font-bold", theme.textMain, "flex items-center gap-2")}><Plus className={theme.accentText} size={24} /> Nueva Operativa</h3><button type="button" onClick={() => { setEntryFormErrors({ pair: false, rr: false, pnl: false }); setIsAddEntryModalOpen(false); }} className={`${theme.textMuted} hover:${theme.textMain} transition-colors`}><X size={20} /></button></div>
            <form onSubmit={handleAddEntry} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3"><Select label="Par" value={formState.pair} onChange={(e) => { setFormState({...formState, pair: e.target.value}); setEntryFormErrors((prev) => ({ ...prev, pair: false })); }} options={availablePairs} theme={theme} error={entryFormErrors.pair} /><div className={`flex ${theme.bgInput} rounded-lg border ${theme.border} p-1`}><button type="button" onClick={() => setFormState({...formState, type: 'BUY'})} className={`flex-1 text-xs font-bold rounded transition-all ${formState.type === 'BUY' ? 'bg-blue-600 text-white shadow' : `${theme.textMuted} hover:${theme.textMain}`}`}>BUY</button><button type="button" onClick={() => setFormState({...formState, type: 'SELL'})} className={`flex-1 text-xs font-bold rounded transition-all ${formState.type === 'SELL' ? 'bg-orange-600 text-white shadow' : `${theme.textMuted} hover:${theme.textMain}`}`}>SELL</button></div></div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3"><Select label="R:R" value={formState.rr} onChange={(e) => { setFormState({...formState, rr: e.target.value}); setEntryFormErrors((prev) => ({ ...prev, rr: false })); }} options={RR_OPTIONS} theme={theme} error={entryFormErrors.rr} /><Input type="number" value={formState.pnl} onChange={(e) => { setFormState({...formState, pnl: e.target.value}); setEntryFormErrors((prev) => ({ ...prev, pnl: false })); }} placeholder="P/L ($)" theme={theme} error={entryFormErrors.pnl} /></div>
              <div className="w-full"><Input label="Trading View URL:" value={formState.screenshotUrl} onChange={(e) => setFormState({...formState, screenshotUrl: e.target.value})} placeholder="https://www.tradingview.com/x/..." theme={theme} /></div>
              <div className="w-full"><textarea value={formState.notes} onChange={(e) => setFormState({...formState, notes: e.target.value})} placeholder="Comentarios / Pensamientos..." className={`${theme.bgInput} border ${theme.border} ${theme.textMain} px-3 py-2 rounded-lg focus:outline-none focus:ring-2 focus:${theme.accentRing} transition-all placeholder-opacity-40 resize-none h-24 w-full text-sm`} /></div>
              <div className="flex gap-3 pt-2"><Button type="button" onClick={() => { setEntryFormErrors({ pair: false, rr: false, pnl: false }); setIsAddEntryModalOpen(false); }} variant="ghost" theme={theme} className="flex-1">Cancelar</Button><Button type="submit" className="flex-1" theme={theme}>Agregar Entrada</Button></div>
            </form>
          </div>
        </div>
      )}

      {/* View Entry Modal */}
      {isViewEntryModalOpen && viewingEntry && !viewingEntry.entryType && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-in fade-in duration-200 p-4">
          <div className={`w-full max-w-md max-h-[90vh] overflow-y-auto p-6 rounded-2xl shadow-2xl border ${theme.bgCard} ${theme.border} transform transition-all scale-100`}>
            <div className="flex justify-between items-center mb-6">
              <h3 className={clsx("text-xl font-bold", theme.textMain, "flex items-center gap-2")}>
                <Activity className={theme.accentText} size={24} /> Detalles de la Operativa
              </h3>
              <button onClick={() => { setIsViewEntryModalOpen(false); setViewingEntry(null); }} className={`${theme.textMuted} hover:${theme.textMain} transition-colors`}>
                <X size={20} />
              </button>
            </div>
            
            <div className="space-y-4">
              {/* Trade Type and Pair */}
              <div className="flex items-center gap-3">
                <span className={`text-xs font-bold px-3 py-1.5 rounded uppercase ${viewingEntry.type === 'BUY' ? 'bg-blue-500/20 text-blue-400' : 'bg-orange-500/20 text-orange-400'}`}>
                  {viewingEntry.type}
                </span>
                <span className={clsx("font-bold text-2xl", theme.textMain)}>{viewingEntry.pair}</span>
              </div>

              {/* P/L Result */}
              <div className={`${theme.bgSec} border ${theme.border} rounded-lg p-4`}>
                <div className={`text-xs ${theme.textMuted} uppercase font-bold tracking-wider mb-2`}>Resultado</div>
                <div className={`text-3xl font-mono font-bold ${viewingEntry.pnl >= 0 ? 'text-emerald-400' : viewingEntry.pnl === 0 ? 'text-yellow-400' : 'text-rose-400'}`}>
                  {viewingEntry.pnl >= 0 ? '+' : ''}{parseFloat(viewingEntry.pnl).toFixed(2)}$
                </div>
              </div>

              {/* Risk:Reward */}
              <div className={`${theme.bgSec} border ${theme.border} rounded-lg p-4`}>
                <div className={`text-xs ${theme.textMuted} uppercase font-bold tracking-wider mb-2 flex items-center gap-2`}>
                  <Target size={14} /> Risk:Reward
                </div>
                <div className={clsx("text-lg font-bold", theme.textMain)}>{viewingEntry.rr}</div>
              </div>

              {/* Trading View URL */}
              {viewingEntry.screenshotUrl && (
                <div className={`${theme.bgSec} border ${theme.border} rounded-lg p-4`}>
                  <div className={`text-xs ${theme.textMuted} uppercase font-bold tracking-wider mb-2 flex items-center gap-2`}>
                    <ExternalLink size={14} /> Trading View URL
                  </div>
                  <a 
                    href={viewingEntry.screenshotUrl} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className={clsx("text-sm break-all hover:underline", theme.accentText)}
                  >
                    {viewingEntry.screenshotUrl}
                  </a>
                </div>
              )}

              {/* Notes */}
              {viewingEntry.notes && (
                <div className={`${theme.bgSec} border ${theme.border} rounded-lg p-4`}>
                  <div className={`text-xs ${theme.textMuted} uppercase font-bold tracking-wider mb-2 flex items-center gap-2`}>
                    <MessageSquare size={14} /> Comentarios
                  </div>
                  <p className={clsx("text-sm whitespace-pre-wrap", theme.textMain)}>{viewingEntry.notes}</p>
                </div>
              )}

              {/* Date */}
              <div className={`${theme.bgSec} border ${theme.border} rounded-lg p-4`}>
                <div className={`text-xs ${theme.textMuted} uppercase font-bold tracking-wider mb-2 flex items-center gap-2`}>
                  <Calendar size={14} /> Fecha
                </div>
                <div className={clsx("text-sm", theme.textMain)}>
                  {new Date(viewingEntry.date).toLocaleDateString('es-ES', { 
                    weekday: 'long', 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 pt-2">
                <Button 
                  onClick={() => { setIsViewEntryModalOpen(false); setViewingEntry(null); }} 
                  variant="ghost" 
                  theme={theme} 
                  className="flex-1"
                >
                  Cerrar
                </Button>
                <Button 
                  onClick={() => handleEditEntry(viewingEntry)} 
                  theme={theme} 
                  className="flex-1"
                >
                  <Edit2 size={18} /> Editar
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Entry Modal */}
      {isEditEntryModalOpen && editingEntry && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-in fade-in duration-200 p-4">
          <div className={`w-full max-w-md max-h-[90vh] overflow-y-auto p-6 rounded-2xl shadow-2xl border ${theme.bgCard} ${theme.border} transform transition-all scale-100`}>
            <div className="flex justify-between items-center mb-6"><h3 className={clsx("text-xl font-bold", theme.textMain, "flex items-center gap-2")}><Edit2 className={theme.accentText} size={24} /> Editar Operativa</h3><button type="button" onClick={() => { setEntryFormErrors({ pair: false, rr: false, pnl: false }); setIsEditEntryModalOpen(false); setEditingEntry(null); setFormState({ pair: '', type: 'BUY', rr: '', pnl: '', notes: '', screenshotUrl: '' }); }} className={`${theme.textMuted} hover:${theme.textMain} transition-colors`}><X size={20} /></button></div>
            <form onSubmit={handleUpdateEntry} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3"><Select label="Par" value={formState.pair} onChange={(e) => { setFormState({...formState, pair: e.target.value}); setEntryFormErrors((prev) => ({ ...prev, pair: false })); }} options={availablePairs} theme={theme} error={entryFormErrors.pair} /><div className={`flex ${theme.bgInput} rounded-lg border ${theme.border} p-1`}><button type="button" onClick={() => setFormState({...formState, type: 'BUY'})} className={`flex-1 text-xs font-bold rounded transition-all ${formState.type === 'BUY' ? 'bg-blue-600 text-white shadow' : `${theme.textMuted} hover:${theme.textMain}`}`}>BUY</button><button type="button" onClick={() => setFormState({...formState, type: 'SELL'})} className={`flex-1 text-xs font-bold rounded transition-all ${formState.type === 'SELL' ? 'bg-orange-600 text-white shadow' : `${theme.textMuted} hover:${theme.textMain}`}`}>SELL</button></div></div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3"><Select label="R:R" value={formState.rr} onChange={(e) => { setFormState({...formState, rr: e.target.value}); setEntryFormErrors((prev) => ({ ...prev, rr: false })); }} options={RR_OPTIONS} theme={theme} error={entryFormErrors.rr} /><Input type="number" value={formState.pnl} onChange={(e) => { setFormState({...formState, pnl: e.target.value}); setEntryFormErrors((prev) => ({ ...prev, pnl: false })); }} placeholder="P/L ($)" theme={theme} error={entryFormErrors.pnl} /></div>
              <div className="w-full"><Input label="Trading View URL:" value={formState.screenshotUrl} onChange={(e) => setFormState({...formState, screenshotUrl: e.target.value})} placeholder="https://www.tradingview.com/x/..." theme={theme} /></div>
              <div className="w-full"><textarea value={formState.notes} onChange={(e) => setFormState({...formState, notes: e.target.value})} placeholder="Comentarios / Pensamientos..." className={`${theme.bgInput} border ${theme.border} ${theme.textMain} px-3 py-2 rounded-lg focus:outline-none focus:ring-2 focus:${theme.accentRing} transition-all placeholder-opacity-40 resize-none h-24 w-full text-sm`} /></div>
              <div className="flex gap-3 pt-2">
                <Button 
                  type="button"
                  onClick={() => { 
                    setEntryFormErrors({ pair: false, rr: false, pnl: false });
                    setIsEditEntryModalOpen(false); 
                    setEditingEntry(null); 
                    setFormState({ pair: '', type: 'BUY', rr: '', pnl: '', notes: '', screenshotUrl: '' }); 
                  }} 
                  variant="ghost" 
                  theme={theme} 
                  className="flex-1"
                >
                  Cancelar
                </Button>
                <Button type="submit" className="flex-1" theme={theme}>
                  Guardar Cambios
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Thought Modal */}
      {isAddThoughtModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className={`w-full max-w-md p-6 rounded-2xl shadow-2xl border ${theme.bgCard} ${theme.border} transform transition-all scale-100`}>
            <div className="flex justify-between items-center mb-6">
              <h3 className={clsx("text-xl font-bold", theme.textMain, "flex items-center gap-2")}>
                <Brain className={theme.accentText} size={24} /> Nuevo Pensamiento
              </h3>
              <button 
                onClick={() => {
                  setIsAddThoughtModalOpen(false);
                  setThoughtFormState({ message: '', tradingViewUrl: '' });
                }} 
                className={`${theme.textMuted} hover:${theme.textMain} transition-colors`}
              >
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleAddThought} className="space-y-4">
              <div className="w-full">
                <textarea 
                  value={thoughtFormState.message} 
                  onChange={(e) => setThoughtFormState({...thoughtFormState, message: e.target.value})} 
                  placeholder="Análisis del mercado, pensamientos, observaciones..." 
                  className={`${theme.bgInput} border ${theme.border} ${theme.textMain} px-3 py-2 rounded-lg focus:outline-none focus:ring-2 focus:${theme.accentRing} transition-all placeholder-opacity-40 resize-none h-32 w-full text-sm`}
                />
              </div>
              <div className="w-full">
                <Input 
                  label="Trading View URL:" 
                  value={thoughtFormState.tradingViewUrl} 
                  onChange={(e) => setThoughtFormState({...thoughtFormState, tradingViewUrl: e.target.value})} 
                  placeholder="https://www.tradingview.com/x/..." 
                  theme={theme} 
                />
              </div>
              <div className="flex gap-3 pt-2">
                <Button 
                  onClick={() => {
                    setIsAddThoughtModalOpen(false);
                    setThoughtFormState({ message: '', tradingViewUrl: '' });
                  }} 
                  variant="ghost" 
                  theme={theme} 
                  className="flex-1"
                >
                  Cancelar
                </Button>
                <Button type="submit" className="flex-1" theme={theme}>
                  Agregar Pensamiento
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Thought Modal */}
      {isEditThoughtModalOpen && editingThought && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className={`w-full max-w-md p-6 rounded-2xl shadow-2xl border ${theme.bgCard} ${theme.border} transform transition-all scale-100`}>
            <div className="flex justify-between items-center mb-6">
              <h3 className={clsx("text-xl font-bold", theme.textMain, "flex items-center gap-2")}>
                <Brain className={theme.accentText} size={24} /> Editar Pensamiento
              </h3>
              <button 
                onClick={() => {
                  setIsEditThoughtModalOpen(false);
                  setEditingThought(null);
                  setThoughtFormState({ message: '', tradingViewUrl: '' });
                }} 
                className={`${theme.textMuted} hover:${theme.textMain} transition-colors`}
              >
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleUpdateThought} className="space-y-4">
              <div className="w-full">
                <textarea 
                  value={thoughtFormState.message} 
                  onChange={(e) => setThoughtFormState({...thoughtFormState, message: e.target.value})} 
                  placeholder="Análisis del mercado, pensamientos, observaciones..." 
                  className={`${theme.bgInput} border ${theme.border} ${theme.textMain} px-3 py-2 rounded-lg focus:outline-none focus:ring-2 focus:${theme.accentRing} transition-all placeholder-opacity-40 resize-none h-32 w-full text-sm`}
                />
              </div>
              <div className="w-full">
                <Input 
                  label="Trading View URL:" 
                  value={thoughtFormState.tradingViewUrl} 
                  onChange={(e) => setThoughtFormState({...thoughtFormState, tradingViewUrl: e.target.value})} 
                  placeholder="https://www.tradingview.com/x/..." 
                  theme={theme} 
                />
              </div>
              <div className="flex gap-3 pt-2">
                <Button 
                  onClick={() => {
                    setIsEditThoughtModalOpen(false);
                    setEditingThought(null);
                    setThoughtFormState({ message: '', tradingViewUrl: '' });
                  }} 
                  variant="ghost" 
                  theme={theme} 
                  className="flex-1"
                >
                  Cancelar
                </Button>
                <Button type="submit" className="flex-1" theme={theme}>
                  Guardar Cambios
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      <main className="flex-1 flex overflow-hidden relative">
        {/* Main Calendar Area - Full width on mobile/tablet */}
        <div className="flex-1 w-full flex flex-col p-2 lg:p-4 overflow-hidden relative">
          <div className="flex items-center justify-between mb-2 lg:mb-4 shrink-0 gap-2">
            <div className="flex items-center gap-2 lg:gap-4 flex-1 min-w-0">
              <h2 className={clsx("text-xl lg:text-3xl font-bold", theme.textMain, "capitalize truncate")}>{currentDate.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' })}</h2>
            </div>
            <div className={`flex gap-1 ${theme.bgCard} p-1 rounded-lg border ${theme.border} shrink-0`}>
              <button onClick={() => changeMonth(-1)} className={`p-1.5 hover:${theme.bgSec} rounded ${theme.textSec} hover:${theme.textMain}`}><ChevronLeft size={18}/></button>
              <button onClick={() => setCurrentDate(new Date())} className={`px-2 lg:px-3 text-xs font-bold ${theme.textSec} hover:${theme.textMain}`}>HOY</button>
              <button onClick={() => changeMonth(1)} className={`p-1.5 hover:${theme.bgSec} rounded ${theme.textSec} hover:${theme.textMain}`}><ChevronRight size={18}/></button>
            </div>
          </div>
          
          {/* Mobile/Tablet: Round Card Calendar - Keep rounded cards until desktop */}
          <div className={`lg:hidden flex-1 overflow-y-auto w-full`}>
            <div className="grid grid-cols-7 gap-1.5 sm:gap-2 p-2 sm:p-4 w-full">
              {renderCalendarDaysMobile()}
            </div>
          </div>
          
          {/* Desktop: Grid Calendar */}
          <div className={`hidden lg:flex flex-1 ${theme.bgCard50} border ${theme.border} rounded-2xl shadow-2xl overflow-hidden flex-col min-h-0`}>
            <div className={`grid grid-cols-7 border-b ${theme.border} ${theme.bgSec} opacity-90 shrink-0`}>{['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'].map(day => (<div key={day} className={`py-2 text-center font-bold ${theme.textMuted} text-xs uppercase tracking-widest`}>{day}</div>))}</div>
            <div className={`flex-1 overflow-y-auto min-h-0`}>
              <div className={`grid grid-cols-7 gap-px ${theme.border} bg-opacity-20`} style={{ gridAutoRows: 'minmax(100px, auto)' }}>{renderCalendarDays()}</div>
            </div>
          </div>
        </div>

        {/* Mobile/Tablet/Laptop Metrics Modal */}
        {showMetrics && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-in fade-in duration-200 xl:hidden">
            <div className={`w-full max-w-md mx-4 max-h-[90vh] ${theme.bgCard} border ${theme.border} rounded-2xl shadow-2xl flex flex-col overflow-hidden`}>
              <div className={`p-4 border-b ${theme.borderSec} ${theme.bgCard50} flex justify-between items-center shrink-0`}>
                <h3 className={clsx("text-lg font-bold", theme.textMain, "flex items-center gap-2")}>
                  <BarChart3 size={20} /> Métricas
                </h3>
                <button onClick={() => setShowMetrics(false)} className={`${theme.textMuted} hover:${theme.textMain} transition-colors`}>
                  <X size={20} />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                <div className={`${theme.bgSec} p-4 rounded-lg border ${theme.border}`}>
                  <h4 className={`text-sm font-bold ${theme.textMain} mb-3 flex items-center gap-2`}>
                    <Activity size={16} /> Global
                  </h4>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <div className={`text-xs ${theme.textMuted} mb-1`}>Win Rate</div>
                      <div className={`text-lg font-bold ${metrics.global.winRate >= 50 ? 'text-emerald-400' : 'text-orange-400'}`}>{metrics.global.winRate.toFixed(1)}%</div>
                    </div>
                    <div>
                      <div className={`text-xs ${theme.textMuted} mb-1`}>Total Trades</div>
                      <div className={`text-lg font-bold ${theme.textMain}`}>{metrics.global.count}</div>
                    </div>
                    <div>
                      <div className={`text-xs ${theme.textMuted} mb-1`}>Wins</div>
                      <div className={`text-lg font-bold text-emerald-400`}>{showMetricsAsPercentage && metrics.global.count > 0 ? `${((metrics.global.wins / metrics.global.count) * 100).toFixed(1)}%` : metrics.global.wins}</div>
                    </div>
                    <div>
                      <div className={`text-xs ${theme.textMuted} mb-1`}>Losses</div>
                      <div className={`text-lg font-bold text-rose-400`}>{showMetricsAsPercentage && metrics.global.count > 0 ? `${((metrics.global.losses / metrics.global.count) * 100).toFixed(1)}%` : metrics.global.losses}</div>
                    </div>
                    <div>
                      <div className={`text-xs ${theme.textMuted} mb-1`}>Break Even</div>
                      <div className={`text-lg font-bold text-yellow-400`}>{showMetricsAsPercentage && metrics.global.count > 0 ? `${((metrics.global.breakEven / metrics.global.count) * 100).toFixed(1)}%` : metrics.global.breakEven}</div>
                    </div>
                    <div>
                      <div className={`text-xs ${theme.textMuted} mb-1`}>P/L Total</div>
                      <div className={`text-lg font-bold ${metrics.global.val >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>{metrics.global.val >= 0 ? '+' : ''}{metrics.global.val.toFixed(2)}$</div>
                    </div>
                    <div className="col-span-2">
                      <div className={`text-xs ${theme.textMuted} mb-1`}>Balance Total</div>
                      <div className={`text-xl font-bold ${metrics.currentBalance >= accountBalance ? 'text-emerald-400' : 'text-rose-400'}`}>{metrics.currentBalance.toLocaleString()}$</div>
                    </div>
                  </div>
                </div>
                <div className={`${theme.bgSec} p-4 rounded-lg border ${theme.border}`}>
                  <h4 className={`text-sm font-bold ${theme.textMain} mb-3 flex items-center gap-2`}>
                    <TrendingUp size={16} /> Períodos
                  </h4>
                  <div className="space-y-3">
                    <div>
                      <div className={`text-xs ${theme.textMuted} mb-1`}>Semana</div>
                      <div className={`text-base font-bold ${metrics.weekly.val >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {showMetricsAsPercentage && accountBalance > 0 ? `${((metrics.weekly.val / accountBalance) * 100).toFixed(1)}%` : `${metrics.weekly.val >= 0 ? '+' : ''}${metrics.weekly.val.toFixed(2)}$`} ({metrics.weekly.count} trades)
                      </div>
                    </div>
                    <div>
                      <div className={`text-xs ${theme.textMuted} mb-1`}>Mes</div>
                      <div className={`text-base font-bold ${metrics.monthly.val >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {showMetricsAsPercentage && accountBalance > 0 ? `${((metrics.monthly.val / accountBalance) * 100).toFixed(1)}%` : `${metrics.monthly.val >= 0 ? '+' : ''}${metrics.monthly.val.toFixed(2)}$`} ({metrics.monthly.count} trades)
                      </div>
                    </div>
                    <div>
                      <div className={`text-xs ${theme.textMuted} mb-1`}>Año</div>
                      <div className={`text-base font-bold ${metrics.annual.val >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {showMetricsAsPercentage && accountBalance > 0 ? `${((metrics.annual.val / accountBalance) * 100).toFixed(1)}%` : `${metrics.annual.val >= 0 ? '+' : ''}${metrics.annual.val.toFixed(2)}$`} ({metrics.annual.count} trades)
                      </div>
                    </div>
                  </div>
                </div>
                <div className={`${theme.bgSec} p-4 rounded-lg border ${theme.border} flex items-center justify-between`}>
                  <span className={`text-sm ${theme.textMain} font-medium`}>Mostrar como porcentaje</span>
                  <button
                    onClick={() => setShowMetricsAsPercentage(!showMetricsAsPercentage)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      showMetricsAsPercentage ? theme.accentBg : `${theme.bgCard} ${theme.border} border`
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        showMetricsAsPercentage ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Mobile Sidebar Overlay - Vision Board */}
        {showSidebar && (
          <div 
            className="fixed inset-0 bg-black/50 z-40 sm:hidden"
            onClick={() => setShowSidebar(false)}
          />
        )}

        <div className={`${showSidebar ? 'translate-x-0' : '-translate-x-full'} sm:translate-x-0 fixed sm:relative inset-y-0 left-0 w-80 sm:w-80 ${theme.bgSec} border-l ${theme.borderSec} flex flex-col shadow-2xl z-50 sm:z-10 transition-transform duration-300 ease-in-out`}>
          {selectedDate ? (
            <div className="flex flex-col h-full animate-in slide-in-from-right-10 duration-300">
              <div className={`p-4 sm:p-6 border-b ${theme.borderSec} ${theme.bgCard50}`}>
                <Button variant="ghost" size="sm" onClick={() => { handleBackToDashboard(); setShowSidebar(false); }} className={`mb-4 -ml-2 ${theme.textSec}`} theme={theme}><ArrowLeft size={16} /> Volver</Button>
                <h3 className={clsx("text-xl sm:text-2xl font-bold", theme.textMain, "flex items-center gap-2")}><Calendar className={theme.accentText} size={24} />{selectedDate.getDate()} de {selectedDate.toLocaleDateString('es-ES', { month: 'long' })}</h3>
                <div className="flex justify-between items-end mt-4"><div><div className={`text-xs ${theme.textMuted} uppercase font-bold tracking-wider`}>Resultado</div><div className={`text-2xl sm:text-3xl font-mono font-bold ${metrics.daily.val >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>{metrics.daily.val >= 0 ? '+' : ''}{metrics.daily.val.toFixed(2)}$</div></div><div className="text-right"><div className={`text-xs ${theme.textMuted} uppercase font-bold`}>Trades</div><div className={clsx("text-lg sm:text-xl font-bold", theme.textMain)}>{metrics.daily.count}</div></div></div>
              </div>
              <div className={`flex-1 min-h-0 overflow-y-auto p-3 sm:p-4 space-y-2 ${theme.bgSec}`}>
                {(() => {
                  const dayEntries = entries.filter(e => isSameDay(new Date(e.date), selectedDate));
                  const dayTrades = dayEntries.filter(e => e.entryType !== 'thought' && e.entryType !== 'dayoff');
                  const dayThoughts = dayEntries.filter(e => e.entryType === 'thought');
                  const dayOff = dayEntries.find(e => e.entryType === 'dayoff');
                  
                  if (dayTrades.length === 0 && dayThoughts.length === 0 && !dayOff) {
                    return <div className="text-center py-20 opacity-40"><PieChart size={64} className={`mx-auto mb-4 ${theme.textMuted}`} /><p className={theme.textSec}>Sin operaciones este día</p></div>;
                  }
                  
                  return (
                    <>
                      {/* Day Off Indicator */}
                      {dayOff && (
                        <div className={`${theme.bgCard} p-3 sm:p-4 rounded-lg sm:rounded-xl border ${theme.border} flex items-center gap-3 mb-4`}>
                          <CalendarX size={24} className={`${theme.accentText}`} />
                          <div className="flex-1">
                            <div className={`text-lg font-bold ${theme.textMain}`}>DAY OFF</div>
                            <div className={`text-xs ${theme.textMuted}`}>Día libre</div>
                          </div>
                          <button onClick={(e) => { e.stopPropagation(); handleToggleDayOff(); }} className={`${theme.textSec} hover:text-rose-500 transition-colors`}><Trash2 size={16} /></button>
                        </div>
                      )}
                      
                      {/* Trading Entries */}
                      {dayTrades.length > 0 && (
                        <>
                          <div className={`text-xs ${theme.textMuted} uppercase font-bold tracking-wider mb-2 px-1`}>Operaciones</div>
                          {dayTrades.map(entry => (
                            <div key={entry.id} onClick={() => { handleViewEntry(entry); setShowSidebar(false); }} className={`${theme.bgCard} p-2.5 sm:p-3 rounded-lg sm:rounded-xl border ${theme.border} flex flex-col gap-1.5 sm:gap-2 group hover:${theme.borderSec} transition-all cursor-pointer`}>
                              <div className="flex justify-between items-start gap-2">
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center gap-2 mb-1 flex-wrap"><span className={`text-[10px] font-bold px-2 py-1 rounded uppercase shrink-0 ${entry.type === 'BUY' ? 'bg-blue-500/20 text-blue-400' : 'bg-orange-500/20 text-orange-400'}`}>{entry.type}</span><span className={`font-bold ${theme.textMain} text-base sm:text-lg truncate`}>{entry.pair}</span>{entry.screenshotUrl && (<a href={entry.screenshotUrl} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()} className={`ml-1 p-1 rounded hover:${theme.bgSec} ${theme.textMuted} hover:${theme.accentText} transition-colors shrink-0`} title="Ver Captura"><ExternalLink size={12} /></a>)}</div>
                                  <div className={`text-xs ${theme.textMuted} font-medium flex items-center gap-2`}><Target size={12} /> R:R {entry.rr}</div>
                                </div>
                                <div className="text-right shrink-0"><div className={`font-mono text-base sm:text-lg font-bold ${entry.pnl >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>{entry.pnl >= 0 ? '+' : ''}{parseFloat(entry.pnl).toFixed(2)}$</div><div className="flex gap-2 justify-end mt-1 sm:mt-2"><button onClick={(e) => { e.stopPropagation(); handleEditEntry(entry); setShowSidebar(false); }} title="Editar" className={`${theme.textSec} hover:${theme.accentText} transition-colors opacity-100 sm:opacity-0 sm:group-hover:opacity-100`}><Edit2 size={14} /></button><button onClick={(e) => { e.stopPropagation(); handleDeleteEntry(entry.id); }} title="Eliminar" className={`${theme.textSec} hover:text-rose-500 transition-colors opacity-100 sm:opacity-0 sm:group-hover:opacity-100`}><Trash2 size={14} /></button></div></div>
                              </div>
                              {entry.notes && (<div className={`text-xs ${theme.textMuted} italic border-t ${theme.borderSec} pt-1.5 mt-1 flex gap-1.5 items-start`}><MessageSquare size={11} className="mt-0.5 opacity-50 shrink-0" /><span className="line-clamp-2 sm:hover:line-clamp-none transition-all">{entry.notes}</span></div>)}
                            </div>
                          ))}
                        </>
                      )}
                      
                      {/* Thoughts */}
                      {dayThoughts.length > 0 && (
                        <>
                          <div className={`text-xs ${theme.textMuted} uppercase font-bold tracking-wider mb-2 px-1 mt-4`}>Pensamientos</div>
                          {dayThoughts.map(thought => (
                            <div key={thought.id} className={`${theme.bgCard} p-2.5 sm:p-3 rounded-lg sm:rounded-xl border ${theme.border} flex flex-col gap-1.5 sm:gap-2 group hover:${theme.borderSec} transition-all`}>
                              <div className="flex justify-between items-start gap-2">
                                <div className="flex-1 min-w-0 flex items-start gap-2">
                                  <Brain size={16} className={`${theme.accentText} mt-0.5 shrink-0`} />
                                  <div className="flex-1">
                                    {thought.message && (
                                      <div className={`text-sm ${theme.textMain} mb-2`}>{thought.message}</div>
                                    )}
                                    {thought.tradingViewUrl && (
                                      <a href={thought.tradingViewUrl} target="_blank" rel="noopener noreferrer" className={`text-xs ${theme.accentText} hover:underline flex items-center gap-1`}>
                                        <ExternalLink size={12} /> Ver en TradingView
                                      </a>
                                    )}
                                  </div>
                                </div>
                                <div className="flex gap-1 shrink-0">
                                  <button onClick={(e) => { e.stopPropagation(); handleEditThought(thought); }} className={`${theme.textSec} hover:${theme.accentText} transition-colors opacity-100 sm:opacity-0 sm:group-hover:opacity-100`}><Edit2 size={14} /></button>
                                  <button onClick={(e) => { e.stopPropagation(); handleDeleteThought(thought.id); }} className={`${theme.textSec} hover:text-rose-500 transition-colors opacity-100 sm:opacity-0 sm:group-hover:opacity-100`}><Trash2 size={14} /></button>
                                </div>
                              </div>
                            </div>
                          ))}
                        </>
                      )}
                    </>
                  );
                })()}
              </div>
              <div className={`shrink-0 p-2 sm:p-3 ${theme.bgCard} border-t ${theme.border} space-y-1.5`}>
                <Button onClick={() => { setEntryFormErrors({ pair: false, rr: false, pnl: false }); setIsAddEntryModalOpen(true); setShowSidebar(false); }} className="w-full py-2 text-sm" theme={theme}><Plus size={16} /> Añadir Nueva Entrada</Button>
                <div className="grid grid-cols-2 gap-1.5">
                  <Button onClick={() => { setIsAddThoughtModalOpen(true); setShowSidebar(false); }} variant="ghost" size="sm" className="py-1.5 text-xs" theme={theme}><Brain size={14} /> Pensamiento</Button>
                  <Button onClick={handleToggleDayOff} variant="ghost" size="sm" className={`py-1.5 text-xs ${(() => {
                    const dayEntries = entries.filter(e => isSameDay(new Date(e.date), selectedDate));
                    const isDayOff = dayEntries.some(e => e.entryType === 'dayoff');
                    return isDayOff ? 'bg-orange-500/20 text-orange-400 hover:bg-orange-500/30' : '';
                  })()}`} theme={theme}><CalendarX size={14} /> {(() => {
                    const dayEntries = entries.filter(e => isSameDay(new Date(e.date), selectedDate));
                    const isDayOff = dayEntries.some(e => e.entryType === 'dayoff');
                    return isDayOff ? 'Quitar Day Off' : 'Day Off';
                  })()}</Button>
                </div>
              </div>
            </div>
          ) : (
            <div className={`flex flex-col h-full relative transition-all duration-300 ${isDragging && !showMetricsView ? `${theme.bgCard50} border-2 ${theme.accentBorder} border-dashed` : theme.bgSec}`} onDragOver={!showMetricsView ? handleDragOver : undefined} onDragLeave={!showMetricsView ? handleDragLeave : undefined} onDrop={!showMetricsView ? handleDrop : undefined}>
               <div className={`p-3 sm:p-4 border-b ${theme.borderSec} flex justify-between items-center ${theme.bgSec} sticky top-0 z-10`}>
                 <div className="flex items-center gap-2 sm:gap-3">
                   {/* Mobile: Back button */}
                   <button
                     onClick={() => setShowSidebar(false)}
                     className={`sm:hidden p-1.5 ${theme.bgCard} rounded-lg border ${theme.border} ${theme.textMain} hover:${theme.bgSec} active:scale-95 transition-all`}
                     title="Volver"
                     aria-label="Volver"
                   >
                     <ArrowLeft size={18} />
                   </button>
                   <h3 className={`text-sm font-bold ${theme.textSec} uppercase tracking-wider flex items-center gap-2`}>
                     {showMetricsView ? (
                       <>
                         <BarChart3 size={16} className={theme.accentText} /> Métricas
                       </>
                     ) : (
                       <>
                         <ImageIcon size={16} className={theme.accentText} /> Vision Board
                       </>
                     )}
                   </h3>
                   {/* Toggle button */}
                   <button
                     onClick={() => setShowMetricsView(!showMetricsView)}
                     className={`p-1.5 rounded-lg transition-all ${theme.bgCard} ${theme.border} border ${theme.textSec} hover:${theme.accentBg} hover:text-white`}
                     title={showMetricsView ? "Ver Vision Board" : "Ver Métricas"}
                   >
                     {showMetricsView ? <ImageIcon size={14} /> : <BarChart3 size={14} />}
                   </button>
                   {!showMetricsView && motivationalImages.length >= 3 && (
                     <>
                       <button
                         onClick={toggleSlideshow}
                         className={`p-1.5 rounded-lg transition-all ${isSlideshowActive ? theme.accentBg : theme.bgCard} ${theme.border} border ${isSlideshowActive ? 'text-white' : theme.textSec} hover:${theme.accentBg} hover:text-white`}
                         title={isSlideshowActive ? "Pausar Slideshow" : "Iniciar Slideshow"}
                       >
                         {isSlideshowActive ? <Pause size={14} /> : <Play size={14} />}
                       </button>
                       <button
                         onClick={() => setShowVisionBoardConfig(true)}
                         className={`p-1.5 rounded-lg transition-all ${theme.bgCard} ${theme.border} border ${theme.textSec} hover:${theme.accentBg} hover:text-white`}
                         title="Configuración del Vision Board"
                       >
                         <Settings size={14} />
                       </button>
                     </>
                   )}
                 </div>
                 {!showMetricsView && (
                   <div className={`text-[10px] font-bold ${theme.textMuted} ${theme.bgCard} px-2 py-1 rounded`}>{motivationalImages.length} Ítems</div>
                 )}
               </div>
               {showMetricsView ? (
                 <MetricsView 
                   metrics={metrics} 
                   theme={theme} 
                   accountBalance={accountBalance}
                   showMetricsAsPercentage={showMetricsAsPercentage}
                   chartType={chartType}
                   onChartTypeChange={setChartType}
                   currentDate={currentDate}
                 />
               ) : (
                 <>
                   <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-3 sm:space-y-4">
                     {motivationalImages.length === 0 ? (
                       <div className={`h-full flex flex-col items-center justify-center text-center ${theme.textMuted} opacity-60 pointer-events-none`}>
                         <UploadCloud size={48} className="mb-4" />
                         <p className="text-sm font-medium mb-1">Arrastra tus imágenes aquí</p>
                         <p className="text-xs max-w-[200px]">Crea tu tablero de motivación.</p>
                       </div>
                     ) : isSlideshowActive && motivationalImages.length >= 3 ? (
                       <div className="flex flex-col h-full min-h-0">
                         <div className={`relative flex-1 min-h-[400px] rounded-xl overflow-hidden border ${theme.border} ${theme.bgCard} group`}>
                           {motivationalImages.map((img, idx) => (
                             <img
                               key={img.id}
                               src={img.src}
                               alt={`Motivation ${idx + 1}`}
                               className={`absolute inset-0 w-full h-full object-cover ${
                                 slideshowAnimation === 'smooth' 
                                   ? `transition-opacity duration-700 ${idx === slideshowIndex ? 'opacity-100 z-10' : 'opacity-0 z-0'}`
                                   : `${idx === slideshowIndex ? 'opacity-100 z-10' : 'opacity-0 z-0'}`
                               }`}
                               onError={(e) => {
                                 console.error('Failed to load image:', img.src?.substring(0, 50) + '...');
                                 // Image src is already set, browser will show broken image icon
                               }}
                             />
                           ))}
                           <button
                             onClick={(e) => handleDeleteImage(motivationalImages[slideshowIndex]?.id, e)}
                             className="absolute top-2 right-2 bg-black/50 hover:bg-red-600 text-white p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-all backdrop-blur-sm z-20"
                           >
                             <X size={14} />
                           </button>
                           <button
                             onClick={handleSlideshowPrev}
                             className={`absolute left-2 top-1/2 -translate-y-1/2 ${theme.bgCard} ${theme.border} border p-2 rounded-full ${theme.textMain} hover:${theme.accentBg} hover:text-white transition-all opacity-0 group-hover:opacity-100 z-20`}
                           >
                             <ChevronLeft size={18} />
                           </button>
                           <button
                             onClick={handleSlideshowNext}
                             className={`absolute right-2 top-1/2 -translate-y-1/2 ${theme.bgCard} ${theme.border} border p-2 rounded-full ${theme.textMain} hover:${theme.accentBg} hover:text-white transition-all opacity-0 group-hover:opacity-100 z-20`}
                           >
                             <ChevronRight size={18} />
                           </button>
                           <div className={`absolute bottom-4 left-1/2 -translate-x-1/2 ${theme.bgCard}/80 backdrop-blur-sm px-3 py-1.5 rounded-full border ${theme.border} opacity-0 group-hover:opacity-100 transition-opacity z-20`}>
                             <span className={`text-xs font-bold ${theme.textMain}`}>
                               {slideshowIndex + 1} / {motivationalImages.length}
                             </span>
                           </div>
                         </div>
                       </div>
                     ) : (
                       <div className="grid grid-cols-1 gap-4">
                         {motivationalImages.map((img) => (
                           <div key={img.id} className={`group relative rounded-xl overflow-hidden shadow-lg border ${theme.border} ${theme.bgCard}`}>
                             <img 
                               src={img.src} 
                               alt="Motivation" 
                               className="w-full h-auto object-cover hover:scale-105 transition-transform duration-500" 
                               onError={(e) => {
                                 console.error('Failed to load image:', img.src?.substring(0, 50) + '...');
                                 // Image src is already set, browser will show broken image icon
                               }}
                             />
                             <button onClick={(e) => handleDeleteImage(img.id, e)} className="absolute top-2 right-2 bg-black/50 hover:bg-red-600 text-white p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-all backdrop-blur-sm">
                               <X size={14} />
                             </button>
                           </div>
                         ))}
                       </div>
                     )}
                   </div>
                   <div className={`p-3 sm:p-4 ${theme.bgSec} border-t ${theme.borderSec} text-center`}><p className={`text-xs ${theme.textMuted} flex items-center justify-center gap-2`}><MousePointerClick size={12} /> Selecciona un día para ver detalles</p></div>
                   {isDragging && (<div className={`absolute inset-0 ${theme.bgSec} bg-opacity-90 backdrop-blur-sm flex items-center justify-center z-50 border-2 ${theme.accentBorder} border-dashed rounded-lg m-2 pointer-events-none`}><div className={`text-center ${theme.accentText} animate-bounce`}><UploadCloud size={64} className="mx-auto mb-2" /><h3 className="text-2xl font-bold">Soltar Imagen</h3></div></div>)}
                 </>
               )}
            </div>
          )}
        </div>
      </main>
    </div>
    </>
  );
}