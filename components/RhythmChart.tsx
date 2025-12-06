"use client";

import { useEffect, useRef } from 'react';
import { Chart, BarController, BarElement, CategoryScale, LinearScale, Tooltip } from 'chart.js';
import type { Lang } from '@/lib/music';

Chart.register(BarController, BarElement, CategoryScale, LinearScale, Tooltip);

interface RhythmChartProps {
  lang: Lang;
}

const datasets = {
  zh: { label: '拍数 (Beats)', data: [4, 2, 1, 0.5, 0.25] },
  en: { label: 'Beats', data: [4, 2, 1, 0.5, 0.25] }
};

export default function RhythmChart({ lang }: RhythmChartProps) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  const chartRef = useRef<Chart | null>(null);

  useEffect(() => {
    if (!ref.current) return;
    if (chartRef.current) chartRef.current.destroy();

    chartRef.current = new Chart(ref.current, {
      type: 'bar',
      data: {
        labels: ['1', '1/2', '1/4', '1/8', '1/16'],
        datasets: [
          {
            label: datasets[lang].label,
            data: datasets[lang].data,
            backgroundColor: 'rgba(244, 63, 94, 0.5)',
            borderColor: 'rgba(244, 63, 94, 1)',
            borderWidth: 1
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } }
      }
    });

    return () => chartRef.current?.destroy();
  }, [lang]);

  return <canvas ref={ref} className="w-full h-full" />;
}
