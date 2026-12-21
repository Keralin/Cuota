import React from 'react';
import MortageCalculator from './components/Calculator';
import { Github } from 'lucide-react';
import clsx from 'clsx';
import { useLanguage } from './i18n/LanguageContext';

function App() {
  const { lang, setLang, t } = useLanguage();

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-ink font-sans text-paper selection:bg-accent/30 selection:text-paper">
      {/* Ambient glow + grid behind the hero */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[900px]">
        <div className="absolute -top-40 right-[-10%] h-[640px] w-[640px] rounded-full bg-indigo-500/30 blur-[140px]" />
        <div className="absolute top-80 left-[-15%] h-[520px] w-[520px] rounded-full bg-violet-600/20 blur-[140px]" />
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,.04)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.04)_1px,transparent_1px)] bg-[size:56px_56px] [mask-image:linear-gradient(to_bottom,#000,transparent)]" />
      </div>

      <header className="relative z-50">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 md:px-8">
          <a href="/" className="flex items-center gap-3 font-mono text-sm uppercase tracking-[0.16em]">
            <span className="h-2.5 w-2.5 rounded-full bg-accent shadow-[0_0_16px_var(--color-accent-strong)]" />
            Cuota
          </a>
          <div className="flex items-center gap-5">
            <div role="group" aria-label={t('lang.switch')} className="flex rounded-full border border-white/10 p-1 font-mono text-xs">
              {['es', 'en'].map((code) => (
                <button
                  key={code}
                  onClick={() => setLang(code)}
                  aria-pressed={lang === code}
                  className={clsx(
                    "rounded-full px-3 py-1 uppercase transition-colors",
                    lang === code ? "bg-paper text-ink" : "text-paper/60 hover:text-paper"
                  )}
                >
                  {code}
                </button>
              ))}
            </div>
            <a
              href="https://github.com/Keralin/cuota"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.16em] text-paper/60 transition-colors hover:text-paper"
            >
              <Github size={18} />
              <span className="hidden sm:inline">GitHub</span>
            </a>
          </div>
        </div>
      </header>

      <main className="relative z-10 pb-24">
        <section className="mx-auto max-w-7xl px-5 pt-12 pb-16 md:px-8 md:pt-20 md:pb-24">
          <p className="eyebrow animate-rise">{t('hero.eyebrow')}</p>
          <h1 className="mt-6 max-w-5xl font-display text-6xl leading-[0.92] tracking-tight animate-rise [animation-delay:80ms] md:text-8xl lg:text-[8.5rem]">
            {t('hero.title')}, <br />
            <em className="text-accent">{t('hero.titleAccent')}.</em>
          </h1>
          <p className="mt-8 max-w-xl text-lg leading-relaxed text-paper/65 animate-rise [animation-delay:160ms] md:text-xl">
            {t('hero.subtitle')}
          </p>
        </section>

        <div className="animate-rise [animation-delay:240ms]">
          <MortageCalculator />
        </div>
      </main>

      <footer className="relative z-10 border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 py-10 font-mono text-xs uppercase tracking-[0.16em] text-paper/40 md:flex-row md:justify-between md:px-8">
          <p>© {new Date().getFullYear()} Cuota</p>
          <p>{t('footer.love')}</p>
        </div>
      </footer>
    </div>
  );
}

export default App;
