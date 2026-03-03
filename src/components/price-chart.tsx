"use client";

import { useState, useEffect } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

interface Snapshot {
  price: number;
  source: string;
  capturedAt: string;
  airline?: string | null;
}

export function PriceChart({ snapshots }: { snapshots: Snapshot[] }) {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);

  if (snapshots.length === 0) {
    return (
      <p className="py-8 text-center text-sm text-zinc-400">
        No hay datos para graficar
      </p>
    );
  }

  if (!ready) {
    return <div style={{ width: "100%", height: 300 }} />;
  }

  const sorted = [...snapshots].sort(
    (a, b) =>
      new Date(a.capturedAt).getTime() - new Date(b.capturedAt).getTime()
  );

  const data = sorted.map((s) => ({
    date: new Date(s.capturedAt).toLocaleDateString("es-MX", {
      day: "2-digit",
      month: "short",
    }),
    precio: s.price,
  }));

  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="date" fontSize={12} />
        <YAxis
          fontSize={12}
          tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
        />
        <Tooltip
          formatter={(value) => [
            `$${Number(value).toLocaleString("es-MX")} MXN`,
            "Precio",
          ]}
        />
        <Line
          type="monotone"
          dataKey="precio"
          stroke="#2563eb"
          strokeWidth={2}
          dot={{ r: 4 }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
