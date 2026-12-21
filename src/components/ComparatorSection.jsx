import React from 'react';
import { Award, Trash2 } from 'lucide-react';
import clsx from 'clsx';
import { useLanguage } from '../i18n/LanguageContext';

const ComparatorSection = ({ savedOffers, removeOffer }) => {
  const { t, formatCurrency } = useLanguage();

  if (savedOffers.length === 0) return null;

  // Helpers to find best values
  const calculateLoanTotal = (offer) => {
    // Sum of all payments (Principal + Interest) from the schedule
    if (offer.results.schedule) {
      return offer.results.schedule.reduce((acc, year) => acc + year.interest + year.principal, 0);
    }
    // Fallback if no schedule (shouldn't happen)
    return offer.results.monthlyPayment * offer.data.years * 12;
  };

  const calculateGlobalTotal = (offer) => {
    return calculateLoanTotal(offer) + (offer.results.expenses.total || 0);
  };

  // Find minimums
  const minPayment = Math.min(...savedOffers.map(o => o.results.monthlyPayment));
  const minGlobalTotal = Math.min(...savedOffers.map(o => calculateGlobalTotal(o)));
  const minRate = Math.min(...savedOffers.map(o => o.results.effectiveRate));

  return (
    <div className="panel space-y-6 overflow-hidden p-6 md:p-8">
      <h3 className="eyebrow flex items-center gap-2">
        <Award size={14} className="text-accent" />
        {t('compare.title')}
      </h3>

      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead>
            <tr className="border-b border-white/10 font-mono text-[11px] uppercase tracking-[0.16em] text-paper/50">
              <th className="py-4 px-4 font-semibold">{t('compare.offer')}</th>
              <th className="py-4 px-4 font-semibold">{t('compare.type')}</th>
              <th className="py-4 px-4 font-semibold text-right">{t('compare.monthly')}</th>
              <th className="py-4 px-4 font-semibold text-right">{t('compare.rate')}</th>
              <th className="py-4 px-4 font-semibold text-right">{t('compare.loanTotal')}</th>
              <th className="py-4 px-4 font-semibold text-right hidden md:table-cell">{t('compare.upfront')}</th>
              <th className="py-4 px-4"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {savedOffers.map((offer) => {
               const payment = offer.results.monthlyPayment;
               // Average rate if mixed? No, initial effective rate is standard to show, maybe show both?
               // For simplicity, let's keep showing effectiveRate (initial) but user knows it varies.
               const rate = offer.results.effectiveRate;
               
               const loanTotal = calculateLoanTotal(offer);
               const globalTotal = calculateGlobalTotal(offer);
               
               const isBestPayment = payment === minPayment;
               const isBestOption = globalTotal === minGlobalTotal; // Based on Global Cost (Loan + Expenses)
               
               // const isBestRate = rate === minRate; // Not as relevant if we have Best Option

               return (
                 <tr key={offer.id} className={clsx("border-l-2 transition-colors hover:bg-white/[0.03]", isBestOption ? "border-gain bg-gain/[0.05]" : "border-transparent")}>
                   <td className="py-4 px-4">
                      <div className="font-display text-xl">{offer.name}</div>
                      {isBestOption && (
                        <span className="inline-block mt-1 rounded-full border border-gain/40 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-gain">
                          {t('compare.best')}
                        </span>
                      )}
                   </td>
                   <td className="py-4 px-4 text-paper/60">{t(`type.${offer.data.mortgageType}`)}</td>
                   
                   <td className="py-4 px-4 text-right">
                     <div className={clsx("inline-flex flex-col items-end", "font-mono", isBestPayment && "text-accent")}>
                        {formatCurrency(payment)}
                        {isBestPayment && <span className="mt-1 rounded-full border border-accent/40 px-2 font-mono text-[10px] text-accent">{t('compare.lowestPayment')}</span>}
                     </div>
                   </td>

                   <td className="py-4 px-4 text-right font-mono text-paper/70">
                        {rate.toFixed(2)}%
                   </td>

                   <td className="py-4 px-4 text-right">
                      <div className={clsx("font-mono", isBestOption ? "text-gain" : "text-paper/80")}>
                        {formatCurrency(loanTotal)}
                      </div>
                      <div className="font-mono text-[10px] text-paper/40">
                        {t('compare.withExpenses', { amount: formatCurrency(globalTotal) })}
                      </div>
                   </td>

                   <td className="hidden py-4 px-4 text-right font-mono text-paper/60 md:table-cell">
                      {formatCurrency(offer.results.expenses.total)}
                   </td>

                   <td className="py-4 px-4 text-right">
                     <button 
                       onClick={() => removeOffer(offer.id)}
                       aria-label={t('action.delete')}
                       className="rounded-lg p-2 text-paper/30 transition-colors hover:bg-loss/10 hover:text-loss"
                     >
                       <Trash2 size={16} />
                     </button>
                   </td>
                 </tr>
               )
            })}
          </tbody>
        </table>
      </div>
      
    </div>
  );
};

export default ComparatorSection;
