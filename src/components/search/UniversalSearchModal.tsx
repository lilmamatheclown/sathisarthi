import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useDragControls, type PanInfo } from 'motion/react';
import { inferCompanionStyle, isLgbtqCompanion } from '../../domain/marketplaceRules';
import { triggerHaptic } from '../../motion/haptics';
import { useMotionCapabilities } from '../../motion/MotionProvider';
import { MOTION_SPRING, shouldDismissBottomSheet } from '../../motion/motionTokens';
import { getBackdropVariants, getModalVariants } from '../../motion/motionVariants';
import { useDialogFocusRestore, useOverlayRegistration } from '../../motion/overlayRegistry';
import {
  AppRoute,
  BlogArticle,
  CityHub,
  Companion,
  LegalDocKey,
  OperationsSubTab,
} from '../../types/sathi';
import { runUniversalSearch } from '../../utils/universalSearch';
import { Icon } from '../common/Icon';
import { SafeImage } from '../common/SafeImage';

interface UniversalSearchModalProps {
  open: boolean;
  query: string;
  companions: Companion[];
  onQueryChange: (q: string) => void;
  onClose: () => void;
  onOpenCompanion: (companion: Companion) => void;
  onExploreWithQuery: (query: string) => void;
  onNavigate: (
    route: AppRoute,
    opsTab?: OperationsSubTab,
    overrides?: { city?: CityHub; activitySlug?: string; blogArticle?: BlogArticle; legalKey?: LegalDocKey }
  ) => void;
  onOpenAuth: (mode: 'login' | 'signup') => void;
}

const TRENDING_CHIPS = [
  { label: 'Rent a Girlfriend', query: 'girlfriend', isLgbtq: false },
  { label: 'Rent a Boyfriend', query: 'boyfriend', isLgbtq: false },
  { label: '🏳️‍🌈 LGBTQ+ Safe', query: 'lgbtq', isLgbtq: true },
  { label: '☕ Coffee Jaipur', query: 'coffee jaipur', isLgbtq: false },
  { label: '🎬 Movie Buddy', query: 'movie', isLgbtq: false },
  { label: '💸 Refunds & Pricing', query: 'refund', isLgbtq: false },
  { label: '🔐 Log In / Sign Up', query: 'login', isLgbtq: false },
];

export const UniversalSearchModal: React.FC<UniversalSearchModalProps> = ({
  open,
  query,
  companions,
  onQueryChange,
  onClose,
  onOpenCompanion,
  onExploreWithQuery,
  onNavigate,
  onOpenAuth,
}) => {
  const { prefersReducedMotion, isMacOS, deviceClass, hasTouch, hasFinePointer } =
    useMotionCapabilities();
  const isMobileViewport = deviceClass === 'mobile';
  const dragControls = useDragControls();
  const inputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const [activeResultIndex, setActiveResultIndex] = useState<number>(-1);

  useOverlayRegistration(open, onClose, { kind: 'modal', lockScroll: true });
  useDialogFocusRestore(open, dialogRef, inputRef);

  const results = useMemo(
    () => runUniversalSearch(query, companions),
    [query, companions]
  );

  const selectableActions = useMemo(() => {
    const actions: { id: string; run: () => void }[] = [];
    if (!query.trim()) {
      companions.slice(0, 4).forEach((comp) => {
        actions.push({
          id: `featured-${comp.id}`,
          run: () => {
            onClose();
            onOpenCompanion(comp);
          },
        });
      });
      return actions;
    }

    results.companions.forEach((comp) => {
      actions.push({
        id: `comp-${comp.id}`,
        run: () => {
          onClose();
          onOpenCompanion(comp);
        },
      });
    });
    results.pages.forEach((p) => {
      actions.push({
        id: `page-${p.id}`,
        run: () => {
          onClose();
          if (p.authMode) {
            onOpenAuth(p.authMode);
          } else {
            onNavigate(p.route, p.opsTab, {
              city: p.city,
              activitySlug: p.activitySlug,
              legalKey: p.legalKey,
            });
          }
        },
      });
    });
    results.venues.forEach((v) => {
      actions.push({
        id: `venue-${v.id}`,
        run: () => {
          onClose();
          onNavigate('venues');
        },
      });
    });
    results.articles.forEach((art) => {
      actions.push({
        id: `art-${art.slug}`,
        run: () => {
          onClose();
          onNavigate('blog', undefined, { blogArticle: art });
        },
      });
    });
    results.faqs.forEach((faq) => {
      actions.push({
        id: `faq-${faq.q}`,
        run: () => {
          onClose();
          onNavigate('faq');
        },
      });
    });
    return actions;
  }, [query, companions, results, onClose, onOpenCompanion, onOpenAuth, onNavigate]);

  useEffect(() => {
    setActiveResultIndex(-1);
  }, [query, open]);

  const activeResultId =
    activeResultIndex >= 0 && selectableActions[activeResultIndex]
      ? selectableActions[activeResultIndex].id
      : null;

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (selectableActions.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveResultIndex((prev) => (prev + 1) % selectableActions.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveResultIndex((prev) =>
        prev <= 0 ? selectableActions.length - 1 : prev - 1
      );
    } else if (e.key === 'Enter' && activeResultIndex >= 0 && selectableActions[activeResultIndex]) {
      e.preventDefault();
      selectableActions[activeResultIndex].run();
    }
  };

  const handleDragEnd = (_e: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (!isMobileViewport) return;
    if (
      shouldDismissBottomSheet({
        offsetY: info.offset.y,
        velocityY: info.velocity.y,
        sheetHeight: dialogRef.current?.offsetHeight,
      })
    ) {
      triggerHaptic('selection');
      onClose();
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="universal-search-backdrop"
          variants={getBackdropVariants(prefersReducedMotion)}
          initial="initial"
          animate="animate"
          exit="exit"
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-start justify-center p-2.5 sm:p-6 pt-4 sm:pt-14 overflow-y-auto"
          onClick={onClose}
        >
          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-label="Universal Search"
            data-testid="universal-search-modal"
            tabIndex={-1}
            variants={getModalVariants(prefersReducedMotion)}
            initial="initial"
            animate="animate"
            exit="exit"
            drag={isMobileViewport ? 'y' : false}
            dragControls={dragControls}
            dragListener={false}
            dragConstraints={{ top: 0 }}
            dragElastic={{ top: 0.04, bottom: 0.35 }}
            dragMomentum={false}
            dragTransition={{
              bounceStiffness: MOTION_SPRING.sheet.stiffness,
              bounceDamping: MOTION_SPRING.sheet.damping,
            }}
            onDragEnd={handleDragEnd}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl bg-surface-container-lowest rounded-3xl border border-outline-variant/55 shadow-2xl overflow-hidden flex flex-col max-h-[86dvh] focus:outline-none"
          >
        {/* Mobile Touch Drag Strip */}
        {isMobileViewport && (
          <div
            onPointerDown={(e) => dragControls.start(e)}
            aria-hidden="true"
            className="w-full pt-2 pb-1 flex flex-col items-center justify-center gap-0.5 bg-surface-container-low/60 shrink-0 cursor-grab active:cursor-grabbing touch-none select-none"
          >
            <div className="w-10 h-1.5 rounded-full bg-outline-variant/65" />
            {hasTouch && (
              <span className="text-[9px] font-bold text-outline opacity-75">
                Swipe down to close
              </span>
            )}
          </div>
        )}

        {/* Top Search Input Row */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onClose();
            onExploreWithQuery(query);
          }}
          className="flex items-center gap-2 px-4 py-3.5 border-b border-outline-variant/35 bg-surface-container-low/60"
        >
          <Icon name="search" className="text-primary-ink text-[20px] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            data-testid="universal-search-input"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            onKeyDown={handleInputKeyDown}
            placeholder="Search friends, cities, cafés, LGBTQ+, movies, refunds, or login..."
            className="flex-1 bg-transparent text-sm sm:text-base font-semibold text-on-surface placeholder:text-outline focus:outline-none min-w-0"
          />
          {query.trim().length > 0 && (
            <button
              type="button"
              onClick={() => onQueryChange('')}
              className="px-2 py-1 rounded-lg bg-surface-container text-[11px] font-bold text-on-surface-variant hover:text-on-surface"
            >
              Clear
            </button>
          )}
          <button
            type="button"
            aria-label="Close universal search"
            onClick={onClose}
            className="w-8 h-8 rounded-xl bg-surface-container hover:bg-surface-container-high flex items-center justify-center text-on-surface shrink-0"
          >
            <Icon name="close" className="text-[18px]" />
          </button>
        </form>

        {/* Scrollable Search Results / Suggestions Body */}
        <div className="flex-1 overflow-y-auto sathi-scrollbar p-4 space-y-5">
          {!query.trim() ? (
            <div className="space-y-4">
              <div>
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-on-surface-variant mb-2">
                  🔥 Popular &amp; Quick Jumps
                </div>
                <div className="flex flex-wrap gap-2">
                  {TRENDING_CHIPS.map((chip) => (
                    <button
                      key={chip.label}
                      type="button"
                      onClick={() => onQueryChange(chip.query)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors ${
                        chip.isLgbtq
                          ? 'sathi-rainbow-badge hover:opacity-90'
                          : 'bg-surface-container-low border-outline-variant/45 text-on-surface hover:border-primary/50'
                      }`}
                    >
                      <span className={chip.isLgbtq ? 'sathi-rainbow-text' : ''}>{chip.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-on-surface-variant mb-2">
                  ✨ Featured Verified Hosts
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {companions.slice(0, 4).map((comp) => (
                    <button
                      key={comp.id}
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenCompanion(comp);
                      }}
                      className={`p-2.5 rounded-2xl bg-surface-container-low/75 hover:bg-surface-container border flex items-center gap-3 text-left transition-colors ${
                        activeResultId === `featured-${comp.id}`
                          ? 'border-primary ring-2 ring-primary/45 bg-surface-container'
                          : 'border-outline-variant/40'
                      }`}
                    >
                      <SafeImage
                        src={comp.avatar}
                        alt={comp.name}
                        fallbackText={comp.name}
                        className="w-11 h-11 rounded-xl object-cover object-[50%_38%] shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-extrabold text-on-surface truncate">
                          {comp.name}, {comp.age} · {comp.city}
                        </div>
                        <div className="text-[11px] text-tertiary-ink font-bold truncate">
                          ₹{comp.hourlyRate}/hr ·{' '}
                          {isLgbtqCompanion(comp) ? (
                            <span className="sathi-rainbow-text">LGBTQ+ Safe</span>
                          ) : inferCompanionStyle(comp) === 'girlfriend' ? (
                            'Girlfriend'
                          ) : (
                            'Boyfriend'
                          )}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : results.totalCount === 0 ? (
            <div className="py-10 text-center space-y-3">
              <Icon name="search_off" className="text-[36px] text-primary-ink mx-auto" />
              <div className="text-sm font-extrabold text-on-surface">
                No direct match for &ldquo;{query.trim()}&rdquo;
              </div>
              <p className="text-xs text-on-surface-variant max-w-sm mx-auto">
                Try shorter words like <strong>Jaipur</strong>, <strong>Coffee</strong>,{' '}
                <strong>Girlfriend</strong>, <strong>Boyfriend</strong>,{' '}
                <strong className="sathi-rainbow-text">LGBTQ+</strong>, or <strong>Refund</strong>.
              </p>
              <button
                type="button"
                onClick={() => onQueryChange('')}
                className="px-4 py-2 rounded-xl bg-primary text-white text-xs font-extrabold"
              >
                Reset Search
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {results.companions.length > 0 && (
                <div className="space-y-2">
                  <div className="text-[11px] font-extrabold uppercase tracking-wider text-primary-ink">
                    Verified Companions ({results.companions.length})
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {results.companions.map((comp) => (
                      <button
                        key={comp.id}
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenCompanion(comp);
                        }}
                        className={`p-2.5 rounded-2xl bg-surface-container-low hover:bg-surface-container border flex items-center gap-3 text-left transition-colors ${
                          activeResultId === `comp-${comp.id}`
                            ? 'border-primary ring-2 ring-primary/45 bg-surface-container'
                            : 'border-outline-variant/45'
                        }`}
                      >
                        <SafeImage
                          src={comp.avatar}
                          alt={comp.name}
                          fallbackText={comp.name}
                          className="w-11 h-11 rounded-xl object-cover object-[50%_38%] shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-extrabold text-on-surface truncate">
                            {comp.name}, {comp.age} · {comp.city}
                          </div>
                          <div className="text-[11px] text-on-surface-variant truncate">
                            {comp.tagline}
                          </div>
                          <div className="text-[11px] font-bold text-tertiary-ink">
                            ₹{comp.hourlyRate}/hr ·{' '}
                            {isLgbtqCompanion(comp) && (
                              <span className="sathi-rainbow-text mr-1">🏳️‍🌈 LGBTQ+ ·</span>
                            )}
                            Book →
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {results.pages.length > 0 && (
                <div className="space-y-2">
                  <div className="text-[11px] font-extrabold uppercase tracking-wider text-tertiary-ink">
                    Pages, Account &amp; Guides ({results.pages.length})
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {results.pages.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => {
                          onClose();
                          if (p.authMode) {
                            onOpenAuth(p.authMode);
                          } else {
                            onNavigate(p.route, p.opsTab, {
                              city: p.city,
                              activitySlug: p.activitySlug,
                              legalKey: p.legalKey,
                            });
                          }
                        }}
                        className={`p-3 rounded-2xl border text-left flex items-start gap-2.5 transition-colors ${
                          p.isLgbtq
                            ? 'sathi-rainbow-badge hover:opacity-90'
                            : 'bg-surface-container-low hover:bg-surface-container border-outline-variant/40'
                        } ${activeResultId === `page-${p.id}` ? 'ring-2 ring-primary/50 border-primary' : ''}`}
                      >
                        <Icon
                          name={p.icon}
                          className={`text-[18px] mt-0.5 shrink-0 ${
                            p.isLgbtq ? 'text-violet-600 dark:text-violet-400' : 'text-primary-ink'
                          }`}
                        />
                        <div className="min-w-0">
                          <div className={`text-xs font-extrabold truncate ${p.isLgbtq ? 'sathi-rainbow-text' : 'text-on-surface'}`}>
                            {p.title}
                          </div>
                          <div className="text-[11px] text-on-surface-variant line-clamp-1">
                            {p.subtitle}
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {results.venues.length > 0 && (
                <div className="space-y-2">
                  <div className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                    Safe Public Venues ({results.venues.length})
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {results.venues.map((v) => (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => {
                          onClose();
                          onNavigate('venues');
                        }}
                        className="p-2.5 rounded-2xl bg-surface-container-low hover:bg-surface-container border border-outline-variant/40 text-left flex items-start gap-2.5"
                      >
                        <Icon name="storefront" className="text-emerald-600 dark:text-emerald-400 text-[17px] mt-0.5 shrink-0" />
                        <div className="min-w-0">
                          <div className="text-xs font-extrabold text-on-surface truncate">
                            {v.name} · {v.city}
                          </div>
                          <div className="text-[11px] text-on-surface-variant truncate">
                            {v.area} · {v.category}
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {(results.articles.length > 0 || results.faqs.length > 0) && (
                <div className="space-y-2">
                  <div className="text-[11px] font-extrabold uppercase tracking-wider text-on-surface-variant">
                    Journal &amp; Answers ({results.articles.length + results.faqs.length})
                  </div>
                  <div className="space-y-1.5">
                    {results.articles.map((art) => (
                      <button
                        key={art.slug}
                        type="button"
                        onClick={() => {
                          onClose();
                          onNavigate('blog', undefined, { blogArticle: art });
                        }}
                        className="w-full p-2.5 rounded-xl bg-surface-container-low hover:bg-surface-container border border-outline-variant/35 text-left flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-on-surface truncate">{art.title}</div>
                          <div className="text-[11px] text-on-surface-variant truncate">{art.category}</div>
                        </div>
                        <Icon name="arrow_forward" className="text-[15px] text-primary-ink shrink-0" />
                      </button>
                    ))}
                    {results.faqs.map((faq) => (
                      <button
                        key={faq.q}
                        type="button"
                        onClick={() => {
                          onClose();
                          onNavigate('faq');
                        }}
                        className="w-full p-2.5 rounded-xl bg-surface-container-low hover:bg-surface-container border border-outline-variant/35 text-left"
                      >
                        <div className="text-xs font-bold text-on-surface">{faq.q}</div>
                        <div className="text-[11px] text-on-surface-variant line-clamp-2 mt-0.5">
                          {faq.a}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Sticky Footer CTA */}
        <div className="px-4 py-3 border-t border-outline-variant/35 bg-surface-container-low/70 flex flex-wrap items-center justify-between gap-2 text-xs">
          {hasFinePointer && (
            <span className="text-on-surface-variant font-medium hidden sm:inline-flex items-center gap-2 text-[11px]">
              <span><kbd className="px-1.5 py-0.5 rounded bg-surface-container border border-outline-variant/50 font-mono text-[10px]">{isMacOS ? '⌘K' : 'Ctrl+K'}</kbd> / <kbd className="px-1.5 py-0.5 rounded bg-surface-container border border-outline-variant/50 font-mono text-[10px]">/</kbd> Open</span>
              <span><kbd className="px-1.5 py-0.5 rounded bg-surface-container border border-outline-variant/50 font-mono text-[10px]">↑↓</kbd> Select</span>
              <span><kbd className="px-1.5 py-0.5 rounded bg-surface-container border border-outline-variant/50 font-mono text-[10px]">↵</kbd> Go</span>
              <span><kbd className="px-1.5 py-0.5 rounded bg-surface-container border border-outline-variant/50 font-mono text-[10px]">Esc</kbd> Close</span>
            </span>
          )}
          <button
            type="button"
            onClick={() => {
              onClose();
              onExploreWithQuery(query);
            }}
            className="ml-auto px-4 py-2 rounded-xl bg-primary hover:bg-primary-container text-white text-xs font-extrabold inline-flex items-center gap-1.5"
          >
            <Icon name="explore" className="text-[15px]" />
            <span>
              {query.trim()
                ? `Filter All Companions for "${query.trim()}" →`
                : 'Browse All Companions →'}
            </span>
          </button>
        </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
