import { useEffect, useMemo, useRef, useState } from 'react';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend, Filler } from 'chart.js';
import { Line, Bar } from 'react-chartjs-2';
import { ArrowUpRight } from 'lucide-react';
import ComparatorSection from './ComparatorSection';
import { useLanguage } from '../i18n/LanguageContext';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend, Filler);

ChartJS.defaults.color = 'rgba(244, 241, 234, 0.5)';
ChartJS.defaults.font.family = '"JetBrains Mono", ui-monospace, monospace';
ChartJS.defaults.font.size = 11;

const GRID = 'rgba(255, 255, 255, 0.06)';
const ACCENT = '#a5b4fc';

const tooltip = (formatCurrency) => ({
  mode: 'index',
  intersect: false,
  backgroundColor: '#12122a',
  borderColor: 'rgba(255,255,255,.12)',
  borderWidth: 1,
  padding: 12,
  titleColor: '#f4f1ea',
  bodyColor: 'rgba(244,241,234,.75)',
  callbacks: { label: (ctx) => `${ctx.dataset.label}: ${formatCurrency(ctx.raw)}` },
});

// Eases the displayed value toward the target so slider changes feel physical
const useCountUp = (target, duration = 450) => {
  const [value, setValue] = useState(target);
  const from = useRef(target);

  useEffect(() => {
    const ms = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : duration;
    const start = performance.now();
    const origin = from.current;
    let raf;
    const tick = (now) => {
      const p = ms ? Math.min((now - start) / ms, 1) : 1;
      const v = origin + (target - origin) * (1 - Math.pow(1 - p, 3));
      from.current = v;
      setValue(v);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);

  return value;
};

const ResultsSection = ({ results, data, saveOffer, savedOffers, removeOffer }) => {
  const { t, formatCurrency } = useLanguage();
  const monthly = useCountUp(results.monthlyPayment);

  const chartData = useMemo(() => ({
    labels: results.schedule.map(y => t('chart.year', { n: y.year })),
    datasets: [{
      label: t('chart.outstanding'),
      data: results.schedule.map(y => y.remainingBalance),
      borderColor: ACCENT,
      borderWidth: 2,
      pointRadius: 0,
      pointHoverRadius: 5,
      pointHoverBackgroundColor: '#f4f1ea',
      backgroundColor: (ctx) => {
        const { chart } = ctx;
        if (!chart.chartArea) return 'rgba(165,180,252,.1)';
        const g = chart.ctx.createLinearGradient(0, chart.chartArea.top, 0, chart.chartArea.bottom);
        g.addColorStop(0, 'rgba(129,140,248,.4)');
        g.addColorStop(1, 'rgba(129,140,248,0)');
        return g;
      },
      fill: true,
      tension: 0.4,
    }],
  }), [results.schedule, t]);

  const breakdownData = useMemo(() => ({
    labels: results.schedule.map(y => t('chart.year', { n: y.year })),
    datasets: [
      { label: t('chart.interest'), data: results.schedule.map(y => y.interest), backgroundColor: 'rgba(252,165,165,.75)', stack: 's', borderRadius: 2 },
      { label: t('chart.principal'), data: results.schedule.map(y => y.principal), backgroundColor: 'rgba(165,180,252,.85)', stack: 's', borderRadius: 2 },
    ],
  }), [results.schedule, t]);

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false }, tooltip: tooltip(formatCurrency) },
    scales: {
      x: { grid: { display: false }, border: { display: false }, ticks: { maxTicksLimit: 6 } },
      y: { grid: { color: GRID }, border: { display: false }, ticks: { callback: (val) => `${val / 1000}k` } },
    },
    interaction: { mode: 'nearest', axis: 'x', intersect: false },
  };

  const barOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'top', align: 'end', labels: { boxWidth: 8, boxHeight: 8, usePointStyle: true, pointStyle: 'circle' } },
      tooltip: tooltip(formatCurrency),
    },
    scales: {
      x: { stacked: true, grid: { display: false }, border: { display: false }, ticks: { maxTicksLimit: 10 } },
      y: { stacked: true, grid: { color: GRID }, border: { display: false }, ticks: { maxTicksLimit: 6, callback: (val) => `${val / 1000}k` } },
    },
  };

  const expenses = [
    [t('results.itp'), results.expenses.itp],
    [t('results.notary'), results.expenses.notary],
    [t('results.registry'), results.expenses.registry],
    [t('results.management'), results.expenses.management],
  ];

  return (
    <div className="space-y-6">
      {/* Main Result */}
      <div className="panel relative overflow-hidden p-8 md:p-10">
        <div aria-hidden className="absolute -top-24 -right-24 h-72 w-72 rounded-full bg-indigo-500/30 blur-3xl" />
        <div className="relative flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <div>
            <p className="eyebrow">{t('results.monthly')}</p>
            <h2 className="mt-3 font-display text-7xl leading-none tracking-tight tabular-nums md:text-8xl lg:text-9xl">
              {formatCurrency(monthly).replace('€', '').trim()}
              <span className="ml-2 font-sans text-2xl text-paper/50">{t('results.perMonth')}</span>
            </h2>
            <div className="mt-6 flex flex-wrap gap-2">
              <span className="chip">{t('results.apr')} {(results.effectiveRate + 0.2).toFixed(2)}%</span>
              <span className="chip">{t('results.tin')} {results.effectiveRate.toFixed(2)}%</span>
            </div>
          </div>
          <div className="flex flex-col gap-6 md:items-end md:text-right">
            <button
              onClick={saveOffer}
              className="group flex items-center gap-2 self-start rounded-full bg-paper px-5 py-2.5 text-sm font-semibold text-ink transition-all hover:shadow-[0_0_32px_rgba(165,180,252,.5)] md:self-end"
            >
              {t('results.save')}
              <ArrowUpRight size={16} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </button>
            <div>
              <div className="eyebrow">{t('results.totalRepay')}</div>
              <div className="mt-1 font-display text-4xl">
                {formatCurrency(results.monthlyPayment * data.years * 12)}
              </div>
            </div>
          </div>
        </div>
      </div>

      {savedOffers && savedOffers.length > 0 && (
        <div className="animate-fade-in-up">
          <ComparatorSection savedOffers={savedOffers} removeOffer={removeOffer} />
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="panel p-6 md:p-8">
          <h3 className="eyebrow mb-6">{t('results.expensesBreakdown')}</h3>
          <dl className="space-y-4">
            {expenses.map(([label, value]) => (
              <div key={label} className="flex items-baseline gap-3 text-sm">
                <dt className="text-paper/70">{label}</dt>
                <span aria-hidden className="flex-1 border-b border-dotted border-white/15" />
                <dd className="font-mono text-paper">{formatCurrency(value)}</dd>
              </div>
            ))}
            <div className="flex items-baseline justify-between border-t border-white/10 pt-4">
              <dt className="text-sm font-medium">{t('results.totalExpenses')}</dt>
              <dd className="font-display text-3xl">{formatCurrency(results.expenses.total)}</dd>
            </div>
          </dl>
        </div>

        <div className="panel flex flex-col justify-between p-6 md:p-8">
          <h3 className="eyebrow mb-6">{t('results.needTotal')}</h3>
          <dl className="space-y-4 text-sm">
            <div className="flex justify-between text-paper/70">
              <dt>{t('results.downPayment')}</dt>
              <dd className="font-mono">{formatCurrency(data.savings)}</dd>
            </div>
            <div className="flex justify-between text-paper/70">
              <dt>{t('results.expensesTaxes')}</dt>
              <dd className="font-mono">{formatCurrency(results.expenses.total)}</dd>
            </div>
            <div className="flex items-baseline justify-between border-t border-white/10 pt-4">
              <dt className="font-medium">{t('results.savingsNeeded')}</dt>
              <dd className="font-display text-4xl text-accent">{formatCurrency(data.savings + results.expenses.total)}</dd>
            </div>
          </dl>
          <p className="mt-6 font-mono text-[11px] text-paper/40">{t('results.disclaimer')}</p>
        </div>
      </div>

      <div className="panel p-6 md:p-8">
        <h3 className="eyebrow mb-6">{t('results.debtEvolution')}</h3>
        <div className="h-[340px] w-full">
          <Line data={chartData} options={chartOptions} />
        </div>
      </div>

      <div className="panel p-6 md:p-8">
        <h3 className="eyebrow mb-6">{t('results.interestVsPrincipal')}</h3>
        <div className="h-[340px] w-full">
          <Bar data={breakdownData} options={barOptions} />
        </div>
      </div>
    </div>
  );
};

export default ResultsSection;
