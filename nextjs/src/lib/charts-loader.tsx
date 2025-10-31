"use client";
import dynamic from "next/dynamic";

type RechartsModule = typeof import("recharts");

// Typed helper to dynamically import named Recharts components with a null fallback during load
// Using explicit any here to handle Recharts' complex component types
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function lazy(pick: (m: RechartsModule) => any): any {
  return dynamic(() => import("recharts").then((m) => ({ default: pick(m) })), {
    ssr: false,
    loading: () => null,
  });
}

export const ResponsiveContainer = lazy((m) => m.ResponsiveContainer);
export const AreaChart = lazy((m) => m.AreaChart);
export const Area = lazy((m) => m.Area);
export const LineChart = lazy((m) => m.LineChart);
export const Line = lazy((m) => m.Line);
export const CartesianGrid = lazy((m) => m.CartesianGrid);
export const XAxis = lazy((m) => m.XAxis);
export const YAxis = lazy((m) => m.YAxis);
export const Tooltip = lazy((m) => m.Tooltip);
export const Legend = lazy((m) => m.Legend);
export const BarChart = lazy((m) => m.BarChart);
export const Bar = lazy((m) => m.Bar);
export const PieChart = lazy((m) => m.PieChart);
export const Pie = lazy((m) => m.Pie);
