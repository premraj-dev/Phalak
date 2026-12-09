import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, AlertTriangle, RefreshCw, ServerCrash } from 'lucide-react';
import { useApp } from '../store/AppContext';
import { DEFAULT_RETURNING_SHOP, generateMockBannerPair } from '../mock/data';
import { StepItem, VerticalStepper } from '../components/Stepper';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { BrandLogo } from '../components/BrandLogo';

type AutoPhase = 's1' | 's2' | 's3' | 's3_correct' | 's4' | 'done';

export const ProcessingPage: React.FC = () => {
  const {
    t,
    draft,
    shopProfile,
    setLatestResults,
    processingOverride,
    setProcessingOverride,
  } = useApp();
  const navigate = useNavigate();
  const location = useLocation();

  const [simulateCorrection, setSimulateCorrection] = useState<boolean>(() => Math.random() < 0.55);
  const [phase, setPhase] = useState<AutoPhase>('s1');
  const [runKey, setRunKey] = useState(0);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];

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

    setPhase('s1');
    const shouldCorrect = simulateCorrection;

    const schedule = (ms: number, fn: () => void) => {
      const id = window.setTimeout(fn, ms);
      timersRef.current.push(id);
    };

    schedule(850, () => setPhase('s2'));
    schedule(2100, () => setPhase('s3'));

    if (shouldCorrect) {
      schedule(3250, () => setPhase('s3_correct'));
      schedule(4750, () => setPhase('s4'));
      schedule(5650, () => {
        const profile = shopProfile || DEFAULT_RETURNING_SHOP;
        const effectiveDraft = {
          ...draft,
          requirement:
            draft.requirement.trim() ||
            'Weekend Special Offer! Flat 25% off on bestsellers starting ₹499.',
        };
        const pair = generateMockBannerPair(effectiveDraft, profile);
        setLatestResults(pair);
        setPhase('done');
        navigate(`/results${location.search}`, { replace: true });
      });
    } else {
      schedule(3300, () => setPhase('s4'));
      schedule(4250, () => {
        const profile = shopProfile || DEFAULT_RETURNING_SHOP;
        const effectiveDraft = {
          ...draft,
          requirement:
            draft.requirement.trim() ||
            'Weekend Special Offer! Flat 25% off on bestsellers starting ₹499.',
        };
        const pair = generateMockBannerPair(effectiveDraft, profile);
        setLatestResults(pair);
        setPhase('done');
        navigate(`/results${location.search}`, { replace: true });
      });
    }

    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, [
    processingOverride,
    runKey,
    simulateCorrection,
    draft,
    shopProfile,
    setLatestResults,
    navigate,
    location.search,
  ]);

  const showCorrectionRow =
    processingOverride === 'correcting' ||
    (processingOverride === 'auto' && simulateCorrection && (phase === 's3_correct' || phase === 's4' || phase === 'done'));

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
      ? 72
      : phase === 's3_correct'
      ? 80
      : phase === 's4'
      ? 94
      : 100;

  const handleRetry = () => {
    setProcessingOverride('auto');
    setSimulateCorrection(Math.random() < 0.5);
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
