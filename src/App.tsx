// 2026 Maaş ve Bordro Hesaplama Uygulaması
import { useState, useEffect, useMemo, useRef } from "react";
import {
  Plus,
  Minus,
  Trash2,
  History,
  Calculator,
  ChartBar,
  Calendar,
  Info,
  Moon,
  Sun,
  TrendingUp,
  Download,
  ArrowLeft,
  Users,
  Briefcase,
  Percent,
  Settings2,
  Lock,
  Copy,
  Check,
  Gift,
  Shield,
  Baby,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Printer,
  Receipt,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { MonthInput, SalaryResult, CalculationHistory } from "./types";
import { calculateYear } from "./lib/salaryLogic";
import { formatCurrency, cn } from "./lib/utils";
import { AdminModal } from "./components/AdminModal";
import {
  recordVisit,
  recordModelChoice,
  recordCalculationEvent,
  recordExportEvent,
} from "./lib/analytics";
import {
  APP_VERSION,
  CHANGELOG,
  SEEN_VERSION_STORAGE_KEY,
} from "./lib/version";

// --- Sub-components ---

const InputField = ({
  label,
  value,
  onChange,
  prefix = "₺",
  suffix = "",
  readOnly = false,
  isHighlight = false,
}: {
  label: string;
  value: number;
  onChange?: (val: number) => void;
  prefix?: string;
  suffix?: string;
  readOnly?: boolean;
  isHighlight?: boolean;
}) => (
  <div className={cn("group relative", isHighlight && "ring-2 ring-blue-500/35 rounded-2xl bg-blue-50/70 dark:bg-blue-950/30 p-1.5 -m-1.5")}>
    <div className="flex justify-between items-center gap-1 mb-1.5 px-1">
      <label className={cn("text-[10.5px] font-black uppercase tracking-wide whitespace-nowrap leading-none", isHighlight ? "text-blue-700 dark:text-blue-300" : "text-blue-700 dark:text-blue-400")}>
        {label}
      </label>
      {suffix && (
        <span className="text-[10px] font-bold text-slate-600 dark:text-slate-300 uppercase whitespace-nowrap leading-none">
          {suffix}
        </span>
      )}
    </div>
    <div className="relative">
      {prefix && (
        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400 font-bold text-[12px]">
          {prefix}
        </span>
      )}
      <input
        type="number"
        value={value === 0 ? "" : value}
        onChange={(e) =>
          onChange?.(e.target.value === "" ? 0 : Number(e.target.value))
        }
        readOnly={readOnly}
        className={cn(
          "w-full py-2 rounded-xl transition-all outline-none font-bold text-sm tracking-tight border tabular-nums",
          prefix ? "pl-8" : "pl-3.5",
          "pr-3.5",
          readOnly
            ? "bg-slate-100 dark:bg-white/5 border-[#E2E8F0] dark:border-white/10 text-slate-500 cursor-not-allowed"
            : "bg-white dark:bg-slate-900 border-[#E2E8F0] dark:border-white/10 text-slate-900 dark:text-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15",
        )}
      />
    </div>
  </div>
);

const ToggleField = ({
  label,
  value,
  onChange,
  compact = false,
}: {
  label: string;
  value: boolean;
  onChange: (v: boolean) => void;
  compact?: boolean;
}) => (
  <div className={cn(
    "flex items-center justify-between bg-white dark:bg-slate-900 rounded-full border border-[#E2E8F0] dark:border-white/10 group hover:border-blue-500/40 transition-all",
    compact ? "p-1.5 px-3.5" : "p-2 px-4"
  )}>
    <label className={cn(
      "font-black text-slate-800 dark:text-slate-200 uppercase tracking-wider pr-2",
      compact ? "text-[10px]" : "text-[11px]"
    )}>
      {label}
    </label>
    <button
      type="button"
      onClick={() => onChange(!value)}
      className={cn(
        "relative w-11 h-6 rounded-full transition-all duration-300 flex items-center px-0.5 shrink-0 cursor-pointer border",
        value
          ? "bg-blue-600 border-blue-700 shadow-xs shadow-blue-500/25"
          : "bg-slate-300 border-slate-400/80 dark:bg-slate-700 dark:border-slate-500/70 shadow-inner",
      )}
    >
      <motion.div
        animate={{ x: value ? 18 : 0 }}
        transition={{ type: "spring", stiffness: 500, damping: 30 }}
        className="w-5 h-5 rounded-full bg-white border border-slate-300/70 dark:border-transparent shadow-sm"
      />
    </button>
  </div>
);

const SegmentedControl = ({
  label,
  options,
  value,
  onChange,
  compact = false,
}: {
  label: string;
  options: { label: string; value: any }[];
  value: any;
  onChange: (v: any) => void;
  compact?: boolean;
}) => (
  <div className={cn("space-y-1.5", compact && "space-y-1")}>
    <label className={cn("font-black text-blue-700 dark:text-blue-400 uppercase tracking-widest px-2.5", compact ? "text-[10px]" : "text-[11px]")}>
      {label}
    </label>
    <div className="flex p-1 bg-slate-100 dark:bg-slate-800/60 rounded-full border border-[#E2E8F0] dark:border-white/10">
      {options.map((opt) => {
        const isActive = value === opt.value;
        return (
          <button
            key={String(opt.value)}
            type="button"
            onClick={() => onChange(opt.value)}
            className={cn(
              "flex-1 text-[10px] font-black uppercase tracking-wider rounded-full transition-all py-1.5 cursor-pointer",
              isActive
                ? "bg-blue-600 text-white dark:bg-blue-500 dark:text-white shadow-xs font-black"
                : "text-slate-600 hover:text-blue-600 dark:text-slate-300 dark:hover:text-blue-400 font-bold hover:bg-white/70 dark:hover:bg-slate-700/40",
            )}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  </div>
);

const ResultRowMini = ({
  label,
  value,
  isAccent = false,
}: {
  label: string;
  value: number;
  isAccent?: boolean;
}) => (
  <div className="flex items-center justify-between py-3 transition-colors border-b border-[#E2E8F0] dark:border-white/5">
    <span
      className={cn(
        "text-[12px] font-black uppercase tracking-widest",
        isAccent
          ? "text-indigo-600 dark:text-indigo-400"
          : "text-slate-800 dark:text-slate-300",
      )}
    >
      {label}
    </span>
    <span
      className={cn(
        "text-[14px] font-mono font-black tabular-nums",
        isAccent
          ? "text-indigo-600 dark:text-indigo-400"
          : "text-rose-600 dark:text-rose-400",
      )}
    >
      {isAccent ? "+" : "-"}
      {formatCurrency(value)}
    </span>
  </div>
);

// --- Main App ---

const initialMonthsStatic: MonthInput[] = Array(12)
  .fill(0)
  .map((_, i) => ({
    baseGross: 0,
    shiftDays: 0,
    bonusDays: [2, 4, 6, 8, 10, 11].includes(i) ? (i === 11 ? 12 : 20) : 0,
    holidayWorkHours: 0,
    nationalHolidayDays: 0,
    isMarried: false,
    spouseWorks: false,
    childCount: 0,
    bysManuel: 0,
    holidayBonusGross: 0,
    hasShuttle: false,
    shuttleDays: 21,
    isDernekMember: false,
    isUnionMember: false,
    istanbulTazminati: 0,
    hasIstanbulTazminati: true,
    hasBes: false,
    extraBenefitDeduction: 0,
    cumulativeTaxBaseOverride: undefined,
    yemekGun: 21,
    familyAllowanceGrossOverride: undefined,
    childAllowanceGrossOverride: undefined,
  }));

const safeLocalStorage = {
  getItem: (key: string) => {
    try {
      return localStorage.getItem(key);
    } catch (e) {
      console.warn("localStorage is not available", e);
      return null;
    }
  },
  setItem: (key: string, value: string) => {
    try {
      localStorage.setItem(key, value);
    } catch (e) {
      console.warn("localStorage is not available", e);
    }
  },
  removeItem: (key: string) => {
    try {
      localStorage.removeItem(key);
    } catch (e) {
      console.warn("localStorage is not available", e);
    }
  },
};

const generateId = () => {
  try {
    return crypto.randomUUID();
  } catch (e) {
    return Math.random().toString(36).substring(2) + Date.now().toString(36);
  }
};

export default function App() {
  const [isDarkMode, setIsDarkMode] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<"calculator" | "history">(
    "calculator",
  );
  const [activeMonth, setActiveMonth] = useState<number>(() =>
    new Date().getMonth(),
  );
  const [showPrivacyNotice, setShowPrivacyNotice] = useState(
    () => safeLocalStorage.getItem("salary_privacy_dismissed_v1") !== "true",
  );
  const [showSuggestionBox, setShowSuggestionBox] = useState(
    () => safeLocalStorage.getItem("salary_suggestion_dismissed_v1") !== "true",
  );

  const dismissPrivacyNotice = () => {
    setShowPrivacyNotice(false);
    safeLocalStorage.setItem("salary_privacy_dismissed_v1", "true");
  };

  const dismissSuggestionBox = () => {
    setShowSuggestionBox(false);
    safeLocalStorage.setItem("salary_suggestion_dismissed_v1", "true");
  };
  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);
  const [isChangelogOpen, setIsChangelogOpen] = useState(
    () => safeLocalStorage.getItem(SEEN_VERSION_STORAGE_KEY) !== APP_VERSION,
  );
  const activeChangelog = useMemo(
    () => CHANGELOG.find((entry) => entry.version === APP_VERSION) || CHANGELOG[0],
    [],
  );
  const dismissChangelogModal = () => {
    safeLocalStorage.setItem(SEEN_VERSION_STORAGE_KEY, APP_VERSION);
    setIsChangelogOpen(false);
  };
  const [isMonthMenuOpen, setIsMonthMenuOpen] = useState(false);
  const [showAppliedFeedback, setShowAppliedFeedback] = useState(false);
  const [showChildCount, setShowChildCount] = useState(false);

  // Gizli Yönetici Girişi Kısayolları (Kullanıcılar Şüphelenmesin Diye Buton Yoktur)
  const secretClickCountRef = useRef(0);
  const secretClickTimeRef = useRef(0);

  const handleSecretAuthorClick = () => {
    const now = Date.now();
    if (now - secretClickTimeRef.current > 1500) {
      secretClickCountRef.current = 1;
    } else {
      secretClickCountRef.current += 1;
      if (secretClickCountRef.current >= 3) {
        setIsAdminModalOpen(true);
        secretClickCountRef.current = 0;
      }
    }
    secretClickTimeRef.current = now;
  };

  // Sayfaya ilk girişte ziyaret kaydını başlat ve gizli kısayolları dinle
  useEffect(() => {
    recordVisit("Siteye Giriş Yapıldı");

    // Gizli Klavye Kısayolu: Alt + A veya Ctrl + Shift + A
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        (e.altKey && (e.key === "a" || e.key === "A" || e.key === "å")) ||
        (e.ctrlKey && e.shiftKey && (e.key === "a" || e.key === "A"))
      ) {
        e.preventDefault();
        setIsAdminModalOpen((prev) => !prev);
      }
    };

    // Gizli URL Hash/Search kontrolü: #admin veya ?admin
    const checkUrlAdmin = () => {
      if (
        window.location.hash.toLowerCase() === "#admin" ||
        window.location.search.toLowerCase().includes("admin")
      ) {
        setIsAdminModalOpen(true);
      }
    };

    checkUrlAdmin();
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("hashchange", checkUrlAdmin);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("hashchange", checkUrlAdmin);
    };
  }, []);

  const initialLoadRef = useRef<{
    data: MonthInput[];
    type: "shift" | "non-shift" | "shift-non-union" | null;
  } | null>(null);

  if (initialLoadRef.current === null) {
    const rawType = safeLocalStorage.getItem("salary_worker_type_v3");
    const resolvedType: "shift" | "non-shift" | "shift-non-union" | null =
      rawType === "shift" || rawType === "non-shift" || rawType === "shift-non-union"
        ? rawType
        : null;
    const savedData = safeLocalStorage.getItem("salary_calculator_data_v3");
    const schemaVer = safeLocalStorage.getItem("salary_schema_version_v3");
    const needsUnionFix = schemaVer !== "2.7.2";

    let loadedData: MonthInput[] | null = null;
    if (savedData) {
      try {
        const parsedData = JSON.parse(savedData);
        if (Array.isArray(parsedData) && parsedData.length === 12) {
          loadedData = parsedData.map((m: MonthInput, i: number) => {
            const stdBonus =
              (resolvedType === "shift" || resolvedType === "non-shift") &&
              [2, 4, 6, 8, 10, 11].includes(i)
                ? i === 11
                  ? 12
                  : 20
                : 0;
            let unionFlag = Boolean(m.isUnionMember);
            if (needsUnionFix && resolvedType === "shift") {
              unionFlag = true;
            }
            return {
              ...initialMonthsStatic[i],
              ...m,
              shiftDays: resolvedType === "non-shift" ? 0 : m.shiftDays,
              shiftHours: resolvedType === "non-shift" ? undefined : m.shiftHours,
              holidayWorkHours: resolvedType === "shift" ? m.holidayWorkHours : 0,
              nationalHolidayDays: resolvedType === "shift" ? (m.nationalHolidayDays || 0) : 0,
              holidayBonusGross: resolvedType === "shift-non-union" ? 0 : m.holidayBonusGross,
              bonusDays: resolvedType === "shift-non-union"
                ? 0
                : (m.bonusDays === undefined ? stdBonus : m.bonusDays),
              hasShuttle: resolvedType === "non-shift" ? true : m.hasShuttle,
              hasIstanbulTazminati: true,
              cumulativeTaxBaseOverride: undefined,
              hasBes: false,
              isDernekMember: resolvedType === "shift-non-union" ? false : Boolean(m.isDernekMember),
              isUnionMember: resolvedType === "shift-non-union" ? false : unionFlag,
              workerType: resolvedType || undefined,
            };
          });
        }
      } catch (e) {
        console.error("Error loading persisted data", e);
      }
    }

    if (needsUnionFix) {
      safeLocalStorage.setItem("salary_schema_version_v3", "2.7.2");
      if (loadedData) {
        safeLocalStorage.setItem("salary_calculator_data_v3", JSON.stringify(loadedData));
      }
    }

    if (!loadedData) {
      loadedData = initialMonthsStatic.map((m, i) => ({
        ...m,
        bonusDays:
          (resolvedType === "shift" || resolvedType === "non-shift") &&
          [2, 4, 6, 8, 10, 11].includes(i)
            ? i === 11
              ? 12
              : 20
            : 0,
        isUnionMember: resolvedType === "shift" || resolvedType === "non-shift",
      }));
    }

    initialLoadRef.current = { data: loadedData, type: resolvedType };
  }

  const [workerType, setWorkerType] = useState<"shift" | "non-shift" | "shift-non-union" | null>(
    () => initialLoadRef.current?.type ?? null,
  );

  const [showDetailedPayroll, setShowDetailedPayroll] = useState(false);

  const [monthsData, setMonthsData] = useState<MonthInput[]>(
    () => initialLoadRef.current?.data ?? initialMonthsStatic,
  );

  const results = useMemo<SalaryResult[]>(
    () => calculateYear(monthsData, workerType),
    [monthsData, workerType],
  );

  const [history, setHistory] = useState<CalculationHistory[]>(() => {
    const savedHistory = safeLocalStorage.getItem("salary_history_v3");
    if (savedHistory) {
      try {
        return JSON.parse(savedHistory);
      } catch (e) {
        console.error("Error loading history", e);
      }
    }
    return [];
  });

  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleCopy = (key: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const initialMonths = initialMonthsStatic;

  // Persist monthsData and workerType whenever they change
  useEffect(() => {
    safeLocalStorage.setItem(
      "salary_calculator_data_v3",
      JSON.stringify(monthsData),
    );
    if (workerType) {
      safeLocalStorage.setItem("salary_worker_type_v3", workerType);
    } else {
      safeLocalStorage.removeItem("salary_worker_type_v3");
    }
  }, [monthsData, workerType]);

  // Persist theme whenever it changes
  useEffect(() => {
    safeLocalStorage.setItem("salary_theme_v3", isDarkMode ? "dark" : "light");
  }, [isDarkMode]);

  useEffect(() => {
    (window as any).MaasAppInitialized = true;
  }, []);

  const shortMonths = [
    "Ocak",
    "Şubat",
    "Mart",
    "Nisan",
    "Mayıs",
    "Haziran",
    "Temmuz",
    "Ağustos",
    "Eylül",
    "Ekim",
    "Kasım",
    "Aralık",
  ];

  const activeResult = results[activeMonth];
  const activeYemekDays =
    workerType === "non-shift"
      ? 21
      : workerType === "shift"
        ? (monthsData[activeMonth]?.shiftDays || 0) +
          (monthsData[activeMonth]?.holidayWorkHours || 0) +
          (monthsData[activeMonth]?.nationalHolidayDays || 0)
        : (monthsData[activeMonth]?.shiftDays || 0);
  const activeYemekAmount =
    monthsData[activeMonth]?.baseGross > 0 ? activeYemekDays * 550 : 0;
  const activeOtherDeductions = Number(
    Math.max(0, activeResult.privateDeductions - activeYemekAmount).toFixed(2),
  );

  const chartData = useMemo(() => {
    return results.map((r, i) => {
      const mInput = monthsData[i];
      const mealDays = workerType === "non-shift"
        ? 21
        : workerType === "shift"
          ? (mInput?.shiftDays || 0) + (mInput?.holidayWorkHours || 0) + (mInput?.nationalHolidayDays || 0)
          : (mInput?.shiftDays || 0);
      const mealValue = mInput && mInput.baseGross > 0 ? mealDays * 550 : 0;
      return {
        name: shortMonths[i],
        net: r.netPaid,
        yemek: mealValue,
        toplam: r.netPaid + mealValue,
      };
    });
  }, [results, monthsData, workerType]);

  const handleWorkerTypeSelect = (type: "shift" | "non-shift" | "shift-non-union") => {
    setWorkerType(type);
    recordModelChoice(type);

    if (type === "non-shift") {
      setMonthsData((prev) =>
        prev.map((m, i) => ({
          ...m,
          hasShuttle: true, // Sabit servisi var
          shiftDays: 0,
          shiftHours: undefined,
          holidayWorkHours: 0,
          nationalHolidayDays: 0,
          yemekGun: 21, // Sabit ortalama 21 gün yemek
          bonusDays: [2, 4, 6, 8, 10, 11].includes(i) ? (i === 11 ? 12 : 20) : 0,
          isUnionMember: true,
          workerType: type,
        })),
      );
    } else {
      setMonthsData((prev) =>
        prev.map((m, i) => {
          let defaultBonus = 0;
          if (type === "shift" && [2, 4, 6, 8, 10, 11].includes(i)) {
            defaultBonus = i === 11 ? 12 : 20;
          }
          return {
            ...m,
            holidayWorkHours: type === "shift" ? m.holidayWorkHours : 0,
            nationalHolidayDays: type === "shift" ? (m.nationalHolidayDays || 0) : 0,
            holidayBonusGross: type === "shift-non-union" ? 0 : m.holidayBonusGross,
            bonusDays: defaultBonus,
            isDernekMember: type === "shift-non-union" ? false : m.isDernekMember,
            isUnionMember: type === "shift",
            workerType: type,
          };
        }),
      );
    }
  };

  const updateMonth = (index: number, field: keyof MonthInput, val: any) => {
    setMonthsData((prev) => {
      const nw = [...prev];
      nw[index] = {
        ...nw[index],
        [field]: val,
        workerType: workerType || undefined,
      };
      return nw;
    });
  };

  const saveToHistory = () => {
    if (!activeResult || activeResult.totalGross === 0) return;
    recordCalculationEvent();
    const newEntry: CalculationHistory = {
      ...activeResult,
      id: generateId(),
      date: `${shortMonths[activeMonth]} 2026`,
      input: { ...monthsData[activeMonth] },
    };
    const updated = [newEntry, ...history];
    setHistory(updated);
    safeLocalStorage.setItem("salary_history_v3", JSON.stringify(updated));
    setActiveTab("history");
  };

  const deleteHistory = (id: string) => {
    const updated = history.filter((h) => h.id !== id);
    setHistory(updated);
    safeLocalStorage.setItem("salary_history_v3", JSON.stringify(updated));
  };

  const exportToPDF = () => {
    try {
      recordExportEvent();
      const doc = new jsPDF();

      doc.setFontSize(16);
      doc.text("2026 Maas Hesaplama Ozeti", 14, 15);

      const cleanCurrency = (val: number) => {
        return formatCurrency(val).replace("₺", "").trim() + " TL";
      };

      const tableData = results.map((r, i) => [
        shortMonths[i],
        cleanCurrency(r.totalGross),
        cleanCurrency(r.sgkEmployee + r.unemploymentEmployee),
        cleanCurrency(r.finalIncomeTax),
        cleanCurrency(r.finalStampTax),
        cleanCurrency(r.netPaid),
      ]);

      autoTable(doc, {
        startY: 25,
        head: [["Ay", "Brut", "SGK", "GV", "DV", "Net"]],
        body: tableData,
        theme: "grid",
        headStyles: {
          fillColor: [37, 99, 235],
          textColor: [255, 255, 255],
          fontStyle: "bold",
        },
        styles: { fontSize: 9, cellPadding: 3 },
        columnStyles: {
          0: { cellWidth: 20 },
          1: { halign: "right" },
          2: { halign: "right" },
          3: { halign: "right" },
          4: { halign: "right" },
          5: { halign: "right" },
        },
      });

      const totalNet = results.reduce((acc, r) => acc + r.netPaid, 0);
      const totalYemek = results.reduce((acc, r, i) => {
        const mInput = monthsData[i];
        if (!mInput || mInput.baseGross === 0) return acc;
        const mealDays = workerType === "non-shift"
          ? 21
          : workerType === "shift"
            ? ((mInput.shiftDays || 0) + (mInput.holidayWorkHours || 0) + (mInput.nationalHolidayDays || 0))
            : (mInput.shiftDays || 0);
        return (
          acc + mealDays * 550
        );
      }, 0);
      const totalPackage = totalNet + totalYemek;
      const avgNet = totalNet / 12;
      const avgPackage = totalPackage / 12;

      const lastTable = (doc as any).lastAutoTable;
      const finalY = lastTable ? lastTable.finalY : 150;

      doc.setFontSize(11);
      doc.setFont("helvetica", "bold");
      doc.text(`Toplam Net Maas: ${cleanCurrency(totalNet)}`, 14, finalY + 10);
      doc.text(
        `Toplam Yemek Ucreti: ${cleanCurrency(totalYemek)}`,
        14,
        finalY + 18,
      );
      doc.text(
        `Toplam Net + Yemek: ${cleanCurrency(totalPackage)}`,
        14,
        finalY + 26,
      );
      doc.text(
        `Ortalama Aylik Net Maas: ${cleanCurrency(avgNet)}`,
        14,
        finalY + 34,
      );
      doc.text(
        `Ortalama Aylik Toplam Paket: ${cleanCurrency(avgPackage)}`,
        14,
        finalY + 42,
      );

      doc.save("maas-analizi-2026.pdf");
    } catch (error) {
      console.error("PDF generation failed:", error);
      alert("PDF oluşturulurken bir hata oluştu. Lütfen tekrar deneyin.");
    }
  };

  const applyToAllMonths = () => {
    const activeData = monthsData[activeMonth];
    setMonthsData((prev) => {
      const nw = prev.map((m, i) => {
        let targetBonusDays = activeData.bonusDays;
        if (workerType === "shift" || workerType === "non-shift") {
          if (activeData.bonusDays === 20 || activeData.bonusDays === 12 || activeData.bonusDays === 0) {
            if ([2, 4, 6, 8, 10, 11].includes(i)) {
              targetBonusDays = i === 11 ? 12 : 20;
            } else {
              targetBonusDays = 0;
            }
          }
        } else {
          targetBonusDays = 0;
        }

        const targetBaseGross = (activeMonth < 8 && i >= 8 && (workerType === "shift" || workerType === "non-shift"))
          ? Number((activeData.baseGross * 1.08).toFixed(2))
          : activeData.baseGross;

        const isTis = workerType === "shift" || workerType === "non-shift";

        return {
          ...m,
          baseGross: targetBaseGross,
          shiftDays: activeData.shiftDays,
          bonusDays: targetBonusDays,
          holidayWorkHours: i === activeMonth ? activeData.holidayWorkHours : 0,
          nationalHolidayDays: i === activeMonth ? activeData.nationalHolidayDays : 0,
          isMarried: activeData.isMarried,
          spouseWorks: activeData.spouseWorks,
          childCount: activeData.childCount,
          bysManuel: activeData.bysManuel,
          holidayBonusGross: i === activeMonth ? activeData.holidayBonusGross : 0,
          hasHolidayBonus: i === activeMonth ? activeData.hasHolidayBonus : (isTis && (i === 2 || i === 4)),
          hasShuttle: activeData.hasShuttle,
          shuttleDays: activeData.shuttleDays,
          isDernekMember: activeData.isDernekMember,
          isUnionMember: activeData.isUnionMember,
          istanbulTazminati: activeData.istanbulTazminati,
          hasIstanbulTazminati: activeData.hasIstanbulTazminati,
          hasBes: activeData.hasBes,
          extraBenefitDeduction: activeData.extraBenefitDeduction || 0,
          cumulativeTaxBaseOverride: i === activeMonth ? activeData.cumulativeTaxBaseOverride : undefined,
          yemekGun: activeData.yemekGun,
          familyAllowanceGrossOverride: activeData.familyAllowanceGrossOverride,
          childAllowanceGrossOverride: activeData.childAllowanceGrossOverride,
        };
      });
      return nw;
    });
    
    // Trigger feedback effect
    setShowAppliedFeedback(true);
    setTimeout(() => {
      setShowAppliedFeedback(false);
    }, 2000);
  };

  const clearActiveMonth = () => {
    setMonthsData((prev) => {
      const nw = [...prev];
      const defaultBonus = (workerType === "shift" || workerType === "non-shift") && [2, 4, 6, 8, 10, 11].includes(activeMonth) ? (activeMonth === 11 ? 12 : 20) : 0;
      nw[activeMonth] = {
        baseGross: 0,
        shiftDays: 0,
        bonusDays: defaultBonus,
        holidayWorkHours: 0,
        nationalHolidayDays: 0,
        isMarried: false,
        spouseWorks: false,
        childCount: 0,
        bysManuel: 0,
        holidayBonusGross: 0,
        hasShuttle: workerType === "non-shift",
        shuttleDays: 21,
        isDernekMember: false,
        isUnionMember: workerType === "shift" || workerType === "non-shift",
        istanbulTazminati: 0,
        hasIstanbulTazminati: true,
        hasBes: false,
        extraBenefitDeduction: 0,
        cumulativeTaxBaseOverride: undefined,
        yemekGun: 21,
        familyAllowanceGrossOverride: undefined,
        childAllowanceGrossOverride: undefined,
        workerType: workerType || undefined,
      };
      return nw;
    });
  };

  const clearAllMonths = () => {
    safeLocalStorage.removeItem("salary_calculator_data_v3");
    const nw: MonthInput[] = Array(12)
      .fill(0)
      .map((_, i) => ({
        baseGross: 0,
        shiftDays: 0,
        bonusDays: (workerType === "shift" || workerType === "non-shift") && [2, 4, 6, 8, 10, 11].includes(i) ? (i === 11 ? 12 : 20) : 0,
        holidayWorkHours: 0,
        nationalHolidayDays: 0,
        isMarried: false,
        spouseWorks: false,
        childCount: 0,
        bysManuel: 0,
        holidayBonusGross: 0,
        hasHolidayBonus: false,
        hasShuttle: workerType === "non-shift",
        shuttleDays: 21,
        isDernekMember: false,
        isUnionMember: workerType === "shift" || workerType === "non-shift",
        istanbulTazminati: 0,
        hasIstanbulTazminati: true,
        hasBes: false,
        extraBenefitDeduction: 0,
        cumulativeTaxBaseOverride: undefined,
        yemekGun: 21,
        familyAllowanceGrossOverride: undefined,
        childAllowanceGrossOverride: undefined,
        workerType: workerType || undefined,
      }));
    setMonthsData(nw);
  };

  return (
    <div
      className={cn(
        "min-h-screen flex flex-col font-sans selection:bg-blue-200 transition-colors duration-500 relative",
        isDarkMode && "dark",
      )}
    >
      {/* Background: Göz Yormayan Sade, Şık Düz Renk */}
      <div
        className={cn(
          "fixed inset-0 pointer-events-none z-0 transition-colors duration-500",
          isDarkMode ? "bg-[#0d1322]" : "bg-[#edf1f7]",
        )}
      />

      {/* Modern Global Header */}
      <header className="sticky top-0 z-50 w-full glass-panel border-b border-[#E2E8F0] dark:border-white/10 py-3.5 px-6 md:px-10 flex items-center justify-between">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 bg-blue-600 rounded-2xl flex items-center justify-center text-white shadow-sm">
            <Calculator size={20} />
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <h1 className="text-xl md:text-2xl font-display font-black text-slate-950 dark:text-white uppercase tracking-tighter leading-none">
                MAAŞ ANALİZİ
              </h1>
              <button
                type="button"
                onClick={() => setIsChangelogOpen(true)}
                title="Neler Yeni? (Güncelleme Notları)"
                className="px-2 py-0.5 text-[10px] font-black rounded-md bg-blue-100 hover:bg-blue-200 dark:bg-blue-950/60 dark:hover:bg-blue-900/70 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 tracking-wider transition-colors cursor-pointer"
              >
                v{APP_VERSION}
              </button>
            </div>
            <span className="text-[11px] text-slate-700 dark:text-slate-300 font-extrabold uppercase tracking-[0.26em] mt-1.5 hidden md:block leading-none">
              AKILLI BORDRO HESAPLAYICI
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setIsDarkMode(!isDarkMode)}
            className="w-10 h-10 flex items-center justify-center rounded-2xl bg-white dark:bg-white/5 text-slate-600 dark:text-slate-200 border border-[#E2E8F0] dark:border-white/10 hover:border-blue-500 transition-all cursor-pointer"
            title={isDarkMode ? "Açık Tema" : "Koyu Tema"}
          >
            {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          {activeTab === "calculator" && workerType !== null && (
            <button
              onClick={() => setWorkerType(null)}
              className="px-4 md:px-5 py-2.5 bg-white dark:bg-white/5 text-slate-700 dark:text-slate-200 border border-[#E2E8F0] dark:border-white/10 text-[12px] font-black rounded-2xl active:scale-95 transition-all flex items-center gap-2 uppercase tracking-widest hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-400 cursor-pointer"
            >
              <ArrowLeft size={16} />{" "}
              <span className="hidden md:inline">MODEL</span> DEĞİŞTİR
            </button>
          )}
          <button
            onClick={() =>
              setActiveTab(
                activeTab === "calculator" ? "history" : "calculator",
              )
            }
            className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-[12px] font-black rounded-2xl shadow-xs active:scale-95 transition-all flex items-center gap-2 uppercase tracking-widest cursor-pointer"
          >
            {activeTab === "calculator" ? (
              <>
                <History size={16} /> ARŞİV
              </>
            ) : (
              <>
                <Calculator size={16} /> GERİ DÖN
              </>
            )}
          </button>
        </div>
      </header>

      <main className="flex-1 w-full max-w-[1550px] mx-auto px-2.5 pt-3 pb-16 lg:px-5 lg:pt-4 lg:pb-16 relative z-10 flex flex-col justify-start">
        <div className="rounded-[2rem] border border-[#E2E8F0] dark:border-white/10 shadow-sm bg-white/80 dark:bg-slate-900/75 backdrop-blur-sm overflow-hidden flex flex-col">
          <AnimatePresence mode="wait">
            {activeTab === "calculator" && workerType === null && (
              <motion.div
                key="intro"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.05 }}
                transition={{ duration: 0.4, ease: "easeOut" }}
                className="flex-1 flex flex-col items-center justify-center p-8 min-h-[75vh]"
              >
                <div className="w-24 h-24 mb-8 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-[2.5rem] flex items-center justify-center text-white shadow-lg shadow-blue-500/20">
                  <Calculator size={48} strokeWidth={2} />
                </div>
                <h2 className="text-3xl md:text-5xl font-display font-black text-slate-900 dark:text-white text-center mb-5 tracking-tight">
                  Çalışma Modelinizi Seçin
                </h2>
                <p className="text-slate-700 dark:text-slate-300 text-center max-w-lg mb-12 text-lg font-medium">
                  Doğru bordro analizi için vardiyalı çalışıp çalışmadığınızı
                  belirtmeniz gerekmektedir.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-5xl">
                  {[
                    {
                      type: "shift" as const,
                      title: "Vardiyalı (Sendikalı)",
                      subtitle: "7/24 DÖNÜŞÜMLÜ",
                      icon: <History size={34} strokeWidth={2} />,
                      iconBg: "bg-blue-100 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400",
                      features: [
                        "Vardiya & Bayram Primi",
                        "İkramiye & Sendika Aidatı",
                        "İstanbul Tazminatı & Servis",
                      ],
                    },
                    {
                      type: "shift-non-union" as const,
                      title: "Vardiyalı Mühendis",
                      subtitle: "DÖNÜŞÜMLÜ",
                      icon: <Shield size={34} strokeWidth={2} />,
                      iconBg: "bg-indigo-100 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400",
                      features: [
                        "Vardiya Farkı & Prim",
                        "Yıllık Vergi Dilimi Takibi",
                        "Detaylı Kesinti Dökümü",
                      ],
                    },
                    {
                      type: "non-shift" as const,
                      title: "Vardiyasız",
                      subtitle: "NORMAL MESAİ",
                      icon: <Calendar size={34} strokeWidth={2} />,
                      iconBg: "bg-blue-50 dark:bg-blue-500/15 text-blue-700 dark:text-blue-300",
                      features: [
                        "Standart Sabit Mesai",
                        "Otomatik SGK & Vergi",
                        "Yıllık Net Seyir Analizi",
                      ],
                    },
                  ].map((card) => (
                    <button
                      key={card.type}
                      type="button"
                      onClick={() => handleWorkerTypeSelect(card.type)}
                      className="group flex flex-col items-center text-center p-7 rounded-[2rem] bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-white/10 hover:border-blue-500 transition-all duration-300 shadow-sm hover:shadow-md relative overflow-hidden cursor-pointer"
                    >
                      <div className={cn("w-16 h-16 rounded-2xl flex items-center justify-center mb-5 group-hover:scale-105 transition-transform duration-300", card.iconBg)}>
                        {card.icon}
                      </div>
                      <span className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-tight mb-1.5">
                        {card.title}
                      </span>
                      <span className="text-[11px] text-slate-600 dark:text-slate-300 font-extrabold tracking-[0.18em] uppercase">
                        {card.subtitle}
                      </span>

                      <div className="w-full h-px bg-[#E2E8F0] dark:bg-white/10 my-5" />

                      <ul className="w-full space-y-2.5 text-left mb-6 flex-1">
                        {card.features.map((feat) => (
                          <li key={feat} className="flex items-center gap-2.5 text-[13px] font-semibold text-slate-700 dark:text-slate-300">
                            <span className="w-5 h-5 rounded-full bg-blue-50 dark:bg-blue-500/15 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                              <Check size={12} strokeWidth={3} />
                            </span>
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>

                      <span className="w-full py-2.5 px-4 rounded-xl bg-blue-50 text-blue-700 group-hover:bg-blue-600 group-hover:text-white dark:bg-blue-500/15 dark:text-blue-300 dark:group-hover:bg-blue-600 dark:group-hover:text-white border border-blue-200/80 dark:border-blue-500/25 text-xs font-black tracking-wide transition-colors duration-200 flex items-center justify-center">
                        Devam Et →
                      </span>
                    </button>
                  ))}
                </div>

                <div className="mt-10 flex items-center justify-center gap-2 text-slate-600 dark:text-slate-300 text-xs font-extrabold tracking-widest uppercase">
                  <span>VERSİYON {APP_VERSION}</span>
                  <span>•</span>
                  <span>2026</span>
                </div>
              </motion.div>
            )}

            {activeTab === "calculator" && workerType !== null && (
              <motion.div
                key="calc"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex-1 flex flex-col lg:flex-row lg:items-stretch"
              >
                {/* LEFT: Input Form Area */}
                <div className="w-full lg:w-[330px] shrink-0 p-4 lg:p-5 space-y-4 border-b lg:border-b-0 lg:border-r border-[#E2E8F0] dark:border-white/10 bg-white/80 dark:bg-slate-900/60 lg:order-none order-2">
                  <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0] dark:border-white/10">
                    <h3 className="text-[12px] font-black text-slate-900 dark:text-white uppercase tracking-[0.18em] leading-none">
                      VERİ GİRİŞ ALANI
                    </h3>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={clearActiveMonth}
                        className="p-2 text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 transition-colors cursor-pointer"
                        title="Aktif Ayı Sıfırla"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="grid grid-cols-1 gap-4">
                      <div>
                        <InputField
                          label="BRÜT MAAŞ"
                          value={monthsData[activeMonth].baseGross}
                          onChange={(v) =>
                            updateMonth(activeMonth, "baseGross", v)
                          }
                        />
                      </div>

                      {(workerType === "shift" || workerType === "shift-non-union") && (
                        <div className="grid grid-cols-2 gap-3 items-end">
                          <div>
                            <InputField
                              label="VARDİYA GÜNÜ"
                              value={monthsData[activeMonth].shiftDays}
                              onChange={(v) => updateMonth(activeMonth, "shiftDays", v)}
                              prefix=""
                              suffix="GÜN"
                            />
                          </div>
                          {workerType === "shift" && (
                            <div>
                              <InputField
                                label="İKRAMİYE GÜNÜ"
                                value={monthsData[activeMonth].bonusDays}
                                onChange={(v) => updateMonth(activeMonth, "bonusDays", v)}
                                prefix=""
                                suffix="GÜN"
                                isHighlight={[2, 4, 6, 8, 10, 11].includes(activeMonth)}
                              />
                            </div>
                          )}
                        </div>
                      )}
                      
                      {workerType === "non-shift" && (
                        <div className="grid grid-cols-1 gap-4">
                          <InputField
                            label="İKRAMİYE GÜNÜ"
                            value={monthsData[activeMonth].bonusDays}
                            onChange={(v) => updateMonth(activeMonth, "bonusDays", v)}
                            prefix=""
                            suffix="GÜN"
                            isHighlight={[2, 4, 6, 8, 10, 11].includes(activeMonth)}
                          />
                        </div>
                      )}

                      {workerType === "shift" && (
                        <>
                          <div className="p-4 bg-rose-500/[0.07] dark:bg-rose-500/[0.08] rounded-2xl border border-rose-500/25 text-[12.5px] text-rose-950 dark:text-rose-100 font-semibold leading-relaxed flex gap-3">
                            <span className="text-lg shrink-0 mt-0.5">⚠️</span>
                            <span>
                              <strong className="text-rose-700 dark:text-rose-400 font-black text-xs tracking-wide uppercase block mb-1">Vardiya & Bayram Notu</strong> 
                              Resmi veya dini bayram günlerinde çalıştıysanız, bu günleri{" "}
                              <strong className="text-rose-800 dark:text-rose-200">"Dini Bayramlar"</strong> veya <strong className="text-rose-800 dark:text-rose-200">"Milli Bayramlar"</strong> alanlarında ayrıca
                              belirtin ve normal <strong className="text-rose-800 dark:text-rose-200">"Vardiya Günü"</strong> sayısından düşerek giriş yapın. 
                              <span className="text-rose-700 dark:text-rose-300 bg-rose-500/10 dark:bg-rose-500/20 mt-2 block p-2 rounded-xl border border-rose-500/15 font-bold">Lütfen her birini ayrı ayrı girin, çünkü her kalemin hesaplaması farklı (gün/saat bazlı) yapılmaktadır.</span>
                            </span>
                          </div>

                          <div className="grid grid-cols-2 gap-4">
                            <InputField
                              label="DİNİ BAYRAMLAR"
                              value={monthsData[activeMonth].holidayWorkHours}
                              onChange={(v) =>
                                updateMonth(activeMonth, "holidayWorkHours", v)
                              }
                              prefix=""
                              suffix="GÜN"
                            />
                            <InputField
                              label="MİLLİ BAYRAMLAR"
                              value={monthsData[activeMonth].nationalHolidayDays || 0}
                              onChange={(v) =>
                                updateMonth(activeMonth, "nationalHolidayDays", v)
                              }
                              prefix=""
                              suffix="GÜN"
                            />
                          </div>
                        </>
                      )}

                      {(workerType === "shift" || workerType === "non-shift" || workerType === "shift-non-union") && (
                        <div className="grid grid-cols-1 gap-4">
                          <SegmentedControl
                            label="BAYRAM PARASI"
                            options={[
                              { label: "EVET", value: true },
                              { label: "HAYIR", value: false },
                            ]}
                            value={
                              monthsData[activeMonth].hasHolidayBonus || false
                            }
                            onChange={(v) =>
                              updateMonth(activeMonth, "hasHolidayBonus", v)
                            }
                          />
                        </div>
                      )}

                      {(workerType === "shift" || workerType === "shift-non-union") && (
                        <div className="grid grid-cols-1 gap-3.5">
                          <SegmentedControl
                            label="Servis Kullanımı"
                            options={[
                              { label: "EVET", value: true },
                              { label: "HAYIR", value: false },
                            ]}
                            value={monthsData[activeMonth].hasShuttle}
                            onChange={(v) =>
                              updateMonth(activeMonth, "hasShuttle", v)
                            }
                          />
                          {!monthsData[activeMonth].hasShuttle && (
                            <InputField
                              label="YOL / VASITA GÜNÜ"
                              value={monthsData[activeMonth].shuttleDays !== undefined && monthsData[activeMonth].shuttleDays > 0 ? monthsData[activeMonth].shuttleDays : 21}
                              onChange={(v) =>
                                updateMonth(activeMonth, "shuttleDays", v)
                              }
                              prefix=""
                              suffix="GÜN"
                            />
                          )}
                        </div>
                      )}

                      <div className="grid grid-cols-1 gap-3">
                        <SegmentedControl
                          label="MEDENİ DURUM"
                          options={[
                            { label: "EVLİ", value: true },
                            { label: "BEKAR", value: false },
                          ]}
                          value={monthsData[activeMonth].isMarried}
                          onChange={(v) =>
                            updateMonth(activeMonth, "isMarried", v)
                          }
                          compact
                        />
                        <div
                          className={cn(
                            "transition-opacity",
                            !monthsData[activeMonth].isMarried &&
                              "opacity-35",
                          )}
                        >
                          <SegmentedControl
                            label="EŞ DURUMU"
                            options={[
                              { label: "ÇALIŞIYOR", value: true },
                              { label: "ÇALIŞMIYOR", value: false },
                            ]}
                            value={monthsData[activeMonth].spouseWorks}
                            onChange={(v) => {
                              updateMonth(activeMonth, "spouseWorks", v);
                              updateMonth(activeMonth, "isMarried", true);
                            }}
                            compact
                          />
                        </div>
                      </div>

                      {(workerType === "shift" || workerType === "non-shift") && (
                          <div className="grid grid-cols-1 gap-3">
                            <ToggleField
                              label="Tekniker Derneği Üyeliği"
                              value={monthsData[activeMonth].isDernekMember}
                              onChange={(v) =>
                                updateMonth(activeMonth, "isDernekMember", v)
                              }
                              compact
                            />
                            <ToggleField
                              label="SENDİKA ÜYELİĞİ"
                              value={monthsData[activeMonth].isUnionMember}
                              onChange={(v) =>
                                updateMonth(activeMonth, "isUnionMember", v)
                              }
                              compact
                            />
                          </div>
                        )}

                      {/* ÇOCUK SAYISI (Oval, İçerden Açılan/Kapanan Buton) */}
                      <motion.div
                        layout
                        transition={{ type: "spring", stiffness: 450, damping: 35 }}
                        className={cn(
                          "w-full border border-[#E2E8F0] dark:border-white/10 bg-white dark:bg-slate-900 transition-all duration-300 overflow-hidden",
                          showChildCount
                            ? "rounded-3xl p-2 space-y-2 hover:border-blue-500/40"
                            : "rounded-full p-1 hover:border-blue-500/40"
                        )}
                      >
                        {/* Oval Başlık / Tetikleyici Buton */}
                        <button
                          type="button"
                          onClick={() => setShowChildCount(!showChildCount)}
                          className={cn(
                            "w-full flex items-center justify-between rounded-full transition-colors cursor-pointer",
                            showChildCount
                              ? "px-3 py-1 text-blue-600 dark:text-blue-400"
                              : "px-3 py-1.5 hover:bg-slate-50 dark:hover:bg-slate-800/60"
                          )}
                        >
                          <div className="flex items-center gap-2">
                            <div
                              className={cn(
                                "w-6 h-6 rounded-full flex items-center justify-center transition-colors",
                                monthsData[activeMonth].childCount > 0
                                  ? "bg-blue-600 text-white"
                                  : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                              )}
                            >
                              <Baby size={13} strokeWidth={2.4} />
                            </div>
                            <span className="text-[11px] font-black uppercase tracking-wider text-slate-700 dark:text-slate-200">
                              ÇOCUK SAYISI
                            </span>
                          </div>

                          <div className="flex items-center gap-1.5">
                            <span
                              className={cn(
                                "px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider transition-all tabular-nums",
                                monthsData[activeMonth].childCount > 0
                                  ? "bg-blue-600 text-white shadow-xs"
                                  : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                              )}
                            >
                              {monthsData[activeMonth].childCount === 0
                                ? "YOK"
                                : monthsData[activeMonth].childCount}
                            </span>
                            <motion.div
                              animate={{ rotate: showChildCount ? 180 : 0 }}
                              transition={{ duration: 0.2 }}
                              className="text-slate-500 dark:text-slate-400 flex items-center"
                            >
                              <ChevronDown size={14} />
                            </motion.div>
                          </div>
                        </button>

                        {/* İçerden Açılan Oval Seçim Butonları */}
                        <AnimatePresence>
                          {showChildCount && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: "auto" }}
                              exit={{ opacity: 0, height: 0 }}
                              transition={{ duration: 0.2 }}
                              className="overflow-hidden"
                            >
                              <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-full border border-[#E2E8F0] dark:border-white/5">
                                {[
                                  { label: "YOK", value: 0 },
                                  { label: "1", value: 1 },
                                  { label: "2", value: 2 },
                                  { label: "3", value: 3 },
                                  { label: "4+", value: 4 },
                                ].map((opt) => {
                                  const isSelected =
                                    monthsData[activeMonth].childCount === opt.value;
                                  return (
                                    <button
                                      key={opt.value}
                                      type="button"
                                      onClick={() => {
                                        updateMonth(activeMonth, "childCount", opt.value);
                                      }}
                                      className={cn(
                                        "flex-1 py-1.5 text-[10px] font-black uppercase rounded-full transition-all tracking-wider cursor-pointer tabular-nums",
                                        isSelected
                                          ? "bg-blue-600 text-white shadow-xs font-black"
                                          : "text-slate-600 dark:text-slate-300 hover:text-blue-600 hover:bg-white/70 dark:hover:bg-slate-700/50"
                                      )}
                                    >
                                      {opt.label}
                                    </button>
                                  );
                                })}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </motion.div>

                      {(monthsData[activeMonth].isMarried || monthsData[activeMonth].childCount > 0) && (
                        <p className="px-2 text-[10px] text-slate-600 dark:text-slate-300 font-medium leading-snug">
                          ℹ️ 2022'de AGİ kalktığı ve TİS'te aylık nakit aile/çocuk yardımı bulunmadığı için net tutarı değiştirmez.
                        </p>
                      )}

                      <div className="flex items-center gap-4 p-3.5 px-4 border border-[#E2E8F0] dark:border-white/10 rounded-3xl bg-white dark:bg-slate-900">
                        <div className="flex-1 font-black text-[11px] text-slate-700 dark:text-slate-200 uppercase tracking-wider">
                          BYS KESİNTİ TUTARI
                        </div>
                        <div className="w-32">
                          <InputField
                            label="TUTAR"
                            value={monthsData[activeMonth].bysManuel}
                            onChange={(v) =>
                              updateMonth(activeMonth, "bysManuel", v)
                            }
                            prefix="₺"
                          />
                        </div>
                      </div>

                      <div className="flex items-center gap-4 p-3.5 px-4 border border-[#E2E8F0] dark:border-white/10 rounded-3xl bg-white dark:bg-slate-900">
                        <div className="flex-1 font-black text-[10.5px] text-slate-700 dark:text-slate-200 uppercase tracking-wide leading-snug">
                          EK YAN HAK / SSYV KESİNTİSİ (NET)
                        </div>
                        <div className="w-28 shrink-0">
                          <InputField
                            label="TUTAR"
                            value={monthsData[activeMonth].extraBenefitDeduction || 0}
                            onChange={(v) =>
                              updateMonth(activeMonth, "extraBenefitDeduction", v)
                            }
                            prefix="₺"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* MIDDLE: Results & Net Payment */}
                <div className="flex-1 p-4 lg:p-5 space-y-4 bg-white/40 dark:bg-slate-950/30 lg:order-none order-3">
                  {(workerType === "shift" || workerType === "non-shift") &&
                    [2, 4, 6, 8, 10, 11].includes(activeMonth) && (
                      <div className="bg-gradient-to-r from-orange-500/[0.08] to-amber-500/[0.04] dark:from-orange-500/[0.06] dark:to-transparent border border-orange-500/20 dark:border-orange-500/30 rounded-2xl p-3 flex items-center gap-3 shadow-sm">
                        <div className="w-8 h-8 rounded-xl bg-orange-500/10 text-orange-600 dark:text-orange-400 flex items-center justify-center shrink-0">
                          <Gift size={16} className="animate-pulse" />
                        </div>
                        <span className="text-[11px] font-black text-orange-850 dark:text-orange-450 uppercase tracking-widest leading-none flex flex-wrap items-center gap-1.5">
                          <span>BU AY İKRAMİYE ALACAKSIN 💰</span>
                          {activeMonth === 8 && (
                            <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 normal-case tracking-normal">
                              (Bu aydan geçerli %8 zam tüm kalemlere eklenmiştir)
                            </span>
                          )}
                        </span>
                      </div>
                    )}

                  <div className="max-w-[580px] mx-auto w-full bg-slate-900 dark:bg-slate-800 rounded-[1.5rem] p-4.5 shadow-sm relative overflow-hidden group border border-slate-700 dark:border-white/10">
                    <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 via-transparent to-indigo-500/10 opacity-70 group-hover:opacity-100 transition-opacity duration-700" />
 
                    <div className="grid grid-cols-1 gap-4 relative z-10 items-stretch justify-items-center">
                      {/* Sol Taraf: Bankaya Yatan Net Maaş */}
                      <div className="bg-slate-950/50 dark:bg-black/30 border border-slate-700/70 dark:border-white/10 p-4 rounded-xl flex flex-col justify-between text-center aspect-video w-full max-w-[280px] hover:border-blue-500/40 transition-all duration-300 relative group/card overflow-hidden">
                        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-emerald-500/50 to-transparent" />
                        
                        <div className="w-full flex justify-between items-center">
                          <span className="text-[10px] font-black text-emerald-400 uppercase tracking-[0.12em]">
                            NET MAAŞ (BANKA)
                          </span>
                          <button
                            onClick={() =>
                              handleCopy(
                                "net",
                                formatCurrency(activeResult.netPaid),
                              )
                            }
                            className="inline-flex items-center gap-1 px-1.5 py-0.5 text-[8px] uppercase font-black tracking-widest rounded-lg bg-blue-500/15 hover:bg-blue-500/25 text-blue-300 border border-blue-400/25 active:scale-95 transition-all cursor-pointer"
                            title="Net maaşı kopyala"
                          >
                            {copiedKey === "net" ? (
                              <Check size={8} className="text-emerald-400" />
                            ) : (
                              <Copy size={8} className="text-blue-300" />
                            )}
                            {copiedKey === "net" ? "Kopyalandı" : "Kopyala"}
                          </button>
                        </div>
 
                        <div className="my-auto py-2">
                          <span className="text-2xl sm:text-3xl font-display font-black text-emerald-400 tracking-tight block tabular-nums">
                            {formatCurrency(activeResult.netPaid)}
                          </span>
                        </div>
 
                        <div className="w-full">
                          <p className="text-[9.5px] text-slate-300 font-medium leading-normal max-w-[220px] mx-auto">
                            Vergiler ve SGK ödemeleri düşülmüş banka net tutarıdır.
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Alt Özet Kutuları */}
                    <div className="flex justify-center gap-2.5 flex-wrap mt-4 pt-3.5 border-t border-slate-700/60 dark:border-white/10 relative z-10">
                      <div className="bg-white/5 px-3 py-1.5 rounded-xl border border-white/10 min-w-[95px] text-center">
                        <span className="text-[7.5px] text-slate-300 block uppercase font-black tracking-widest mb-0.5">
                          Brüt Toplam
                        </span>
                        <span className="text-xs sm:text-sm text-white font-display font-black tabular-nums">
                          {formatCurrency(activeResult.totalGross)}
                        </span>
                      </div>
                      <div className="bg-white/5 px-3 py-1.5 rounded-xl border border-white/10 min-w-[95px] text-center">
                        <span className="text-[7.5px] text-amber-300/90 block uppercase font-black tracking-widest mb-0.5">
                          Küm. Matrah
                        </span>
                        <span className="text-xs sm:text-sm text-amber-300 font-display font-black tabular-nums">
                          {formatCurrency(activeResult.cumulativeTaxBaseBefore + activeResult.incomeTaxBase)}
                        </span>
                      </div>
                      <div className="bg-white/5 px-3 py-1.5 rounded-xl border border-white/10 min-w-[85px] text-center">
                        <span className="text-[7.5px] text-indigo-300/90 block uppercase font-black tracking-widest mb-0.5">
                          Vergi Dilimi
                        </span>
                        <span className="text-xs sm:text-sm text-indigo-300 font-display font-black tabular-nums">
                          %{activeResult.taxBracket}
                        </span>
                      </div>
                      <div className="bg-white/5 px-3 py-1.5 rounded-xl border border-white/10 min-w-[95px] text-center">
                        <span className="text-[7.5px] text-rose-300/90 block uppercase font-black tracking-widest mb-0.5">
                          Top. Kesinti
                        </span>
                        <span className="text-xs sm:text-sm text-rose-400 font-display font-black tabular-nums">
                          {formatCurrency(activeResult.totalLegalDeductions + activeResult.privateDeductions)}
                        </span>
                      </div>
                      <div className="bg-white/5 px-3 py-1.5 rounded-xl border border-white/10 min-w-[95px] text-center">
                        <span className="text-[7.5px] text-emerald-300/90 block uppercase font-black tracking-widest mb-0.5">
                          Toplam Yemek
                        </span>
                        <span className="text-xs sm:text-sm text-emerald-400 font-display font-black tabular-nums">
                          {formatCurrency(activeYemekAmount)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* DETAYLI RESMİ BORDRO & KESİNTİ DÖKÜMÜ (AÇILIR KAPANIR) */}
                  <div className="max-w-[580px] mx-auto w-full">
                    <button
                      onClick={() => setShowDetailedPayroll(!showDetailedPayroll)}
                      className="w-full p-3 rounded-2xl bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-white/10 hover:border-blue-500/50 transition-all flex items-center justify-between group active:scale-[0.99] cursor-pointer"
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                          <Receipt size={14} className="group-hover:scale-110 transition-transform" />
                        </div>
                        <div className="text-left">
                          <div className="text-[11px] font-black text-slate-900 dark:text-white uppercase tracking-wider leading-tight">
                            {shortMonths[activeMonth]} 2026 Detaylı Bordro & Kesinti Dökümü
                          </div>
                          <div className="text-[9.5px] text-slate-600 dark:text-slate-300 font-semibold">
                            Brüt kazançlar, SGK, vergi istisnaları ve resmi kalemler
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-black uppercase text-blue-600 dark:text-blue-400 tracking-wider">
                          {showDetailedPayroll ? "Gizle" : "İncele"}
                        </span>
                        {showDetailedPayroll ? (
                          <ChevronUp size={16} className="text-blue-600 dark:text-blue-400" />
                        ) : (
                          <ChevronDown size={16} className="text-blue-600 dark:text-blue-400" />
                        )}
                      </div>
                    </button>

                    <AnimatePresence>
                      {showDetailedPayroll && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          className="overflow-hidden"
                        >
                          <div className="mt-2.5 p-4 bg-white dark:bg-slate-900 rounded-2xl border border-[#E2E8F0] dark:border-white/10 shadow-xs space-y-4">
                            {/* Başlık ve Çıktı Butonu */}
                            <div className="flex items-center justify-between pb-2.5 border-b border-[#E2E8F0] dark:border-white/5">
                              <span className="text-[10px] font-black text-slate-900 dark:text-white uppercase tracking-widest flex items-center gap-1.5">
                                <Sparkles size={12} className="text-amber-500" />
                                RESMİ BORDRO HESAP KALEMLERİ
                              </span>
                              <button
                                onClick={() => window.print()}
                                className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 text-slate-700 dark:text-slate-300 text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5 transition-all"
                                title="Bu ayın bordrosunu yazdır / PDF olarak kaydet"
                              >
                                <Printer size={11} /> Yazdır / PDF
                              </button>
                            </div>

                            {/* 1. Kazançlar & Brütler */}
                            <div className="space-y-1.5">
                              <div className="text-[9px] font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-widest">
                                1. Kazançlar & Tahakkuk Eden Brütler
                              </div>
                              <div className="bg-slate-50 dark:bg-white/[0.02] p-2.5 rounded-xl border border-[#E2E8F0] dark:border-white/5 space-y-1 text-[10.5px]">
                                <div className="flex justify-between items-center text-slate-700 dark:text-slate-300">
                                  <span>Temel Brüt Maaş</span>
                                  <span className="font-mono font-bold">{formatCurrency(monthsData[activeMonth].baseGross)}</span>
                                </div>
                                {monthsData[activeMonth].baseGross > 0 && workerType !== "shift-non-union" && monthsData[activeMonth].bonusDays > 0 && (
                                  <div className="flex justify-between items-center text-slate-700 dark:text-slate-300">
                                    <span>İkramiye Hakedişi ({monthsData[activeMonth].bonusDays} Günlük)</span>
                                    <span className="font-mono font-bold">
                                      {formatCurrency((monthsData[activeMonth].bonusDays * monthsData[activeMonth].baseGross) / 30)}
                                    </span>
                                  </div>
                                )}
                                {monthsData[activeMonth].baseGross > 0 && workerType !== "non-shift" && monthsData[activeMonth].shiftDays > 0 && (
                                  <div className="flex justify-between items-center text-slate-700 dark:text-slate-300">
                                    <span>Vardiya Primi ({monthsData[activeMonth].shiftDays} Gün)</span>
                                    <span className="font-mono font-bold">
                                      {formatCurrency(
                                        monthsData[activeMonth].shiftDays *
                                          (activeMonth <= 1 ? 73.67 : activeMonth >= 8 ? 98.67 : 91.36) * 7.5
                                      )}
                                    </span>
                                  </div>
                                )}
                                {monthsData[activeMonth].baseGross > 0 && (
                                  <div className="flex justify-between items-center text-slate-700 dark:text-slate-300">
                                    <span>Vasıta (Yol) / Servis Desteği</span>
                                    <span className="font-mono font-bold">
                                      {formatCurrency(
                                        (workerType === "non-shift"
                                          ? 13
                                          : monthsData[activeMonth].hasShuttle
                                            ? 13
                                            : (monthsData[activeMonth].shuttleDays && monthsData[activeMonth].shuttleDays > 0
                                                ? monthsData[activeMonth].shuttleDays
                                                : 21)) *
                                          (activeMonth <= 1 ? 237.75 : 362.85952)
                                      )}
                                    </span>
                                  </div>
                                )}
                                {monthsData[activeMonth].baseGross > 0 && workerType === "shift" && monthsData[activeMonth].holidayWorkHours > 0 && (
                                  <div className="flex justify-between items-center text-slate-700 dark:text-slate-300">
                                    <span>Dini Bayram Mesaisi ({monthsData[activeMonth].holidayWorkHours} Gün)</span>
                                    <span className="font-mono font-bold">
                                      {formatCurrency((monthsData[activeMonth].holidayWorkHours * monthsData[activeMonth].baseGross / 30) * 2)}
                                    </span>
                                  </div>
                                )}
                                {monthsData[activeMonth].baseGross > 0 && workerType === "shift" && (monthsData[activeMonth].nationalHolidayDays || 0) > 0 && (
                                  <div className="flex justify-between items-center text-slate-700 dark:text-slate-300">
                                    <span>Milli Bayram Ücreti ({monthsData[activeMonth].nationalHolidayDays} Gün)</span>
                                    <span className="font-mono font-bold">
                                      {formatCurrency(
                                        (monthsData[activeMonth].nationalHolidayDays || 0) *
                                          (activeMonth <= 1 ? 482.53 : activeMonth >= 8 ? 646.27 : 598.40)
                                      )}
                                    </span>
                                  </div>
                                )}
                                {monthsData[activeMonth].baseGross > 0 && monthsData[activeMonth].hasIstanbulTazminati !== false && (
                                  <div className="flex justify-between items-center text-slate-700 dark:text-slate-300">
                                    <span>İstanbul Tazminatı (%6)</span>
                                    <span className="font-mono font-bold">
                                      {formatCurrency(monthsData[activeMonth].baseGross * 0.06)}
                                    </span>
                                  </div>
                                )}
                                {(activeResult.familyAllowance + activeResult.childAllowance) > 0 && (
                                  <div className="flex justify-between items-center text-slate-700 dark:text-slate-300">
                                    <span>Aile / Çocuk Yardımı (Brüt)</span>
                                    <span className="font-mono font-bold">
                                      {formatCurrency(activeResult.familyAllowance + activeResult.childAllowance)}
                                    </span>
                                  </div>
                                )}
                                {monthsData[activeMonth].baseGross > 0 && (monthsData[activeMonth].hasHolidayBonus || (workerType !== "shift-non-union" && (monthsData[activeMonth].holidayBonusGross || 0) > 0)) && (
                                  <div className="flex justify-between items-center text-slate-700 dark:text-slate-300">
                                    <span>Bayram / Giyecek Yardımı</span>
                                    <span className="font-mono font-bold">
                                      {formatCurrency(
                                        monthsData[activeMonth].hasHolidayBonus
                                          ? 17875
                                          : (monthsData[activeMonth].holidayBonusGross || 0)
                                      )}
                                    </span>
                                  </div>
                                )}
                                {activeYemekAmount > 0 && (() => {
                                  const mCur = monthsData[activeMonth];
                                  const shuttleDaysCur = workerType === "non-shift"
                                    ? 13
                                    : mCur.hasShuttle
                                      ? 13
                                      : (mCur.shuttleDays && mCur.shuttleDays > 0 ? mCur.shuttleDays : 21);
                                  const natRateCur = activeMonth <= 1 ? 482.53 : activeMonth >= 8 ? (482.53 * (91.36 / 73.67) * 1.08) : (482.53 * (91.36 / 73.67));
                                  const knownGross =
                                    mCur.baseGross +
                                    (workerType === "shift-non-union" ? 0 : ((mCur.bonusDays || 0) * mCur.baseGross) / 30) +
                                    (workerType === "non-shift" ? 0 : (mCur.shiftDays || 0) * (activeMonth <= 1 ? 73.67 : activeMonth >= 8 ? 98.67 : 91.36) * 7.5) +
                                    shuttleDaysCur * (activeMonth <= 1 ? 237.75 : 362.85952) +
                                    (workerType !== "shift" ? 0 : ((mCur.holidayWorkHours || 0) * (mCur.baseGross / 30) * 2)) +
                                    (workerType !== "shift" ? 0 : ((mCur.nationalHolidayDays || 0) * natRateCur)) +
                                    (mCur.hasIstanbulTazminati !== false ? mCur.baseGross * 0.06 : 0) +
                                    activeResult.familyAllowance +
                                    activeResult.childAllowance +
                                    (mCur.hasHolidayBonus ? 17875 : (workerType !== "shift-non-union" ? (mCur.holidayBonusGross || 0) : 0));
                                  const mealGrossCur = Math.max(0, Number((activeResult.totalGross - knownGross).toFixed(2)));
                                  return mealGrossCur > 0 ? (
                                    <div className="flex justify-between items-center text-slate-700 dark:text-slate-300">
                                      <span>Yemek Kartı Hakedişi (Brüt · {activeYemekDays} Gün)</span>
                                      <span className="font-mono font-bold tabular-nums">{formatCurrency(mealGrossCur)}</span>
                                    </div>
                                  ) : null;
                                })()}
                                <div className="flex justify-between items-center pt-1.5 mt-1 border-t border-[#E2E8F0] dark:border-white/10 font-black text-slate-900 dark:text-white">
                                  <span>TOPLAM BRÜT HAKEDİŞ</span>
                                  <span className="font-mono text-emerald-600 dark:text-emerald-400">
                                    {formatCurrency(activeResult.totalGross)}
                                  </span>
                                </div>
                              </div>
                            </div>

                            {/* 2. Yasal & Özel Kesintiler */}
                            <div className="space-y-1.5">
                              <div className="text-[9px] font-black text-rose-500 dark:text-rose-400 uppercase tracking-widest">
                                2. Yasal & Özel Kesintiler
                              </div>
                              <div className="bg-slate-50 dark:bg-white/[0.02] p-2.5 rounded-xl border border-[#E2E8F0] dark:border-white/5 space-y-1 text-[10.5px]">
                                <div className="flex justify-between items-center text-slate-700 dark:text-slate-300">
                                  <span>SGK Primi İşçi Payı (%14)</span>
                                  <span className="font-mono font-bold text-rose-500">-{formatCurrency(activeResult.sgkEmployee)}</span>
                                </div>
                                <div className="flex justify-between items-center text-slate-700 dark:text-slate-300">
                                  <span>İşsizlik Sigortası Fonu (%1)</span>
                                  <span className="font-mono font-bold text-rose-500">-{formatCurrency(activeResult.unemploymentEmployee)}</span>
                                </div>
                                <div className="flex justify-between items-center text-slate-700 dark:text-slate-300">
                                  <span>Önceki Ay Sonu Küm. Matrah</span>
                                  <span className="font-mono font-semibold text-slate-500 dark:text-slate-400">
                                    {formatCurrency(activeResult.cumulativeTaxBaseBefore)}
                                  </span>
                                </div>
                                <div className="flex justify-between items-center text-slate-700 dark:text-slate-300">
                                  <span>Gelir Vergisi Matrahı (Bu Ay)</span>
                                  <span className="font-mono font-semibold">{formatCurrency(activeResult.incomeTaxBase)}</span>
                                </div>
                                <div className="flex justify-between items-center text-slate-700 dark:text-slate-300">
                                  <span>Yeni Kümülatif Vergi Matrahı</span>
                                  <span className="font-mono font-semibold text-amber-600 dark:text-amber-400">
                                    {formatCurrency(activeResult.cumulativeTaxBaseBefore + activeResult.incomeTaxBase)}
                                  </span>
                                </div>
                                <div className="flex justify-between items-center text-slate-700 dark:text-slate-300">
                                  <span>Hesaplanan Gelir Vergisi (Brüt)</span>
                                  <span className="font-mono font-semibold">{formatCurrency(activeResult.incomeTaxBeforeExemption)}</span>
                                </div>
                                <div className="flex justify-between items-center text-emerald-600 dark:text-emerald-400">
                                  <span>Asgari Ücret GV İstisnası (İndirim)</span>
                                  <span className="font-mono font-bold">+{formatCurrency(activeResult.incomeTaxExemption)}</span>
                                </div>
                                <div className="flex justify-between items-center text-slate-700 dark:text-slate-300">
                                  <span>Ödenen Net Gelir Vergisi (Dilim: %{activeResult.taxBracket})</span>
                                  <span className="font-mono font-bold text-rose-500">-{formatCurrency(activeResult.finalIncomeTax)}</span>
                                </div>
                                <div className="flex justify-between items-center text-slate-700 dark:text-slate-300">
                                  <span>Damga Vergisi Kesintisi (Net)</span>
                                  <span className="font-mono font-bold text-rose-500">-{formatCurrency(activeResult.finalStampTax)}</span>
                                </div>
                                {(() => {
                                  const m = monthsData[activeMonth];
                                  const unionAmt = (workerType !== "shift-non-union" && m.isUnionMember) ? (m.baseGross / 30) * 0.8 : 0;
                                  const dernekAmt = (workerType !== "shift-non-union" && m.isDernekMember) ? 150 : 0;
                                  const bysAmt = m.bysManuel || 0;
                                  const besAmt = m.hasBes
                                    ? Number((Math.min(((activeResult.sgkEmployee + activeResult.unemploymentEmployee) / 0.15), 297270) * 0.03).toFixed(2))
                                    : 0;
                                  const extraBenefitAmt = m.extraBenefitDeduction || 0;
                                  const nonCashAmt = Math.max(
                                    0,
                                    activeResult.privateDeductions - unionAmt - dernekAmt - bysAmt - besAmt - extraBenefitAmt,
                                  );
                                  return (
                                    <>
                                      {nonCashAmt > 0 && (
                                        <div className="flex justify-between items-center text-slate-700 dark:text-slate-300">
                                          <span>Yemek Kartı Mahsubu (Net)</span>
                                          <span className="font-mono font-bold text-rose-500">-{formatCurrency(nonCashAmt)}</span>
                                        </div>
                                      )}
                                      {extraBenefitAmt > 0 && (
                                        <div className="flex justify-between items-center text-slate-700 dark:text-slate-300">
                                          <span>Ek Yan Hak / SSYV Kesintisi (Net)</span>
                                          <span className="font-mono font-bold text-rose-500">-{formatCurrency(extraBenefitAmt)}</span>
                                        </div>
                                      )}
                                      {unionAmt > 0 && (
                                        <div className="flex justify-between items-center text-slate-700 dark:text-slate-300">
                                          <span>Sendika Aidatı (1 Gün %80)</span>
                                          <span className="font-mono font-bold text-rose-500">-{formatCurrency(unionAmt)}</span>
                                        </div>
                                      )}
                                      {dernekAmt > 0 && (
                                        <div className="flex justify-between items-center text-slate-700 dark:text-slate-300">
                                          <span>Tekniker Derneği Aidatı</span>
                                          <span className="font-mono font-bold text-rose-500">-{formatCurrency(dernekAmt)}</span>
                                        </div>
                                      )}
                                      {besAmt > 0 && (
                                        <div className="flex justify-between items-center text-slate-700 dark:text-slate-300">
                                          <span>BES Kesintisi (%3)</span>
                                          <span className="font-mono font-bold text-rose-500">-{formatCurrency(besAmt)}</span>
                                        </div>
                                      )}
                                      {bysAmt > 0 && (
                                        <div className="flex justify-between items-center text-slate-700 dark:text-slate-300">
                                          <span>BYS / Özel Kesinti</span>
                                          <span className="font-mono font-bold text-rose-500">-{formatCurrency(bysAmt)}</span>
                                        </div>
                                      )}
                                    </>
                                  );
                                })()}
                                <div className="flex justify-between items-center pt-1.5 mt-1 border-t border-[#E2E8F0] dark:border-white/10 font-black text-rose-600 dark:text-rose-400">
                                  <span>TOPLAM KESİNTİLER</span>
                                  <span className="font-mono">
                                    -{formatCurrency(activeResult.totalLegalDeductions + activeResult.privateDeductions)}
                                  </span>
                                </div>
                              </div>
                            </div>

                            {/* 3. Net Ödemeler */}
                            <div className="space-y-1.5">
                              <div className="text-[9px] font-black text-blue-600 dark:text-blue-400 uppercase tracking-widest">
                                3. Net Hakedişler & Hesap Dağılımı
                              </div>
                              <div className="bg-slate-50 dark:bg-white/[0.02] p-2.5 rounded-xl border border-[#E2E8F0] dark:border-white/5 space-y-1 text-[10.5px]">
                                <div className="flex justify-between items-center text-slate-700 dark:text-slate-300">
                                  <span>Yasal Net Ücret</span>
                                  <span className="font-mono font-bold">{formatCurrency(activeResult.legalNet)}</span>
                                </div>
                                <div className="flex justify-between items-center text-slate-900 dark:text-white font-black text-xs">
                                  <span>BANKAYA YATAN NET MAAŞ</span>
                                  <span className="font-mono text-emerald-600 dark:text-emerald-400">{formatCurrency(activeResult.netPaid)}</span>
                                </div>
                                <div className="flex justify-between items-center text-emerald-600 dark:text-emerald-400 font-bold">
                                  <span>Yemek Kartı Hakedişi</span>
                                  <span className="font-mono">+{formatCurrency(activeYemekAmount)}</span>
                                </div>
                                <div className="flex justify-between items-center pt-1.5 mt-1 border-t border-[#E2E8F0] dark:border-white/10 font-black text-slate-950 dark:text-white text-xs">
                                  <span>AYLIK TOPLAM NET PAKET</span>
                                  <span className="font-mono text-emerald-500">
                                    {formatCurrency(activeResult.netPaid + activeYemekAmount)}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  <div className="hidden">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-10 h-10 bg-blue-100 dark:bg-blue-500/20 rounded-2xl flex items-center justify-center text-blue-600">
                        <Info size={20} />
                      </div>
                      <h4 className="text-[12px] font-black text-slate-900 dark:text-white uppercase tracking-widest">
                        Hesaplama Detayları & Yorumum
                      </h4>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-[13px]">
                      <div className="space-y-4">
                        <div className="p-4 bg-slate-50 dark:bg-white/5 rounded-2xl border border-slate-100 dark:border-white/5">
                          <h5 className="font-black text-blue-600 dark:text-blue-400 uppercase text-[10px] tracking-widest mb-2">
                            Vardiya Primi Hesabı
                          </h5>
                          <p className="text-slate-600 dark:text-slate-400 leading-relaxed font-medium">
                            Vardiya tazminatı saatlik olarak hesaplanır:
                            <br />
                            • <span className="text-slate-900 dark:text-white font-bold">Ocak - Şubat:</span> ₺73,67 / saat · Günlük ₺552,53
                            <br />
                            • <span className="text-slate-900 dark:text-white font-bold">Mart - Ağustos:</span> ₺91,36 / saat · Günlük ₺685,20
                            <br />
                            • <span className="text-slate-900 dark:text-white font-bold">Eylül - Aralık:</span> ₺98,67 / saat · Günlük ₺740,02
                          </p>
                        </div>
                        <div className="p-4 bg-slate-50 dark:bg-white/5 rounded-2xl border border-slate-100 dark:border-white/5">
                          <h5 className="font-black text-indigo-600 dark:text-indigo-400 uppercase text-[10px] tracking-widest mb-2">
                            Vasıta (Yol) Ücreti
                          </h5>
                          <p className="text-slate-600 dark:text-slate-400 leading-relaxed font-medium">
                            Günlük brüt{" "}
                            <span className="text-slate-900 dark:text-white font-bold tabular-nums">
                              ₺362,85
                            </span>{" "}
                            olarak tanımlanmıştır. Servis kullananlar sabit 13 günlük, kullanmayanlar fiili vardiya gün sayısı kadar alır.
                          </p>
                        </div>
                      </div>

                      <div className="space-y-4">
                        <div className="p-5 bg-blue-600 text-white rounded-[2rem] shadow-xl shadow-blue-500/20">
                          <h5 className="font-black uppercase text-[10px] tracking-[0.2em] mb-3 opacity-70 italic">
                            Brüt Veri Yorumu
                          </h5>
                          <p className="leading-relaxed font-bold italic text-sm">
                            "Verdiğiniz ₺67.215 brüt ana maaştır. Vardiya ve
                            Vasıta gibi kalemler bu rakamın üzerine eklenerek
                            'Toplam Brüt'ü (₺87.401) oluşturur.
                            <br />
                            <br />
                            Bu seviyedeki bir brüt toplamda, SGK ve İşsizlik
                            kesintileri (~%15) sonrası kalan rakam üzerinden
                            Gelir Vergisi hesaplanır. Yüksek brüt nedeniyle
                            vergi dilimlerine (%20 ve %27) daha hızlı
                            girersiniz."
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col gap-5">
                    {/* Area Chart */}
                    <div className="bg-white dark:bg-slate-900/80 border border-[#E2E8F0] dark:border-white/10 rounded-2xl p-4 shadow-xs transition-all duration-300">
                      <div className="flex items-center gap-2 mb-3">
                        <div className="w-6.5 h-6.5 bg-blue-50 dark:bg-blue-500/10 rounded-xl flex items-center justify-center text-blue-500">
                          <TrendingUp size={13} />
                        </div>
                        <h3 className="font-black text-slate-900 dark:text-white uppercase text-[10px] xl:text-[10.5px] tracking-[0.2em]">
                          Yıllık Seyir
                        </h3>
                      </div>
                      <div className="h-36 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <AreaChart data={chartData}>
                            <defs>
                              <linearGradient
                                id="colorNet"
                                x1="0"
                                y1="0"
                                x2="0"
                                y2="1"
                              >
                                <stop
                                  offset="5%"
                                  stopColor="#10b981"
                                  stopOpacity={0.3}
                                />
                                <stop
                                  offset="95%"
                                  stopColor="#10b981"
                                  stopOpacity={0}
                                />
                              </linearGradient>
                              <linearGradient
                                id="colorToplam"
                                x1="0"
                                y1="0"
                                x2="0"
                                y2="1"
                              >
                                <stop
                                  offset="5%"
                                  stopColor="#6366f1"
                                  stopOpacity={0.3}
                                />
                                <stop
                                  offset="95%"
                                  stopColor="#6366f1"
                                  stopOpacity={0}
                                />
                              </linearGradient>
                              <linearGradient
                                id="colorYemek"
                                x1="0"
                                y1="0"
                                x2="0"
                                y2="1"
                              >
                                <stop
                                  offset="5%"
                                  stopColor="#f59e0b"
                                  stopOpacity={0.3}
                                />
                                <stop
                                  offset="95%"
                                  stopColor="#f59e0b"
                                  stopOpacity={0}
                                />
                              </linearGradient>
                            </defs>
                            <CartesianGrid
                              strokeDasharray="3 3"
                              vertical={false}
                              stroke={
                                isDarkMode
                                  ? "rgba(255,255,255,0.05)"
                                  : "rgba(0,0,0,0.08)"
                              }
                            />
                            <XAxis
                              dataKey="name"
                              axisLine={false}
                              tickLine={false}
                              tick={{
                                fontSize: 10,
                                fontWeight: 800,
                                fill: isDarkMode ? "#94a3b8" : "#64748b",
                              }}
                            />
                            <Tooltip
                              contentStyle={{
                                backgroundColor: isDarkMode
                                  ? "#0f172a"
                                  : "#fff",
                                border: isDarkMode
                                  ? "1px solid rgba(255,255,255,0.05)"
                                  : "none",
                                borderRadius: "16px",
                                boxShadow: "0 20px 40px rgba(0,0,0,0.1)",
                                fontSize: "12px",
                                fontWeight: "900",
                                padding: "12px",
                              }}
                              cursor={{ stroke: "#10b981", strokeWidth: 1.5 }}
                              formatter={(value: any, name: any) => {
                                if (name === "net")
                                  return [
                                    formatCurrency(Number(value)),
                                    "Net Maaş (Banka)",
                                  ];
                                if (name === "toplam")
                                  return [
                                    formatCurrency(Number(value)),
                                    "Net + Yemek (Toplam Paket)",
                                  ];
                                if (name === "yemek")
                                  return [
                                    formatCurrency(Number(value)),
                                    "Yemek Ücreti",
                                  ];
                                return [
                                  formatCurrency(Number(value || 0)),
                                  name,
                                ];
                              }}
                            />
                            <Area
                              type="monotone"
                              dataKey="toplam"
                              name="toplam"
                              stroke="#6366f1"
                              strokeWidth={3}
                              fillOpacity={1}
                              fill="url(#colorToplam)"
                            />
                            <Area
                              type="monotone"
                              dataKey="net"
                              name="net"
                              stroke="#10b981"
                              strokeWidth={2.5}
                              fillOpacity={1}
                              fill="url(#colorNet)"
                            />
                            <Area
                              type="monotone"
                              dataKey="yemek"
                              name="yemek"
                              stroke="#f59e0b"
                              strokeWidth={1.5}
                              strokeDasharray="4 4"
                              fillOpacity={1}
                              fill="url(#colorYemek)"
                            />
                          </AreaChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    {/* Pie Chart - More Prominent at the Bottom */}
                    <div className="bg-white dark:bg-slate-900/80 border border-[#E2E8F0] dark:border-white/10 rounded-2xl p-4 shadow-xs transition-all duration-300">
                      <div className="flex items-center gap-2 mb-3">
                        <div className="w-6.5 h-6.5 bg-indigo-50 dark:bg-indigo-500/10 rounded-xl flex items-center justify-center text-indigo-500">
                          <ChartBar size={13} />
                        </div>
                        <div className="flex flex-col">
                          <h3 className="font-black text-slate-900 dark:text-white uppercase text-[10px] tracking-[0.2em] leading-none mb-0.5">
                            Maaş Dağılım Analizi
                          </h3>
                          <span className="text-[9px] text-slate-600 dark:text-slate-300 font-bold uppercase tracking-widest">
                            {shortMonths[activeMonth]} 2026 BORDRO DETAYI
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-col xl:flex-row items-center justify-around gap-4">
                        <div className="h-44 w-full max-w-[220px] flex items-center justify-center relative shrink-0">
                          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                            <span className="text-[9px] font-black text-slate-600 dark:text-slate-400 uppercase tracking-widest leading-none">
                              TOPLAM BRÜT
                            </span>
                            <span className="text-lg font-display font-black text-slate-900 dark:text-white mt-1 leading-none tabular-nums">
                              {
                                formatCurrency(activeResult.totalGross).split(
                                  ",",
                                )[0]
                              }
                            </span>
                          </div>
                          <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                              <Pie
                                data={[
                                  {
                                    name: "NET MAAŞ",
                                    value: activeResult.netPaid,
                                  },
                                  {
                                    name: "YEMEK ÜCRETİ",
                                    value: activeYemekAmount,
                                  },
                                  {
                                    name: "VERGİ KESİNTİSİ",
                                    value: Number(
                                      (
                                        activeResult.finalIncomeTax +
                                        activeResult.finalStampTax
                                      ).toFixed(2),
                                    ),
                                  },
                                  {
                                    name: "SGK ÖDEMELERİ",
                                    value: Number(
                                      (
                                        activeResult.sgkEmployee +
                                        activeResult.unemploymentEmployee
                                      ).toFixed(2),
                                    ),
                                  },
                                  ...(activeOtherDeductions > 0
                                    ? [
                                        {
                                          name: "SENDİKA & ÖZEL KESİNTİLER",
                                          value: activeOtherDeductions,
                                        },
                                      ]
                                    : []),
                                ]}
                                cx="50%"
                                cy="50%"
                                innerRadius={55}
                                outerRadius={80}
                                paddingAngle={6}
                                dataKey="value"
                              >
                                <Cell fill="#3b82f6" stroke="transparent" />
                                <Cell fill="#10b981" stroke="transparent" />
                                <Cell fill="#f43f5e" stroke="transparent" />
                                <Cell fill="#f59e0b" stroke="transparent" />
                                {activeOtherDeductions > 0 && (
                                  <Cell fill="#8b5cf6" stroke="transparent" />
                                )}
                              </Pie>
                              <Tooltip
                                formatter={(value: number) =>
                                  formatCurrency(value)
                                }
                                contentStyle={{
                                  backgroundColor: isDarkMode
                                    ? "#1e293b"
                                    : "#fff",
                                  border: "none",
                                  borderRadius: "16px",
                                  boxShadow: "0 20px 40px rgba(0,0,0,0.15)",
                                  fontSize: "12px",
                                  fontWeight: "900",
                                  padding: "12px",
                                }}
                              />
                            </PieChart>
                          </ResponsiveContainer>
                        </div>

                        <div className="flex flex-col sm:flex-row xl:flex-col gap-2 flex-1 w-full max-w-2xl">
                          <div className="flex-1 flex items-center justify-between p-2 px-3 bg-blue-500/5 dark:bg-blue-500/10 rounded-xl border border-blue-500/10">
                            <div className="flex items-center gap-2.5">
                              <div className="w-2.5 h-2.5 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.6)]" />
                              <div className="flex flex-col">
                                <span className="text-[11px] font-black text-slate-800 dark:text-slate-200 uppercase tracking-tight">
                                  Net Ödeme
                                </span>
                                <span className="text-[8px] text-slate-500 uppercase font-bold tracking-widest">
                                  Bankaya Yatan
                                </span>
                              </div>
                            </div>
                            <span className="text-xs xl:text-sm font-mono font-black text-blue-600 dark:text-blue-400">
                              {formatCurrency(activeResult.netPaid)}
                            </span>
                          </div>

                          <div className="flex-1 flex items-center justify-between p-2 px-3 bg-emerald-500/5 dark:bg-emerald-500/10 rounded-xl border border-emerald-500/10">
                            <div className="flex items-center gap-2.5">
                              <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.6)]" />
                              <div className="flex flex-col">
                                <span className="text-[11px] font-black text-slate-800 dark:text-slate-200 uppercase tracking-tight">
                                  Yemek Ücreti
                                </span>
                                <span className="text-[8px] text-slate-500 uppercase font-bold tracking-widest">
                                  Metropol Kart
                                </span>
                              </div>
                            </div>
                            <span className="text-xs xl:text-sm font-mono font-black text-emerald-600 dark:text-emerald-400">
                              {formatCurrency(activeYemekAmount)}
                            </span>
                          </div>

                          <div className="flex-1 flex items-center justify-between p-2 px-3 bg-rose-500/5 dark:bg-rose-500/10 rounded-xl border border-rose-500/10">
                            <div className="flex items-center gap-2.5">
                              <div className="w-2.5 h-2.5 rounded-full bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.6)]" />
                              <div className="flex flex-col">
                                <span className="text-[11px] font-black text-slate-800 dark:text-slate-200 uppercase tracking-tight">
                                  Toplam Vergi
                                </span>
                                <span className="text-[8px] text-slate-500 uppercase font-bold tracking-widest">
                                  Gelir + Damga
                                </span>
                              </div>
                            </div>
                            <span className="text-xs xl:text-sm font-mono font-black text-rose-600 dark:text-rose-400">
                              {formatCurrency(
                                activeResult.finalIncomeTax +
                                  activeResult.finalStampTax,
                              )}
                            </span>
                          </div>

                          <div className="flex-1 flex items-center justify-between p-2 px-3 bg-amber-500/5 dark:bg-amber-500/10 rounded-xl border border-amber-500/10">
                            <div className="flex items-center gap-2.5">
                              <div className="w-2.5 h-2.5 rounded-full bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.6)]" />
                              <div className="flex flex-col">
                                <span className="text-[11px] font-black text-slate-800 dark:text-slate-200 uppercase tracking-tight">
                                  SGK Primi
                                </span>
                                <span className="text-[8px] text-slate-500 uppercase font-bold tracking-widest">
                                  Çalışan Payı
                                </span>
                              </div>
                            </div>
                            <span className="text-xs xl:text-sm font-mono font-black text-amber-600 dark:text-amber-550">
                              {formatCurrency(
                                activeResult.sgkEmployee +
                                  activeResult.unemploymentEmployee,
                              )}
                            </span>
                          </div>

                          {activeOtherDeductions > 0 && (
                            <div className="flex-1 flex items-center justify-between p-2 px-3 bg-violet-500/5 dark:bg-violet-500/10 rounded-xl border border-violet-500/10">
                              <div className="flex items-center gap-2.5">
                                <div className="w-2.5 h-2.5 rounded-full bg-violet-500 shadow-[0_0_8px_rgba(139,92,246,0.6)]" />
                                <div className="flex flex-col">
                                  <span className="text-[11px] font-black text-slate-800 dark:text-slate-200 uppercase tracking-tight">
                                    Özel Kesintiler
                                  </span>
                                  <span className="text-[8px] text-slate-500 uppercase font-bold tracking-widest">
                                    Sendika / BYS / Ek
                                  </span>
                                </div>
                              </div>
                              <span className="text-xs xl:text-sm font-mono font-black text-violet-600 dark:text-violet-400">
                                {formatCurrency(activeOtherDeductions)}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-center mt-2">
                    <button
                      onClick={exportToPDF}
                      className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-[10px] font-black uppercase tracking-widest rounded-xl transition-all shadow-xs active:scale-95 flex items-center gap-1.5 group cursor-pointer"
                    >
                      <Download
                        size={12}
                        className="group-hover:translate-y-0.5 transition-transform"
                      />
                      PDF DÖNÜŞTÜR
                    </button>
                  </div>
                </div>

                {/* RIGHT: Month Navigation Grid & Info */}
                <div className="w-full lg:w-[360px] bg-white/80 dark:bg-slate-900/60 border-b lg:border-b-0 lg:border-l border-[#E2E8F0] dark:border-white/10 p-4 lg:p-5 space-y-4 shrink-0 lg:order-last order-first">
                  <div className="flex items-center justify-between gap-1.5 flex-wrap">
                    <div className="flex items-center gap-2">
                      <Calendar size={18} className="text-blue-600 dark:text-blue-400 shrink-0" />
                      <h3 className="text-[11px] sm:text-[12px] font-black text-slate-900 dark:text-slate-100 uppercase tracking-widest leading-none">
                        BORDRO DÖNEMİ
                      </h3>
                    </div>
                    
                    <button
                      onClick={applyToAllMonths}
                      className={cn(
                        "px-2.5 py-1 rounded-lg text-[9px] font-black uppercase tracking-wider flex items-center gap-1 transition-all active:scale-95 border cursor-pointer",
                        showAppliedFeedback
                          ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30"
                          : "bg-blue-50 hover:bg-blue-100 dark:bg-blue-500/10 dark:hover:bg-blue-500/20 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-500/25"
                      )}
                      title="Aktif ayın tüm verilerini diğer aylara kopyalar"
                    >
                      {showAppliedFeedback ? (
                        <>
                          <Check size={11} className="text-emerald-600 dark:text-emerald-400" />
                          2026 YILLIK UYGULANDI!
                        </>
                      ) : (
                        <>
                          <Check size={11} className="text-blue-600 dark:text-blue-400" />
                          2026 YILLIK UYGULA
                        </>
                      )}
                    </button>
                  </div>

                  <div className="grid grid-cols-4 gap-2">
                    {shortMonths.map((m, i) => {
                      const isFilled = results[i].totalGross > 0;
                      const isActive = activeMonth === i;
                      const isBonusMonth = (workerType === "shift" || workerType === "non-shift") && [2, 4, 6, 8, 10, 11].includes(i);
                      return (
                        <button
                          key={m}
                          onClick={() => setActiveMonth(i)}
                          className={cn(
                            "relative flex flex-col items-center justify-center pt-3 pb-2 px-1.5 rounded-xl transition-all duration-200 border cursor-pointer group",
                            isActive
                              ? "bg-blue-600 text-white border-blue-700 shadow-xs z-10"
                              : "bg-white dark:bg-slate-800 border-[#E2E8F0] dark:border-white/10 text-slate-700 dark:text-slate-300 hover:bg-blue-50/70 hover:border-blue-300 dark:hover:bg-slate-700/60",
                          )}
                        >
                          {isBonusMonth && (
                            <span
                              className={cn(
                                "absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full",
                                isActive
                                  ? "bg-amber-300"
                                  : "bg-amber-500"
                              )}
                              title="İkramiye Ayı"
                            />
                          )}
                          <span
                            className={cn(
                              "text-[11px] font-black uppercase tracking-wide transition-colors leading-none mb-1.5",
                              isActive
                                ? "text-white"
                                : isBonusMonth
                                  ? "text-amber-600 dark:text-amber-400"
                                  : "text-slate-800 dark:text-slate-200",
                            )}
                          >
                            {m}
                          </span>
                          {isFilled ? (
                            <span
                              className={cn(
                                "text-[9px] sm:text-[9.5px] font-mono font-bold leading-none tabular-nums",
                                isActive
                                  ? "text-blue-100"
                                  : "text-slate-600 dark:text-slate-300",
                              )}
                            >
                              {formatCurrency(results[i].netPaid).split(",")[0]}
                            </span>
                          ) : (
                            <div
                              className={cn(
                                "h-1 w-4 rounded-full mt-1",
                                isActive
                                  ? "bg-white/60"
                                  : "bg-slate-200 dark:bg-slate-700",
                              )}
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  <button
                    onClick={() => clearAllMonths()}
                    className="w-full py-2.5 mt-1 bg-white dark:bg-slate-800 hover:bg-rose-50 dark:hover:bg-rose-500/10 text-[11px] font-black uppercase tracking-widest text-rose-600 hover:text-rose-700 dark:text-rose-400 border border-[#E2E8F0] hover:border-rose-300 dark:border-white/10 rounded-2xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Trash2 size={13} />{" "}
                    <span className="inline">TÜM AYLARI TEMİZLE</span>
                  </button>

                  {workerType === "shift" && (
                    <div className="mt-3 p-4.5 bg-blue-50/60 dark:bg-blue-950/20 rounded-[1.5rem] border border-[#E2E8F0] dark:border-white/10 space-y-4">
                      <div className="flex items-center gap-2.5 pb-2.5 border-b border-[#E2E8F0] dark:border-white/10">
                        <div className="w-6 h-6 rounded-lg bg-blue-600/10 text-blue-700 dark:text-blue-400 flex items-center justify-center">
                          <Info size={14} strokeWidth={2.5} />
                        </div>
                        <span className="text-[11px] xl:text-[12px] font-black text-blue-800 dark:text-blue-300 uppercase tracking-widest leading-none">
                          HESAPLAMA METOTLARI
                        </span>
                      </div>
                      <div className="space-y-3 text-[11px] xl:text-xs text-slate-700 dark:text-slate-300 font-medium leading-relaxed">
                        <div className="flex flex-col gap-1">
                          <span className="font-black text-blue-700 dark:text-blue-400 uppercase text-[10px] tracking-wider leading-none">
                            Vardiya Günü
                          </span>
                          <span>
                            Saatlik Brüt{" "}
                            <strong className="text-slate-900 dark:text-white font-extrabold text-[13px] tabular-nums">
                              {activeMonth <= 1 ? "₺73,67" : activeMonth >= 8 ? "₺98,67" : "₺91,36"}
                            </strong>
                            <span className="text-[11px] text-slate-600 dark:text-slate-300 font-semibold block tabular-nums">
                              {activeMonth <= 1 ? "Günlük: ₺552,53" : activeMonth >= 8 ? "Günlük: ₺740,02" : "Günlük: ₺685,20"}
                            </span>
                          </span>
                        </div>
                        <div className="flex flex-col gap-1">
                          <span className="font-black text-blue-700 dark:text-blue-400 uppercase text-[10px] tracking-wider leading-none">
                            Milli / Resmi Tatil Ücreti
                          </span>
                          <span>
                            Günlük Brüt{" "}
                            <strong className="text-slate-900 dark:text-white font-extrabold text-[13px] tabular-nums">
                              {activeMonth <= 1 ? "₺482,53" : activeMonth >= 8 ? "₺646,27" : "₺598,40"}
                            </strong>
                          </span>
                        </div>
                        <div className="flex flex-col gap-1">
                          <span className="font-black text-blue-700 dark:text-blue-400 uppercase text-[10px] tracking-wider leading-none">
                            Yemek Ücreti
                          </span>
                          <span>
                            Günlük Net{" "}
                            <strong className="text-slate-900 dark:text-white font-extrabold text-[13px] tabular-nums">
                              ₺550,00
                            </strong>
                          </span>
                        </div>
                        <div className="flex flex-col gap-1">
                          <span className="font-black text-blue-700 dark:text-blue-400 uppercase text-[10px] tracking-wider leading-none">
                            Bayram Parası
                          </span>
                          <span>
                            Brüt{" "}
                            <strong className="text-slate-900 dark:text-white font-extrabold text-[13px] tabular-nums">
                              ₺17.875,00
                            </strong>
                          </span>
                        </div>
                        <div className="flex flex-col gap-1">
                          <span className="font-black text-blue-700 dark:text-blue-400 uppercase text-[10px] tracking-wider leading-none">
                            Sendika Aidatı
                          </span>
                          <span className="text-[11px] xl:text-xs">
                            1 günlük brüt maaşın <strong className="text-slate-950 dark:text-white font-black">%80'i alınır.</strong>
                          </span>
                        </div>
                        <div className="flex flex-col gap-1">
                          <span className="font-black text-blue-700 dark:text-blue-400 uppercase text-[10px] tracking-wider leading-none">
                            Servis Ücreti
                          </span>
                          <span className="text-[11px] xl:text-xs">
                            Günlük brüt <strong className="text-slate-950 dark:text-white font-black tabular-nums">{activeMonth <= 1 ? "₺237,75" : "₺362,85"}</strong> tutarındadır. Servis kullanan kişi 13 günlük, servis kullanmayan kişi ise yol gün sayısı (21 gün) kadar alır.
                          </span>
                        </div>
                        <div className="flex flex-col gap-1">
                          <span className="font-black text-blue-700 dark:text-blue-400 uppercase text-[10px] tracking-wider leading-none">
                            İstanbul Tazminatı
                          </span>
                          <span className="text-[11px] xl:text-xs">
                            Brüt maaşın <strong className="text-slate-950 dark:text-white font-black">%6'sı otomatik eklenir.</strong>
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

                  {workerType === "non-shift" && (
                    <div className="mt-3 p-4.5 bg-blue-50/60 dark:bg-blue-950/20 rounded-[1.5rem] border border-[#E2E8F0] dark:border-white/10 space-y-4">
                      <div className="flex items-center gap-2.5 pb-2.5 border-b border-[#E2E8F0] dark:border-white/10">
                        <div className="w-6 h-6 rounded-lg bg-blue-600/10 text-blue-700 dark:text-blue-400 flex items-center justify-center">
                          <Info size={14} strokeWidth={2.5} />
                        </div>
                        <span className="text-[11px] xl:text-[12px] font-black text-blue-800 dark:text-blue-300 uppercase tracking-widest leading-none">
                          HESAPLAMA METOTLARI
                        </span>
                      </div>
                      <div className="space-y-3 text-[11px] xl:text-xs text-slate-700 dark:text-slate-300 font-medium leading-relaxed">
                        <div className="flex flex-col gap-1">
                          <span className="font-black text-blue-700 dark:text-blue-400 uppercase text-[10px] tracking-wider leading-none">
                            Yemek Ücreti
                          </span>
                          <span>
                            Aylık Sabit 21 Gün · Günlük Net{" "}
                            <strong className="text-slate-900 dark:text-white font-extrabold text-[13px] tabular-nums">
                              ₺550,00
                            </strong>
                          </span>
                        </div>
                        <div className="flex flex-col gap-1">
                          <span className="font-black text-blue-700 dark:text-blue-400 uppercase text-[10px] tracking-wider leading-none">
                            Bayram Parası
                          </span>
                          <span>
                            Brüt{" "}
                            <strong className="text-slate-900 dark:text-white font-extrabold text-[13px] tabular-nums">
                              ₺17.875,00
                            </strong>
                          </span>
                        </div>
                        <div className="flex flex-col gap-1">
                          <span className="font-black text-blue-700 dark:text-blue-400 uppercase text-[10px] tracking-wider leading-none">
                            Sendika Aidatı
                          </span>
                          <span className="text-[11px] xl:text-xs">
                            1 günlük brüt maaşın <strong className="text-slate-950 dark:text-white font-black">%80'i alınır.</strong>
                          </span>
                        </div>
                        <div className="flex flex-col gap-1">
                          <span className="font-black text-blue-700 dark:text-blue-400 uppercase text-[10px] tracking-wider leading-none">
                            Servis Ücreti
                          </span>
                          <span className="text-[11px] xl:text-xs">
                            Sabit servis kullanan olarak <strong className="text-slate-950 dark:text-white font-black tabular-nums">{activeMonth <= 1 ? "13 günlük brüt ₺3.090,75" : "13 günlük brüt ₺4.717,05"}</strong> hesaplamaya otomatik dahil edilir.
                          </span>
                        </div>
                        <div className="flex flex-col gap-1">
                          <span className="font-black text-blue-700 dark:text-blue-400 uppercase text-[10px] tracking-wider leading-none">
                            İstanbul Tazminatı
                          </span>
                          <span className="text-[11px] xl:text-xs">
                            Brüt maaşın <strong className="text-slate-950 dark:text-white font-black">%6'sı otomatik eklenir.</strong>
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Yıllık Özet */}
                  <div className="mt-3 p-4.5 bg-blue-50/60 dark:bg-blue-950/20 rounded-[1.5rem] border border-[#E2E8F0] dark:border-white/10 space-y-3.5">
                    <div className="flex items-center gap-2.5 pb-2.5 border-b border-[#E2E8F0] dark:border-white/10">
                      <div className="w-2 h-2 rounded-full bg-blue-600" />
                      <span className="text-[11px] xl:text-[12px] font-black text-blue-800 dark:text-blue-300 uppercase tracking-widest leading-none">
                        Yıllık Özet
                      </span>
                    </div>
                    <div className="space-y-3">
                      <div className="flex flex-col gap-1">
                        <span className="text-[10px] font-black text-slate-600 dark:text-slate-300 uppercase tracking-widest leading-none">
                          Top. Net Maaş
                        </span>
                        <span className="text-sm xl:text-base font-display font-black text-slate-900 dark:text-white leading-none tabular-nums">
                          {formatCurrency(
                            results.reduce((acc, r) => acc + r.netPaid, 0),
                          )}
                        </span>
                      </div>
                      <div className="flex flex-col gap-1">
                        <span className="text-[10px] font-black text-slate-600 dark:text-slate-300 uppercase tracking-widest leading-none">
                          Top. Yemek Kartı
                        </span>
                        <span className="text-sm xl:text-base font-display font-black text-emerald-600 dark:text-emerald-400 leading-none tabular-nums">
                          {formatCurrency(
                            results.reduce((acc, r, i) => {
                              const mInput = monthsData[i];
                              if (!mInput || mInput.baseGross === 0) return acc;
                              const mealDays = workerType === "non-shift"
                                ? 21
                                : workerType === "shift"
                                  ? ((mInput.shiftDays || 0) + (mInput.holidayWorkHours || 0) + (mInput.nationalHolidayDays || 0))
                                  : (mInput.shiftDays || 0);
                              return (
                                acc + mealDays * 550
                              );
                            }, 0),
                          )}
                        </span>
                      </div>
                      <div className="flex flex-col gap-1.5 bg-white/80 dark:bg-slate-800/50 p-2.5 rounded-xl border border-[#E2E8F0] dark:border-white/5">
                        <span className="text-[10px] font-black text-slate-800 dark:text-slate-200 uppercase tracking-widest leading-none">
                          Net + Yemek (Paket)
                        </span>
                        <span className="text-base xl:text-lg font-display font-black text-slate-950 dark:text-white leading-none tabular-nums">
                          {formatCurrency(
                            results.reduce((acc, r) => acc + r.netPaid, 0) +
                              results.reduce((acc, r, i) => {
                                const mInput = monthsData[i];
                                if (!mInput || mInput.baseGross === 0)
                                  return acc;
                                const mealDays = workerType === "non-shift"
                                  ? 21
                                  : workerType === "shift"
                                    ? ((mInput.shiftDays || 0) + (mInput.holidayWorkHours || 0) + (mInput.nationalHolidayDays || 0))
                                    : (mInput.shiftDays || 0);
                                return (
                                  acc + mealDays * 550
                                );
                              }, 0),
                          )}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#E2E8F0] dark:border-white/10">
                        <div className="flex flex-col gap-1">
                          <span className="text-[9px] font-black text-slate-600 dark:text-slate-300 uppercase tracking-widest leading-none">
                            Ort. Net
                          </span>
                          <span className="text-xs xl:text-sm font-display font-black text-slate-700 dark:text-slate-300 leading-none tabular-nums">
                            {formatCurrency(
                              results.reduce((acc, r) => acc + r.netPaid, 0) /
                                12,
                            )}
                          </span>
                        </div>
                        <div className="flex flex-col gap-1">
                          <span className="text-[9px] font-black text-slate-600 dark:text-slate-300 uppercase tracking-widest leading-none">
                            Ort. Paket
                          </span>
                          <span className="text-xs xl:text-sm font-display font-black text-emerald-600 dark:text-emerald-400 leading-none tabular-nums">
                            {formatCurrency(
                              (results.reduce((acc, r) => acc + r.netPaid, 0) +
                                results.reduce((acc, r, i) => {
                                  const mInput = monthsData[i];
                                  if (!mInput || mInput.baseGross === 0)
                                    return acc;
                                  const mealDays = workerType === "non-shift"
                                    ? 21
                                    : workerType === "shift"
                                      ? ((mInput.shiftDays || 0) + (mInput.holidayWorkHours || 0) + (mInput.nationalHolidayDays || 0))
                                      : (mInput.shiftDays || 0);
                                  return (
                                    acc + mealDays * 550
                                  );
                                }, 0)) /
                                12,
                            )}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === "history" && (
              <motion.div
                key="history"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-12 max-w-6xl mx-auto"
              >
                <div className="flex items-center justify-between mb-16">
                  <h2 className="text-5xl font-black text-slate-900 dark:text-white tracking-tighter">
                    Finansal Arşiv
                  </h2>
                  <button
                    onClick={() => setActiveTab("calculator")}
                    className="px-6 py-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-black rounded-xl"
                  >
                    GERİ DÖN
                  </button>
                </div>
                {history.length > 0 ? (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
                    <div className="lg:col-span-12 space-y-6">
                      {history.map((item) => (
                        <div
                          key={item.id}
                          className="bg-white dark:bg-slate-900 p-8 rounded-[2rem] shadow-xs flex items-center justify-between border border-[#E2E8F0] dark:border-white/10"
                        >
                          <div>
                            <span className="text-xs font-black text-blue-600 uppercase mb-1 block">
                              {item.date}
                            </span>
                            <span className="text-3xl font-black font-mono tabular-nums">
                              {formatCurrency(item.netPaid)}
                            </span>
                          </div>
                          <button
                            onClick={() => deleteHistory(item.id)}
                            className="p-4 bg-rose-50 text-rose-600 rounded-full hover:bg-rose-600 hover:text-white transition-all cursor-pointer"
                          >
                            <Trash2 size={20} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-40 border-4 border-dashed border-[#E2E8F0] dark:border-white/10 rounded-[4rem]">
                    <h3 className="text-2xl font-black text-slate-400 dark:text-slate-500">
                      Arşiv Boş
                    </h3>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Sağ Alt Köşe: Kompakt Kapatılabilir Bildirimler (Form Alanlarının Üstüne Binmez) */}
      {(showPrivacyNotice || showSuggestionBox) && (
        <div className="fixed bottom-4 right-4 lg:right-6 z-40 flex flex-col items-end gap-2 pointer-events-none max-w-[310px]">
          {showPrivacyNotice && (
            <div className="pointer-events-auto w-full rounded-2xl p-3 bg-slate-900/95 dark:bg-slate-950/95 border border-slate-700 shadow-lg flex items-start gap-2.5 backdrop-blur-md text-white">
              <div className="w-6 h-6 rounded-lg bg-blue-600/20 text-blue-300 flex items-center justify-center shrink-0 border border-blue-500/30 mt-0.5">
                <Lock size={12} />
              </div>
              <div className="flex-1 min-w-0">
                <span className="text-[9.5px] font-black text-white uppercase tracking-wider block leading-none mb-1">
                  GÜVENLİK VE GİZLİLİK
                </span>
                <p className="text-[10px] text-slate-200 font-medium leading-snug">
                  Verileriniz yalnızca tarayıcınızda (%100 yerel) işlenir; başka hiçbir kullanıcı veya sunucu göremez.
                </p>
              </div>
              <button
                onClick={dismissPrivacyNotice}
                className="text-slate-400 hover:text-white transition-colors p-1 rounded-lg hover:bg-slate-800 cursor-pointer shrink-0"
                title="Kapat"
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          )}

          {showSuggestionBox && (
            <div className="pointer-events-auto bg-slate-900/95 dark:bg-slate-950/95 backdrop-blur-md px-3 py-2 rounded-2xl border border-slate-700 shadow-lg flex items-center gap-2 text-white">
              <button
                onClick={dismissSuggestionBox}
                className="text-slate-400 hover:text-white transition-colors p-1 rounded-lg hover:bg-slate-800 cursor-pointer shrink-0"
                title="Kapat"
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
              <a
                href="mailto:ibrahim.erek@turktelekom.com.tr"
                className="flex items-center gap-2 cursor-pointer group"
              >
                <div className="w-6 h-6 rounded-lg bg-blue-600/20 text-blue-300 flex items-center justify-center shrink-0 border border-blue-500/30">
                  <Info size={12} strokeWidth={2.5} />
                </div>
                <p className="text-[10px] font-bold text-slate-200 group-hover:text-white leading-tight text-right break-words">
                  Öneri ve Talepleriniz için mail iletebilirsiniz.
                </p>
              </a>
            </div>
          )}
        </div>
      )}

      {/* Alt Çubuk: İmza + Küçük Gizlilik Bilgi Rozeti */}
      <footer className="fixed bottom-3 left-4 lg:left-6 z-40 pointer-events-auto flex items-center gap-3">
        {/* Signature & Gizli Yönetici Girişi (3 Tıklama) */}
        <div
          onClick={handleSecretAuthorClick}
          className="opacity-85 hover:opacity-100 transition-all select-none cursor-default"
        >
          <div className="flex flex-col items-start">
            <div className="flex items-center gap-1.5 mb-0.5">
              <span className="text-[8px] font-black tracking-[0.35em] text-slate-600 dark:text-slate-400 uppercase">
                CREATED BY
              </span>
              <span className="text-[8px] font-bold px-1.5 py-0.5 rounded bg-slate-900 border border-slate-700 text-white">
                v{APP_VERSION}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-xl font-black italic tracking-tighter text-slate-950 dark:text-white bg-clip-text text-transparent bg-gradient-to-br from-slate-900 via-blue-600 to-indigo-600 dark:from-white dark:via-blue-400 dark:to-indigo-400 font-serif leading-none">
                Erek
              </span>
            </div>
          </div>
        </div>

        <span
          title="Girdiğiniz veriler tamamen tarayıcınızda (%100 yerel olarak) işlenir; başka hiçbir kullanıcı veya sunucu göremez."
          className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/90 dark:bg-slate-900/90 border border-[#E2E8F0] dark:border-white/10 text-[10px] font-bold text-slate-700 dark:text-slate-300 shadow-xs select-none"
        >
          <Lock size={11} className="text-blue-600 dark:text-blue-400" />
          Gizlilik · %100 Yerel Veri
        </span>
      </footer>

      {/* Güncelleme Notları (Neler Yeni?) Modalı */}
      <AnimatePresence>
        {isChangelogOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={dismissChangelogModal}
            className="fixed inset-0 z-[70] bg-slate-950/55 backdrop-blur-xs flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 6 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-[1.75rem] bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-white/10 shadow-2xl overflow-hidden"
            >
              <div className="px-6 py-5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center shrink-0">
                    <Sparkles size={20} />
                  </div>
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-[0.22em] text-blue-100 block leading-none mb-1">
                      NELER YENİ?
                    </span>
                    <h3 className="text-base sm:text-lg font-display font-black tracking-tight leading-tight">
                      Güncelleme Notları (v{APP_VERSION})
                    </h3>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={dismissChangelogModal}
                  className="p-1.5 rounded-xl text-white/80 hover:text-white hover:bg-white/15 transition-colors cursor-pointer"
                  title="Kapat"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="p-6 space-y-4">
                <ul className="space-y-3">
                  {(activeChangelog?.items || []).map((item, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-3 text-[13px] text-slate-700 dark:text-slate-200 font-medium leading-relaxed"
                    >
                      <span className="w-5 h-5 rounded-full bg-blue-50 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400 border border-blue-200/80 dark:border-blue-500/30 flex items-center justify-center shrink-0 mt-0.5">
                        <Check size={12} strokeWidth={3} />
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={dismissChangelogModal}
                    className="w-full py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-black uppercase tracking-wider shadow-sm active:scale-[0.99] transition-all cursor-pointer"
                  >
                    Tamam, Anladım
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Admin Panel Modal */}
      <AdminModal
        isOpen={isAdminModalOpen}
        onClose={() => setIsAdminModalOpen(false)}
      />

    </div>
  );
}
