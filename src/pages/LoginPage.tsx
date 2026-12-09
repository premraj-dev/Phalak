import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  Eye,
  EyeOff,
  Lock,
  MessageCircle,
  ShieldCheck,
  Smartphone,
  WifiOff,
} from 'lucide-react';
import { useApp } from '../store/AppContext';
import { SUPPORT_WHATSAPP } from '../lib/supabase';
import { TopBar } from '../components/TopBar';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import { Modal } from '../components/Modal';
import { formatIndianPhone } from '../utils/fileUtils';

const INDIAN_MOBILE_REGEX = /^[6-9]\d{9}$/;
const PIN_REGEX = /^\d{6}$/;
const DEMO_OTP = '1234';
const LOCKOUT_STORAGE_KEY = 'phalak_pin_lockout_v1';
const MAX_WRONG_ATTEMPTS = 5;
const LOCKOUT_MS = 15 * 60 * 1000;

interface LockoutEntry {
  attempts: number;
  lockedUntil: number;
}

function isWeakPin(pin: string): boolean {
  if (pin === '000000' || pin === '123456') return true;
  if (/^(\d)\1{5}$/.test(pin)) return true;
  return false;
}

function readLockoutMap(): Record<string, LockoutEntry> {
  try {
    const raw = localStorage.getItem(LOCKOUT_STORAGE_KEY);
    if (raw) return JSON.parse(raw) as Record<string, LockoutEntry>;
  } catch {
    // Ignore storage read errors
  }
  return {};
}

function writeLockoutMap(map: Record<string, LockoutEntry>): void {
  try {
    localStorage.setItem(LOCKOUT_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage write errors
  }
}

function getLockoutEntry(phone: string): LockoutEntry {
  const key = phone || '_default';
  const map = readLockoutMap();
  const entry = map[key];
  if (!entry) return { attempts: 0, lockedUntil: 0 };
  if (entry.lockedUntil && entry.lockedUntil <= Date.now()) {
    delete map[key];
    writeLockoutMap(map);
    return { attempts: 0, lockedUntil: 0 };
  }
  return entry;
}

function recordWrongAttempt(phone: string): LockoutEntry {
  const key = phone || '_default';
  const map = readLockoutMap();
  const prev = getLockoutEntry(phone);
  const attempts = prev.attempts + 1;
  const lockedUntil = attempts >= MAX_WRONG_ATTEMPTS ? Date.now() + LOCKOUT_MS : 0;
  const next: LockoutEntry = { attempts, lockedUntil };
  map[key] = next;
  writeLockoutMap(map);
  return next;
}

function clearLockout(phone: string): void {
  const key = phone || '_default';
  const map = readLockoutMap();
  if (map[key]) {
    delete map[key];
    writeLockoutMap(map);
  }
}

export const LoginPage: React.FC = () => {
  const {
    t,
    lastPhone,
    demoMode,
    setDemoMode,
    isOffline,
    sessionExpired,
    clearSessionExpired,
    signInWithPin,
    signUpWithPin,
    loginDemo,
    showToast,
    shopProfile,
  } = useApp();
  const navigate = useNavigate();
  const location = useLocation();

  // PIN Auth state
  const [phone, setPhone] = useState(lastPhone || shopProfile?.contactNumber || '');
  const [pinMode, setPinMode] = useState<'login' | 'create'>(
    lastPhone ? 'login' : 'create'
  );
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [showConfirmPin, setShowConfirmPin] = useState(false);
  const [phoneError, setPhoneError] = useState('');
  const [pinError, setPinError] = useState('');
  const [confirmPinError, setConfirmPinError] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);

  // Demo OTP state (used only when demoMode === true)
  const [demoStep, setDemoStep] = useState<'phone' | 'otp'>('phone');
  const [otpDigits, setOtpDigits] = useState<string[]>(['', '', '', '']);
  const [otpError, setOtpError] = useState('');
  const [resendTimer, setResendTimer] = useState(0);
  const [sendingOtp, setSendingOtp] = useState(false);
  const [verifyingOtp, setVerifyingOtp] = useState(false);
  const [customerMode, setCustomerMode] = useState<'new' | 'returning'>(
    shopProfile ? 'returning' : 'new'
  );
  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (lastPhone && !phone) {
      setPhone(lastPhone);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lastPhone]);

  useEffect(() => {
    if (!demoMode || resendTimer <= 0) return;
    const id = window.setTimeout(() => setResendTimer((s) => s - 1), 1000);
    return () => window.clearTimeout(id);
  }, [demoMode, resendTimer]);

  const handlePhoneChange = (val: string) => {
    const clean = val.replace(/\D/g, '').slice(0, 10);
    setPhone(clean);
    if (phoneError) setPhoneError('');
    if (formError) setFormError('');
  };

  const handlePinChange = (val: string) => {
    const clean = val.replace(/\D/g, '').slice(0, 6);
    setPin(clean);
    if (pinError) setPinError('');
    if (formError) setFormError('');
  };

  const handleConfirmPinChange = (val: string) => {
    const clean = val.replace(/\D/g, '').slice(0, 6);
    setConfirmPin(clean);
    if (confirmPinError) setConfirmPinError('');
    if (formError) setFormError('');
  };

  const handlePinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPhoneError('');
    setPinError('');
    setConfirmPinError('');
    setFormError('');

    if (!INDIAN_MOBILE_REGEX.test(phone)) {
      setPhoneError(t('loginPhoneError'));
      return;
    }

    if (pinMode === 'login') {
      const lock = getLockoutEntry(phone);
      if (lock.lockedUntil > Date.now()) {
        const mins = Math.max(1, Math.ceil((lock.lockedUntil - Date.now()) / 60000));
        setFormError(t('loginLockoutError').replace('{m}', String(mins)));
        return;
      }
    }

    if (!PIN_REGEX.test(pin)) {
      setPinError(t('loginPinLengthError'));
      return;
    }

    if (pinMode === 'create') {
      if (isWeakPin(pin)) {
        setPinError(t('loginPinWeakError'));
        return;
      }
      if (confirmPin !== pin) {
        setConfirmPinError(t('loginPinMismatchError'));
        return;
      }
    }

    setSubmitting(true);
    try {
      const res =
        pinMode === 'create'
          ? await signUpWithPin(phone, pin)
          : await signInWithPin(phone, pin);

      if (res.ok && res.dest) {
        clearLockout(phone);
        clearSessionExpired();
        navigate(`/${res.dest}${location.search}`, { replace: true });
        return;
      }

      if (pinMode === 'create' && res.code === 'already_exists') {
        setPinMode('login');
        setConfirmPin('');
        setFormError(res.error || t('loginAccountExistsError'));
        return;
      }

      if (pinMode === 'login' && res.code === 'invalid_credentials') {
        const updated = recordWrongAttempt(phone);
        if (updated.lockedUntil > Date.now()) {
          const mins = Math.max(1, Math.ceil((updated.lockedUntil - Date.now()) / 60000));
          setFormError(t('loginLockoutError').replace('{m}', String(mins)));
        } else {
          setPinError(res.error || t('loginInvalidCredsError'));
        }
        return;
      }

      setFormError(res.error || t('dataLoadError'));
    } finally {
      setSubmitting(false);
    }
  };

  // Demo OTP handlers
  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!INDIAN_MOBILE_REGEX.test(phone)) {
      setPhoneError(t('loginPhoneError'));
      return;
    }
    setSendingOtp(true);
    window.setTimeout(() => {
      setSendingOtp(false);
      setDemoStep('otp');
      setOtpDigits(['', '', '', '']);
      setOtpError('');
      setResendTimer(30);
      showToast(t('loginOtpSentToast'), 'info');
      window.setTimeout(() => otpRefs.current[0]?.focus(), 80);
    }, 500);
  };

  const handleOtpChange = (index: number, raw: string) => {
    const digits = raw.replace(/\D/g, '');
    if (otpError) setOtpError('');
    if (digits.length > 1) {
      const next = ['', '', '', ''];
      digits
        .slice(0, 4)
        .split('')
        .forEach((d, i) => {
          next[i] = d;
        });
      setOtpDigits(next);
      otpRefs.current[Math.min(3, digits.length - 1)]?.focus();
      return;
    }
    const next = [...otpDigits];
    next[index] = digits;
    setOtpDigits(next);
    if (digits && index < 3) otpRefs.current[index + 1]?.focus();
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    const code = otpDigits.join('');
    if (code.length < 4) {
      setOtpError(t('loginOtpIncomplete'));
      return;
    }
    if (code !== DEMO_OTP) {
      setOtpError(t('loginOtpError'));
      return;
    }
    setVerifyingOtp(true);
    window.setTimeout(() => {
      setVerifyingOtp(false);
      const dest = loginDemo(phone, customerMode);
      navigate(`/${dest}${location.search}`, { replace: true });
    }, 450);
  };

  if (demoMode) {
    return (
      <div className="h-full flex flex-col overflow-hidden bg-surface animate-page-enter">
        <TopBar
          title={demoStep === 'phone' ? t('loginTitle') : t('loginOtpTitle')}
          onBack={() => {
            if (demoStep === 'otp') {
              setDemoStep('phone');
              setOtpError('');
            } else {
              navigate(`/${location.search}`);
            }
          }}
        />

        {demoStep === 'phone' ? (
          <form onSubmit={handleSendOtp} className="flex-1 min-h-0 flex flex-col overflow-hidden">
            <div className="flex-1 min-h-0 px-4 pt-3 pb-2 flex flex-col justify-start gap-3 overflow-y-auto">
              <div className="px-3 py-2 rounded-xl bg-primary-tint border border-primary/25 flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-primary">
                  {t('loginDemoModeActive')}
                </span>
                <button
                  type="button"
                  onClick={() => setDemoMode(false)}
                  className="text-xs font-bold text-primary underline cursor-pointer"
                >
                  {t('cancel')}
                </button>
              </div>

              <Input
                label={t('loginPhoneLabel')}
                name="phone"
                type="tel"
                inputMode="numeric"
                dir="ltr"
                autoComplete="username"
                placeholder={t('loginPhonePlaceholder')}
                value={phone}
                onChange={(e) => handlePhoneChange(e.target.value)}
                error={phoneError}
                prefix={
                  <span className="inline-flex items-center border-e border-line pe-2.5 text-ink tabular-nums" dir="ltr">
                    +91
                  </span>
                }
                suffix={
                  <span className="text-xs font-medium text-ink-muted tabular-nums pe-1" dir="ltr">
                    {phone.length}/10
                  </span>
                }
              />

              <div>
                <p className="text-xs font-semibold text-ink-muted mb-1.5">
                  {t('loginCustomerType')}
                </p>
                <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-subtle">
                  <button
                    type="button"
                    onClick={() => setCustomerMode('new')}
                    className={`min-h-[48px] px-2 rounded-xl text-xs font-semibold transition-all cursor-pointer truncate ${
                      customerMode === 'new' ? 'bg-card text-primary shadow-xs' : 'text-ink-muted'
                    }`}
                  >
                    {t('loginNewCustomer')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setCustomerMode('returning')}
                    className={`min-h-[48px] px-2 rounded-xl text-xs font-semibold transition-all cursor-pointer truncate ${
                      customerMode === 'returning' ? 'bg-card text-primary shadow-xs' : 'text-ink-muted'
                    }`}
                  >
                    {t('loginExistingCustomer')}
                  </button>
                </div>
              </div>
            </div>

            <div className="shrink-0 px-4 pt-2 pb-3 pb-safe space-y-2 bg-surface">
              <Button type="submit" variant="accent" size="md" fullWidth loading={sendingOtp}>
                {t('loginSendOtp')}
              </Button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="flex-1 min-h-0 flex flex-col overflow-hidden">
            <div className="flex-1 min-h-0 px-4 pt-4 pb-2 flex flex-col justify-start gap-4 overflow-hidden">
              <div className="w-11 h-11 rounded-2xl bg-primary-tint text-primary flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5" aria-hidden="true" />
              </div>

              <div>
                <h2 className="text-[20px] font-extrabold tracking-tight text-ink leading-tight">
                  {t('loginOtpTitle')}
                </h2>
                <p className="text-[13px] text-ink-muted mt-1 leading-snug">
                  {t('loginOtpSubtitle')}{' '}
                  <span className="font-bold text-ink tabular-nums inline-block" dir="ltr">
                    +91 {formatIndianPhone(phone)}
                  </span>{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setDemoStep('phone');
                      setOtpError('');
                    }}
                    className="text-primary font-semibold hover:underline cursor-pointer"
                  >
                    {t('loginChangeNumber')}
                  </button>
                </p>
              </div>

              <div>
                <div className="grid grid-cols-4 gap-2.5">
                  {otpDigits.map((digit, i) => (
                    <input
                      key={i}
                      ref={(el) => {
                        otpRefs.current[i] = el;
                      }}
                      type="tel"
                      inputMode="numeric"
                      maxLength={4}
                      aria-label={`OTP digit ${i + 1}`}
                      value={digit}
                      onChange={(e) => handleOtpChange(i, e.target.value)}
                      onKeyDown={(e) => handleOtpKeyDown(i, e)}
                      className={`h-13 w-full text-center text-2xl font-extrabold tabular-nums rounded-2xl bg-card border transition-all focus:outline-none ${
                        otpError
                          ? 'border-error text-error'
                          : digit
                          ? 'border-primary text-ink'
                          : 'border-line text-ink focus:border-primary'
                      }`}
                    />
                  ))}
                </div>
                {otpError && (
                  <p role="alert" className="mt-2 text-xs font-medium text-error">
                    {otpError}
                  </p>
                )}
                <div className="mt-3.5 flex items-center justify-between text-xs">
                  <span className="font-semibold text-primary bg-primary-tint px-2.5 py-1 rounded-lg tabular-nums">
                    {t('loginDemoHint')}
                  </span>
                  {resendTimer > 0 ? (
                    <span className="text-ink-muted tabular-nums font-medium">
                      {t('loginResendIn')} 0:{String(resendTimer).padStart(2, '0')}
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setOtpDigits(['', '', '', '']);
                        setOtpError('');
                        setResendTimer(30);
                      }}
                      className="font-bold text-primary hover:underline min-h-[36px] px-1 cursor-pointer"
                    >
                      {t('loginResend')}
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="shrink-0 px-4 pt-2 pb-3 pb-safe bg-surface">
              <Button type="submit" variant="accent" size="md" fullWidth loading={verifyingOtp}>
                {t('loginVerifyOtp')}
              </Button>
            </div>
          </form>
        )}
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col overflow-hidden bg-surface animate-page-enter">
      <TopBar
        title={pinMode === 'create' ? t('loginCreatePinTitle') : t('loginTitle')}
        onBack={() => navigate(`/${location.search}`)}
      />

      <form onSubmit={handlePinSubmit} className="flex-1 min-h-0 flex flex-col overflow-hidden">
        <div className="flex-1 min-h-0 px-4 pt-3 pb-2 flex flex-col justify-start gap-3 overflow-y-auto">
          {isOffline && (
            <div
              role="status"
              className="px-3 py-2 rounded-xl bg-warning-tint border border-warning/40 flex items-center gap-2 shrink-0"
            >
              <WifiOff className="w-4 h-4 text-warning shrink-0" />
              <p className="text-xs font-semibold text-ink leading-snug">
                {t('offlineBanner')}
              </p>
            </div>
          )}

          {sessionExpired && (
            <div
              role="status"
              className="px-3 py-2 rounded-xl bg-warning-tint border border-warning/40 flex items-center gap-2 shrink-0"
            >
              <AlertTriangle className="w-4 h-4 text-warning shrink-0" />
              <p className="text-xs font-semibold text-ink leading-snug">
                {t('loginSessionExpired')}
              </p>
            </div>
          )}

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-primary-tint text-primary flex items-center justify-center shrink-0">
              {pinMode === 'create' ? (
                <Lock className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Smartphone className="w-5 h-5" aria-hidden="true" />
              )}
            </div>
            <div className="min-w-0">
              <h2 className="text-[18px] font-extrabold tracking-tight text-ink leading-tight">
                {pinMode === 'create' ? t('loginCreatePinTitle') : t('loginTitle')}
              </h2>
              <p className="text-[12px] text-ink-muted mt-0.5 leading-snug">
                {pinMode === 'create' ? t('loginCreatePinSub') : t('loginExistingPinSub')}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-subtle shrink-0">
            <button
              type="button"
              onClick={() => {
                setPinMode('login');
                setConfirmPin('');
                setPinError('');
                setConfirmPinError('');
                setFormError('');
              }}
              className={`min-h-[44px] px-2 rounded-xl text-xs font-semibold transition-all cursor-pointer truncate ${
                pinMode === 'login' ? 'bg-card text-primary shadow-xs' : 'text-ink-muted'
              }`}
            >
              {t('loginModeExisting')}
            </button>
            <button
              type="button"
              onClick={() => {
                setPinMode('create');
                setPinError('');
                setConfirmPinError('');
                setFormError('');
              }}
              className={`min-h-[44px] px-2 rounded-xl text-xs font-semibold transition-all cursor-pointer truncate ${
                pinMode === 'create' ? 'bg-card text-primary shadow-xs' : 'text-ink-muted'
              }`}
            >
              {t('loginModeNew')}
            </button>
          </div>

          <Input
            label={t('loginPhoneLabel')}
            name="phone"
            type="tel"
            inputMode="numeric"
            dir="ltr"
            autoComplete="username"
            placeholder={t('loginPhonePlaceholder')}
            value={phone}
            onChange={(e) => handlePhoneChange(e.target.value)}
            error={phoneError}
            prefix={
              <span
                className="inline-flex items-center border-e border-line pe-2.5 text-ink tabular-nums"
                dir="ltr"
              >
                +91
              </span>
            }
            suffix={
              <span className="text-xs font-medium text-ink-muted tabular-nums pe-1" dir="ltr">
                {phone.length}/10
              </span>
            }
            autoFocus={!lastPhone}
          />

          <Input
            label={t('loginPinLabel')}
            name="pin"
            type={showPin ? 'text' : 'password'}
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={6}
            dir="ltr"
            autoComplete={pinMode === 'create' ? 'new-password' : 'current-password'}
            placeholder={t('loginPinPlaceholder')}
            value={pin}
            onChange={(e) => handlePinChange(e.target.value)}
            error={pinError}
            className="tracking-widest font-bold tabular-nums"
            suffix={
              <button
                type="button"
                onClick={() => setShowPin((s) => !s)}
                aria-label={showPin ? t('loginHidePin') : t('loginShowPin')}
                className="w-9 h-9 rounded-lg flex items-center justify-center text-ink-muted hover:text-ink cursor-pointer"
              >
                {showPin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            }
            autoFocus={Boolean(lastPhone)}
          />

          {pinMode === 'create' && (
            <Input
              label={t('loginConfirmPinLabel')}
              name="confirmPin"
              type={showConfirmPin ? 'text' : 'password'}
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={6}
              dir="ltr"
              autoComplete="new-password"
              placeholder={t('loginPinPlaceholder')}
              value={confirmPin}
              onChange={(e) => handleConfirmPinChange(e.target.value)}
              error={confirmPinError}
              className="tracking-widest font-bold tabular-nums"
              suffix={
                <button
                  type="button"
                  onClick={() => setShowConfirmPin((s) => !s)}
                  aria-label={showConfirmPin ? t('loginHidePin') : t('loginShowPin')}
                  className="w-9 h-9 rounded-lg flex items-center justify-center text-ink-muted hover:text-ink cursor-pointer"
                >
                  {showConfirmPin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              }
            />
          )}

          {formError && (
            <div
              role="alert"
              className="px-3 py-2 rounded-xl bg-error-tint border border-error/40 text-xs font-semibold text-error"
            >
              {formError}
            </div>
          )}

          {pinMode === 'login' && (
            <div className="flex items-center justify-end">
              <button
                type="button"
                onClick={() => setForgotOpen(true)}
                className="text-xs font-bold text-primary hover:underline min-h-[36px] px-1 cursor-pointer"
              >
                {t('loginForgotPin')}
              </button>
            </div>
          )}
        </div>

        <div className="shrink-0 px-4 pt-2 pb-3 pb-safe space-y-2 bg-surface border-t border-line/60">
          <Button
            type="submit"
            variant="accent"
            size="md"
            fullWidth
            loading={submitting}
          >
            {pinMode === 'create' ? t('loginCreateBtn') : t('loginBtn')}
          </Button>
          <div className="flex items-center justify-between gap-2 px-1">
            <p className="text-[10px] text-ink-muted leading-snug truncate">
              {t('loginTermsNote')}
            </p>
            <button
              type="button"
              onClick={() => setDemoMode(true)}
              className="text-[11px] font-semibold text-primary hover:underline shrink-0 cursor-pointer"
            >
              {t('loginDemoModeToggle')}
            </button>
          </div>
        </div>
      </form>

      <Modal
        open={forgotOpen}
        onClose={() => setForgotOpen(false)}
        title={t('loginForgotPinTitle')}
        footer={
          <Button variant="primary" size="sm" fullWidth onClick={() => setForgotOpen(false)}>
            {t('close')}
          </Button>
        }
      >
        <div className="space-y-3">
          <p className="text-xs text-ink-muted leading-relaxed">
            {t('loginForgotPinDesc')}
          </p>
          <div className="p-3 rounded-xl bg-success-tint border border-success/30 flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-lg bg-success text-success-fg flex items-center justify-center shrink-0">
              <MessageCircle className="w-4 h-4" />
            </span>
            <span dir="ltr" className="text-sm font-extrabold text-ink tabular-nums">
              {SUPPORT_WHATSAPP}
            </span>
          </div>
        </div>
      </Modal>
    </div>
  );
};
