"use client";

import { LayoutOptions } from "../Dashboard";

interface DashboardHeaderProps {
  layout: LayoutOptions;
  setLayout: (layout: LayoutOptions) => void;
}

export function DashboardHeader({ layout, setLayout }: DashboardHeaderProps) {
  return (
    <header className="mb-8 border-b pb-4 flex items-center justify-between">
      <h1 className="text-3xl font-extrabold text-slate-800">
        Activity Dashboard
      </h1>
      <div className="flex bg-slate-200 p-1 rounded-md">
        <button
          onClick={() => setLayout(LayoutOptions.Grid)}
          className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
            layout === LayoutOptions.Grid
              ? "bg-white text-slate-900 shadow-sm"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          Grid
        </button>
        <button
          onClick={() => setLayout(LayoutOptions.Calender)}
          className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
            layout === LayoutOptions.Calender
              ? "bg-white text-slate-900 shadow-sm"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          Calendar
        </button>
      </div>
    </header>
  );
}
