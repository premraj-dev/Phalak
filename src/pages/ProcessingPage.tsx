import React, { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, AlertTriangle, RefreshCw, ServerCrash } from 'lucide-react';
import { useApp } from '../store/AppContext';
import { DEFAULT_RETURNING_SHOP } from '../mock/data';
import {
  assembleBannerPair,
  generateBannerVariants,
  resolveBannerLanguage,
} from '../lib/generateBanner';
import { getUpcomingFestivals } from '../data/festivals';
import { buildRequirementFromSelections } from '../lib/requirementBuilder';
import { mapCategoryToFallbackOccasion } from '../lib/designRules';
import { renderBannerToPng } from '../lib/renderBanner';
import {
  buildPureLibraryCopyForBanner,
  validateAndRepairBanner,
  validateBanner,
} from '../lib/validateBanner';
import { StepItem, VerticalStepper } from '../components/Stepper';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { BrandLogo } from '../components/BrandLogo';

type AutoPhase = 's1' | 's2' | 's3' | 's3_correct' | 's4' | 'done';

const waitMs = (ms: number) =>
  new Promise<void>((resolve) => {
    window.setTimeout(resolve, ms);
  });

export const ProcessingPage: React.FC = () => {
  const {
    t,
    language,
    demoMode,
    draft,
    shopProfile,
    setLatestResults,
    processingOverride,
    setProcessingOverride,
  } = useApp();
  const navigate = useNavigate();
  const location = useLocation();

  const [phase, setPhase] = useState<AutoPhase>('s1');
  const [runKey, setRunKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    if (processingOverride === 'generating') {
      setPhase('s2');
      return;
    }
    if (processingOverride === 'validating') {
      setPhase('s3');
      return;
    }
    if (processingOverride === 'correcting') {
      setPhase('s3_correct');
      return;
    }
    if (processingOverride === 'failure' || processingOverride === 'quota_exceeded') {
      setPhase('s2');
      return;
    }

    const runPipeline = async () => {
      setPhase('s1');
      await waitMs(260);
      if (cancelled) return;

      const profile = shopProfile || DEFAULT_RETURNING_SHOP;
      const trimmedReq = draft.requirement.trim();
      const resolvedLang = resolveBannerLanguage(draft.language, language);

      let effectiveDraft = draft;
      if (!trimmedReq) {
        const nearestFestival = getUpcomingFestivals(new Date())[0] || null;
        const zeroBuilt = buildRequirementFromSelections({
          purpose: nearestFestival ? 'festival' : null,
          nearestFestival,
          offerChip: null,
          selectedProductLabels: [],
          lang: resolvedLang,
          shopCategory: profile.category,
          customShopCategory: profile.customCategory,
        });
        effectiveDraft = {
          ...draft,
          requirement: zeroBuilt.requirement,
          category: zeroBuilt.category,
          occasion: zeroBuilt.occasion,
          zeroInputGreeting: true,
          selectedProducts: [],
        };
      }

      const categoryValue =
        effectiveDraft.category === 'other' && effectiveDraft.customCategory?.trim()
          ? effectiveDraft.customCategory.trim()
          : effectiveDraft.category;

      const languageValue =
        effectiveDraft.language === 'other' && effectiveDraft.customLanguage?.trim()
          ? effectiveDraft.customLanguage.trim()
          : effectiveDraft.language;

      const occasionHint =
        effectiveDraft.occasion ||
        mapCategoryToFallbackOccasion(effectiveDraft.category, effectiveDraft.requirement);

      // Stage 2: Generation (sends ONLY requirement, category, language)
      setPhase('s2');
      const genResult = await generateBannerVariants(
        {
          requirement: effectiveDraft.requirement,
          category: categoryValue,
          language: languageValue,
        },
        {
          demoMode,
          occasionHint,
          zeroInputGreeting: effectiveDraft.zeroInputGreeting,
          selectedProducts: effectiveDraft.selectedProducts,
          headlineHint: effectiveDraft.headlineHint || effectiveDraft.festivalName,
          hasMoreInfo: effectiveDraft.hasMoreInfo,
        }
      );
      if (cancelled) return;

      if (genResult.quotaExceeded) {
        setProcessingOverride('quota_exceeded');
        return;
      }

      // Stage 3: Client-side HTML Canvas PNG rendering + copy/fact validation
      setPhase('s3');
      const assembledPair = assembleBannerPair(
        genResult.variants,
        effectiveDraft,
        profile
      );
      const fallbackLang = resolveBannerLanguage(language, 'en');

      const renderedOutputs = await Promise.all(
        assembledPair.map((banner) =>
          renderBannerToPng(banner, fallbackLang).catch(() => null)
        )
      );
      if (cancelled) return;

      const finalPair = await Promise.all(
        assembledPair.map(async (banner, idx) => {
          const variantIndex: 0 | 1 = idx === 0 ? 0 : 1;
          const initialRender = renderedOutputs[idx];
          const checked = validateAndRepairBanner(
            banner,
            variantIndex,
            initialRender?.renderedAllText
          );

          let chosenBanner = checked.banner;
          let chosenRender = initialRender;

          if (checked.repaired || !checked.validation.valid) {
            chosenRender = await renderBannerToPng(chosenBanner, fallbackLang).catch(
              () => initialRender
            );
            const postCheck = validateBanner(
              chosenBanner,
              chosenRender?.renderedAllText
            );
            if (!postCheck.valid) {
              chosenBanner = buildPureLibraryCopyForBanner(
                chosenBanner,
                variantIndex
              );
              chosenRender = await renderBannerToPng(chosenBanner, fallbackLang).catch(
                () => chosenRender
              );
            }
          }

          return {
            ...chosenBanner,
            renderedPngUrl: chosenRender?.dataUrl || chosenBanner.renderedPngUrl,
            usedFallback: genResult.source === 'fallback',
          };
        })
      );
      if (cancelled) return;

      // Stage 4: Finalizing results
      setPhase('s4');
      setLatestResults(finalPair);
      await waitMs(240);
      if (cancelled) return;

      setPhase('done');
      navigate(`/results${location.search}`, { replace: true });
    };

    runPipeline().catch(() => {
      if (!cancelled) {
        setProcessingOverride('failure');
      }
    });

    return () => {
      cancelled = true;
    };
  }, [
    processingOverride,
    runKey,
    demoMode,
    language,
    draft,
    shopProfile,
    setLatestResults,
    setProcessingOverride,
    navigate,
    location.search,
  ]);

  const showCorrectionRow = processingOverride === 'correcting';

  const steps: StepItem[] = useMemo(() => {
    const order: AutoPhase[] = ['s1', 's2', 's3', 's3_correct', 's4', 'done'];
    const currentIdx = order.indexOf(phase);
    const isFailed =
      processingOverride === 'failure' || processingOverride === 'quota_exceeded';

    const list: StepItem[] = [
      {
        id: 's1',
        label: t('procStage1'),
        description: t('procStage1Desc'),
        status: currentIdx > 0 ? 'done' : 'active',
      },
      {
        id: 's2',
        label: t('procStage2'),
        description: t('procStage2Desc'),
        status: isFailed
          ? 'error'
          : currentIdx > 1
          ? 'done'
          : currentIdx === 1
          ? 'active'
          : 'pending',
      },
      {
        id: 's3',
        label: t('procStage3'),
        description: t('procStage3Desc'),
        status: isFailed
          ? 'pending'
          : phase === 's3_correct'
          ? 'warning'
          : currentIdx > 2
          ? 'done'
          : currentIdx === 2
          ? 'active'
          : 'pending',
      },
    ];

    if (showCorrectionRow) {
      list.push({
        id: 's3_correct',
        label: t('procStage3b'),
        description: t('procStage3bDesc'),
        status: phase === 's3_correct' ? 'warning' : 'done',
      });
    }

    list.push({
      id: 's4',
      label: t('procStage4'),
      description: t('procStage4Desc'),
      status: isFailed
        ? 'pending'
        : currentIdx > 4
        ? 'done'
        : currentIdx === 4
        ? 'active'
        : 'pending',
    });

    return list;
  }, [phase, processingOverride, showCorrectionRow, t]);

  const progressPct =
    processingOverride === 'failure' || processingOverride === 'quota_exceeded'
      ? 42
      : phase === 's1'
      ? 22
      : phase === 's2'
      ? 48
      : phase === 's3'
      ? 76
      : phase === 's3_correct'
      ? 80
      : phase === 's4'
      ? 94
      : 100;

  const handleRetry = () => {
    setProcessingOverride('auto');
    setRunKey((k) => k + 1);
  };

  const isErrorState =
    processingOverride === 'failure' || processingOverride === 'quota_exceeded';

  return (
    <div className="h-full flex flex-col overflow-hidden bg-surface animate-page-enter">
      <div className="shrink-0 pt-4 pb-1 flex justify-center">
        <BrandLogo size="sm" />
      </div>

      <main className="flex-1 min-h-0 px-4 py-2 flex flex-col justify-center gap-3 overflow-hidden">
        <div className="text-center space-y-1">
          {processingOverride === 'quota_exceeded' ? (
            <>
              <div className="w-11 h-11 mx-auto rounded-2xl bg-error-tint text-error flex items-center justify-center mb-1.5">
                <ServerCrash className="w-5 h-5" />
              </div>
              <h1 className="text-[19px] font-extrabold tracking-tight text-ink leading-tight">
                {t('procQuotaTitle')}
              </h1>
              <p className="text-xs text-ink-muted max-w-[290px] mx-auto leading-snug">
                {t('procQuotaDesc')}
              </p>
            </>
          ) : processingOverride === 'failure' ? (
            <>
              <div className="w-11 h-11 mx-auto rounded-2xl bg-error-tint text-error flex items-center justify-center mb-1.5">
                <AlertCircle className="w-5 h-5" />
              </div>
              <h1 className="text-[19px] font-extrabold tracking-tight text-ink leading-tight">
                {t('procFailTitle')}
              </h1>
              <p className="text-xs text-ink-muted max-w-[290px] mx-auto leading-snug">
                {t('procFailDesc')}
              </p>
            </>
          ) : (
            <>
              <h1 className="text-[19px] font-extrabold tracking-tight text-ink leading-tight">
                {t('processingTitle')}
              </h1>
              <p className="text-xs text-ink-muted max-w-[290px] mx-auto leading-snug">
                {t('processingSubtitle')}
              </p>
            </>
          )}
        </div>

        <div className="space-y-1 shrink-0">
          <div className="h-1.5 w-full rounded-full bg-subtle overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ease-out ${
                isErrorState
                  ? 'bg-error'
                  : phase === 's3_correct'
                  ? 'bg-warning'
                  : 'bg-primary'
              }`}
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <div className="flex justify-end">
            <span className="text-[10px] font-bold text-ink-muted tabular-nums">
              {progressPct}%
            </span>
          </div>
        </div>

        {phase === 's3_correct' && !isErrorState && (
          <div
            role="status"
            className="px-3 py-2 rounded-xl bg-warning-tint border border-warning/40 flex items-center gap-2 animate-modal-pop shrink-0"
          >
            <AlertTriangle className="w-4 h-4 text-warning shrink-0" />
            <p className="text-[11px] font-semibold text-ink leading-tight line-clamp-2">
              {t('procIssueNotice')}
            </p>
          </div>
        )}

        <Card padding="sm" className="px-3.5 py-3 shrink-0">
          <VerticalStepper steps={steps} compact />
        </Card>
      </main>

      <div className="shrink-0 px-4 pt-2 pb-3 pb-safe space-y-2 bg-surface">
        {isErrorState ? (
          <>
            <Button
              variant="accent"
              size="md"
              fullWidth
              leftIcon={<RefreshCw className="w-4 h-4" />}
              onClick={handleRetry}
            >
              {t('retry')}
            </Button>
            <Button
              variant="outline"
              size="sm"
              fullWidth
              onClick={() => {
                setProcessingOverride('auto');
                navigate(`/create${location.search}`, { replace: true });
              }}
            >
              {t('procBackToEdit')}
            </Button>
          </>
        ) : (
          <Button
            variant="ghost"
            size="sm"
            fullWidth
            onClick={() => {
              setProcessingOverride('auto');
              navigate(`/create${location.search}`, { replace: true });
            }}
          >
            {t('cancel')}
          </Button>
        )}
      </div>
    </div>
  );
};
