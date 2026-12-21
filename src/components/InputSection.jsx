import { Check, Plus, Trash2, TrendingUp, TrendingDown } from 'lucide-react';
import { calculateBonusProfitability } from '../utils/mortgageCalculations';
import clsx from 'clsx';
import { useLanguage } from '../i18n/LanguageContext';

const SliderField = ({ label, unit, value, onChange, min, max, step }) => (
  <div className="space-y-3">
    <label className="eyebrow block">{label}</label>
    <div className="field">
      <input type="number" value={value} onChange={(e) => onChange(Number(e.target.value))} aria-label={label} />
      <span className="font-mono text-xs text-paper/50">{unit}</span>
    </div>
    <input
      type="range" min={min} max={max} step={step} value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      aria-label={label}
      className="input-slider"
    />
  </div>
);

const InputSection = ({ data, updateData, updateBonus, toggleBonus, addBonus, removeBonus, currentEffectiveRate, principal }) => {
  const { t, formatCurrency } = useLanguage();

  return (
    <div className="panel space-y-8 p-6 md:p-8">

      {/* Mortgage Type Tabs */}
      <div className="flex rounded-full border border-white/10 p-1">
        {['fixed', 'variable', 'mixed'].map((type) => (
          <button
            key={type}
            onClick={() => updateData('mortgageType', type)}
            aria-pressed={data.mortgageType === type}
            className={clsx(
              "flex-1 rounded-full py-2.5 text-sm font-medium transition-all duration-300",
              data.mortgageType === type
                ? "bg-paper text-ink shadow-[0_0_24px_rgba(165,180,252,.35)]"
                : "text-paper/60 hover:text-paper"
            )}
          >
            {t(`type.${type}`)}
          </button>
        ))}
      </div>

      <SliderField
        label={t('input.propertyPrice')} unit="€" value={data.propertyPrice}
        onChange={(v) => updateData('propertyPrice', v)} min="50000" max="1000000" step="1000"
      />
      <SliderField
        label={t('input.savings')} unit="€" value={data.savings}
        onChange={(v) => updateData('savings', v)} min="0" max={data.propertyPrice * 0.8} step="1000"
      />
      <SliderField
        label={t('input.years')} unit={t('input.yearsUnit')} value={data.years}
        onChange={(v) => updateData('years', v)} min="5" max="40" step="1"
      />

      {/* Fixed Period (Mixed Only) */}
      {data.mortgageType === 'mixed' && (
        <div className="animate-fade-in">
          <SliderField
            label={t('input.fixedPeriod')} unit={t('input.fixedYearsUnit')} value={data.fixedYears}
            onChange={(v) => updateData('fixedYears', v)} min="1" max={data.years - 1} step="1"
          />
        </div>
      )}

      {/* Interest Rate Inputs */}
      <div className="space-y-4 rounded-2xl border border-white/10 p-5">
        <span className="eyebrow block">{t('input.interest')}</span>

        {(data.mortgageType === 'fixed' || data.mortgageType === 'mixed') && (
           <div className="flex items-center justify-between">
             <label className="text-sm text-paper/70">
                {data.mortgageType === 'mixed' ? t('input.fixedRateInitial') : t('input.fixedRate')}
             </label>
             <input
               type="number" step="0.05" value={data.baseRateFixed}
               onChange={(e) => updateData('baseRateFixed', Number(e.target.value))}
               className="mini-input"
             />
           </div>
        )}

        {data.mortgageType === 'mixed' && <hr className="border-white/10" />}

        {(data.mortgageType === 'variable' || data.mortgageType === 'mixed') && (
           <div className="space-y-3">
             {data.mortgageType === 'mixed' && (
                <label className="eyebrow block">{t('input.variableRest')}</label>
             )}
             <div className="flex items-center justify-between">
               <label className="text-sm text-paper/70">{t('input.euribor')}</label>
               <input
                 type="number" step="0.05" value={data.euribor}
                 onChange={(e) => updateData('euribor', Number(e.target.value))}
                 className="mini-input"
               />
             </div>
             <div className="flex items-center justify-between">
               <label className="text-sm text-paper/70">{t('input.spread')}</label>
               <input
                 type="number" step="0.05" value={data.baseRateVarSpread}
                 onChange={(e) => updateData('baseRateVarSpread', Number(e.target.value))}
                 className="mini-input"
               />
             </div>
             <div className="text-right font-mono text-xs text-paper/50">
               {t('input.totalVariable')}: <span className="text-accent">{(data.euribor + data.baseRateVarSpread).toFixed(2)}%</span>
             </div>
           </div>
        )}
      </div>

      {/* Editable Bonuses */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="eyebrow">{t('input.bonuses')}</h3>
          <button
            onClick={addBonus}
            className="flex items-center gap-1 rounded-full border border-white/15 px-3 py-1 text-xs text-paper/80 transition-colors hover:border-accent hover:text-accent"
          >
            <Plus size={14} /> {t('input.addBonus')}
          </button>
        </div>

        <div className="space-y-3">
          {data.bonuses.map((bonus, index) => {
            // Marginal gain of this bonus: compare against the rate without it
            const rateWithoutThis = currentEffectiveRate + (bonus.checked ? bonus.discount : 0);

            const analysis = calculateBonusProfitability({
              principal,
              years: data.years,
              baseRate: rateWithoutThis,
              bonusDiscount: bonus.discount,
              annualCost: bonus.cost
            });

            return (
              <div
                key={bonus.id}
                className={clsx(
                  "group relative space-y-3 rounded-2xl border p-3 transition-all",
                  bonus.checked ? "border-accent/40 bg-accent/[0.06]" : "border-white/10"
                )}
              >
                <div className="flex items-center justify-between">
                  <div className="flex flex-1 items-center gap-3">
                    <button
                      onClick={() => toggleBonus(index)}
                      aria-pressed={bonus.checked}
                      aria-label={bonus.name ?? t(`bonus.${bonus.id}`)}
                      className={clsx(
                        "grid h-5 w-5 place-items-center rounded-full border transition-colors",
                        bonus.checked ? "border-accent bg-accent text-ink" : "border-white/30"
                      )}
                    >
                      {bonus.checked && <Check size={12} strokeWidth={3} />}
                    </button>
                    <input
                      type="text"
                      value={bonus.name ?? t(`bonus.${bonus.id}`)}
                      onChange={(e) => updateBonus(index, 'name', e.target.value)}
                      className="w-full bg-transparent text-sm font-medium text-paper focus:outline-none"
                    />
                  </div>
                  {!bonus.isDefault && (
                    <button onClick={() => removeBonus(index)} aria-label={t('action.delete')} className="text-paper/30 opacity-0 transition-opacity group-hover:opacity-100 hover:text-loss focus:opacity-100">
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>

                {bonus.checked && (
                  <div className={clsx("grid gap-3 pl-8", bonus.id === 'payroll' ? "grid-cols-1" : "grid-cols-2")}>
                     <div>
                       <label className="eyebrow mb-1 block !text-[10px]">{t('input.discount')}</label>
                       <input
                          type="number" step="0.05"
                          value={bonus.discount}
                          onChange={(e) => updateBonus(index, 'discount', Number(e.target.value))}
                          className="mini-input w-full text-left !text-gain"
                       />
                     </div>
                     {bonus.id !== 'payroll' && (
                       <div>
                         <label className="eyebrow mb-1 block !text-[10px]">{t('input.annualCost')}</label>
                         <input
                            type="number" step="10"
                            value={bonus.cost}
                            onChange={(e) => updateBonus(index, 'cost', Number(e.target.value))}
                            className="mini-input w-full text-left"
                         />
                       </div>
                     )}
                  </div>
                )}

                {bonus.checked && bonus.id !== 'payroll' && (
                  <div className={clsx(
                    "ml-8 flex items-center gap-2 rounded-lg px-2 py-1.5 text-xs",
                    analysis.isProfitable ? "bg-gain/10 text-gain" : "bg-loss/10 text-loss"
                  )}>
                    {analysis.isProfitable ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                    <span className="font-medium">
                      {analysis.isProfitable ? t('input.profitable') : t('input.notProfitable')}
                    </span>
                    <span className="opacity-75">
                      ({t('input.net')}: {analysis.net > 0 ? '+' : ''}{formatCurrency(analysis.net)})
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
};

export default InputSection;
