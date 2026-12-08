import { SlidersHorizontal } from "lucide-react";
import type { ActiveView } from "../types";

interface TopBarProps {
  activeView: ActiveView;
  onChangeView: (view: ActiveView) => void;
  onOpenSettings: () => void;
}

const NAV_ITEMS: Array<{ id: ActiveView; label: string }> = [
  { id: "interview", label: "跨時空採訪" },
  { id: "guide", label: "學習導覽" },
  { id: "notes", label: "採訪筆記" },
];

export function TopBar({ activeView, onChangeView, onOpenSettings }: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#1A2945] bg-[#060A14]/95 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-4 px-4 sm:h-16 sm:gap-8 sm:px-6 lg:px-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => onChangeView("interview")}
          className="font-display whitespace-nowrap shrink-0 text-base font-bold tracking-tight text-slate-50 transition-colors hover:text-sky-300 sm:text-lg"
        >
          名人跨時空對話
        </button>

        {/* Zone 2: Clean Single-Line Navigation Links */}
        <nav aria-label="主要導覽" className="flex items-center gap-4 sm:gap-7">
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onChangeView(item.id)}
                aria-current={isActive ? "page" : undefined}
                className={`relative whitespace-nowrap shrink-0 py-2 text-sm font-medium transition-colors sm:text-[15px] ${
                  isActive
                    ? "text-sky-300"
                    : "text-slate-300 hover:text-slate-50"
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[11px] h-0.5 bg-sky-400 sm:-bottom-[15px]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Utility Action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenSettings}
            className="inline-flex min-h-[40px] items-center gap-2 whitespace-nowrap shrink-0 rounded-lg border border-sky-400/35 bg-sky-500/15 px-3.5 py-2 text-sm font-medium text-sky-200 transition-colors hover:border-sky-300/60 hover:bg-sky-500/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 sm:px-4"
          >
            <SlidersHorizontal className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>課堂設定</span>
          </button>
        </div>
      </div>
    </header>
  );
}
