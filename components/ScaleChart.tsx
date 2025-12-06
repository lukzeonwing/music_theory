"use client";

import { useEffect, useRef } from 'react';
import { Chart, LineController, LineElement, PointElement, CategoryScale, LinearScale, Filler, Tooltip } from 'chart.js';
import type { ScaleType } from '@/lib/music';

Chart.register(LineController, LineElement, PointElement, CategoryScale, LinearScale, Filler, Tooltip);

interface ScaleChartProps {
  data: number[];
  type: ScaleType;
}

export default function ScaleChart({ data, type }: ScaleChartProps) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  const chartRef = useRef<Chart | null>(null);

  useEffect(() => {
    if (!ref.current) return;
    if (chartRef.current) chartRef.current.destroy();

    chartRef.current = new Chart(ref.current, {
      type: 'line',
      data: {
        labels: ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'],
        datasets: [
          {
            label: type === 'major' ? 'Major' : 'Minor',
            data,
            borderColor: '#10b981',
            backgroundColor: 'rgba(16, 185, 129, 0.1)',
            fill: true,
            tension: 0.1
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: { y: { min: 0, max: 13 } },
        plugins: { legend: { display: false } }
      }
    });

    return () => chartRef.current?.destroy();
  }, [data, type]);

  return <canvas ref={ref} className="w-full h-full" />;
}
