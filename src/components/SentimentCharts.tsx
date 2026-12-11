'use client';

import { useSyncExternalStore } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { AnalysisSessionRecord } from '@/src/types/feedback.ts';

function subscribeNoop() {
  return () => {};
}

function useIsClientMounted() {
  return useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  );
}

const SENTIMENT_COLORS = {
  Positive: '#10B981',
  Neutral: '#D97706',
  Negative: '#E11D48',
};

interface SentimentDistributionChartProps {
  positive: number;
  neutral: number;
  negative: number;
}

export function SentimentDistributionChart({
  positive,
  neutral,
  negative,
}: SentimentDistributionChartProps) {
  const mounted = useIsClientMounted();
  const total = positive + neutral + negative;
  const posPct = total > 0 ? Math.round((positive / total) * 100) : 0;
  const negPct = total > 0 ? Math.round((negative / total) * 100) : 0;
  const neuPct = total > 0 ? Math.max(0, 100 - posPct - negPct) : 0;

  const data = [
    { name: 'Positive', value: positive, pct: posPct, color: SENTIMENT_COLORS.Positive },
    { name: 'Neutral', value: neutral, pct: neuPct, color: SENTIMENT_COLORS.Neutral },
    { name: 'Negative', value: negative, pct: negPct, color: SENTIMENT_COLORS.Negative },
  ];

  if (total === 0) {
    return (
      <div className="flex h-56 items-center justify-center text-sm text-slate-400">
        No sentiment data available yet.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-12 items-center">
      <div className="sm:col-span-6 h-52 min-w-0">
        {mounted ? (
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                dataKey="value"
                nameKey="name"
                innerRadius={52}
                outerRadius={78}
                paddingAngle={3}
                strokeWidth={0}
                isAnimationActive={false}
              >
                {data.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value) => [`${Number(value ?? 0)} responses`, 'Count']}
                contentStyle={{
                  backgroundColor: '#FFFFFF',
                  borderColor: '#DDD6FE',
                  borderRadius: '8px',
                  fontSize: '12px',
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-full w-full rounded-lg bg-violet-50/50 animate-pulse" />
        )}
      </div>

      <div className="sm:col-span-6 space-y-3">
        {data.map((item) => (
          <div key={item.name} className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-2 font-medium text-slate-700">
                <span
                  className="h-2.5 w-2.5 rounded-xs inline-block"
                  style={{ backgroundColor: item.color }}
                />
                {item.name}
              </span>
              <span className="font-mono text-slate-700 tabular-nums">
                {item.value} /{' '}
                <span className="font-semibold text-slate-950">{item.pct}%</span>
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{ width: `${item.pct}%`, backgroundColor: item.color }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

interface TopicsFrequencyChartProps {
  topics: Array<{ topic: string; count: number }>;
}

export function TopicsFrequencyChart({ topics }: TopicsFrequencyChartProps) {
  const mounted = useIsClientMounted();

  if (topics.length === 0) {
    return (
      <div className="flex h-56 items-center justify-center text-sm text-slate-400">
        No recurring topics extracted yet.
      </div>
    );
  }

  return (
    <div className="h-56 w-full min-w-0">
      {mounted ? (
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={topics.slice(0, 6)}
            layout="vertical"
            margin={{ top: 4, right: 20, left: 10, bottom: 4 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#EDE9FE" horizontal={false} />
            <XAxis
              type="number"
              allowDecimals={false}
              tick={{ fontSize: 11, fill: '#64748B' }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              type="category"
              dataKey="topic"
              width={136}
              tick={{ fontSize: 11, fill: '#334155' }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              formatter={(value) => [`${Number(value ?? 0)} mentions`, 'Frequency']}
              contentStyle={{
                backgroundColor: '#FFFFFF',
                borderColor: '#DDD6FE',
                borderRadius: '8px',
                fontSize: '12px',
              }}
            />
            <Bar
              dataKey="count"
              fill="#6D28D9"
              radius={[0, 4, 4, 0]}
              barSize={18}
              isAnimationActive={false}
            />
          </BarChart>
        </ResponsiveContainer>
      ) : (
        <div className="h-full w-full rounded-lg bg-violet-50/50 animate-pulse" />
      )}
    </div>
  );
}

interface SentimentHistoryChartProps {
  sessions: AnalysisSessionRecord[];
}

export function SentimentHistoryChart({ sessions }: SentimentHistoryChartProps) {
  const mounted = useIsClientMounted();

  if (sessions.length === 0) {
    return (
      <div className="flex h-56 items-center justify-center text-sm text-slate-400">
        No analysis history available.
      </div>
    );
  }

  const chartData = [...sessions]
    .slice(0, 8)
    .reverse()
    .map((s) => ({
      name: s.title.length > 18 ? `${s.title.slice(0, 17)}…` : s.title,
      Positive: s.positiveCount,
      Neutral: s.neutralCount,
      Negative: s.negativeCount,
    }));

  return (
    <div className="h-56 w-full min-w-0">
      {mounted ? (
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={chartData}
            margin={{ top: 8, right: 12, left: -16, bottom: 4 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#EDE9FE" vertical={false} />
            <XAxis
              dataKey="name"
              tick={{ fontSize: 11, fill: '#475569' }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              allowDecimals={false}
              tick={{ fontSize: 11, fill: '#64748B' }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#FFFFFF',
                borderColor: '#DDD6FE',
                borderRadius: '8px',
                fontSize: '12px',
              }}
            />
            <Bar
              dataKey="Positive"
              stackId="a"
              fill={SENTIMENT_COLORS.Positive}
              maxBarSize={48}
              isAnimationActive={false}
            />
            <Bar
              dataKey="Neutral"
              stackId="a"
              fill={SENTIMENT_COLORS.Neutral}
              maxBarSize={48}
              isAnimationActive={false}
            />
            <Bar
              dataKey="Negative"
              stackId="a"
              fill={SENTIMENT_COLORS.Negative}
              radius={[4, 4, 0, 0]}
              maxBarSize={48}
              isAnimationActive={false}
            />
          </BarChart>
        </ResponsiveContainer>
      ) : (
        <div className="h-full w-full rounded-lg bg-violet-50/50 animate-pulse" />
      )}
    </div>
  );
}
