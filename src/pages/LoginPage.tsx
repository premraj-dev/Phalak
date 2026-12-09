import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ShieldCheck, Smartphone } from 'lucide-react';
import { useApp } from '../store/AppContext';
import { TopBar } from '../components/TopBar';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import { formatIndianPhone } from '../utils/fileUtils';

const INDIAN_MOBILE_REGEX = /^[6-9]\d{9}$/;
const DEMO_OTP = '1234';

export const LoginPage: React.FC = () => {
  const { t, login, showToast, shopProfile } = useApp();
  const navigate = useNavigate();
  const location = useLocation();

  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [phone, setPhone] = useState(shopProfile?.contactNumber || '');
  const [phoneError, setPhoneError] = useState('');
  const [otpDigits, setOtpDigits] = useState<string[]>(['', '', '', '']);
  const [otpError, setOtpError] = useState('');
  const [resendTimer, setResendTimer] = useState(0);
  const [sending, setSending] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [customerMode, setCustomerMode] = useState<'new' | 'returning'>(
    shopProfile ? 'returning' : 'new'
  );

  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (resendTimer <= 0) return;
    const id = window.setTimeout(() => setResendTimer((s) => s - 1), 1000);
    return () => window.clearTimeout(id);
  }, [resendTimer]);

  const handlePhoneChange = (val: string) => {
    const clean = val.replace(/\D/g, '').slice(0, 10);
    setPhone(clean);
    if (phoneError) setPhoneError('');
  };

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!INDIAN_MOBILE_REGEX.test(phone)) {
      setPhoneError(t('loginPhoneError'));
      return;
    }
    setSending(true);
    window.setTimeout(() => {
      setSending(false);
      setStep('otp');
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
      const focusIdx = Math.min(3, digits.length - 1);
      otpRefs.current[focusIdx]?.focus();
      return;
    }

    const next = [...otpDigits];
    next[index] = digits;
    setOtpDigits(next);

    if (digits && index < 3) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handleResend = () => {
    if (resendTimer > 0) return;
    setOtpDigits(['', '', '', '']);
    setOtpError('');
    setResendTimer(30);
    showToast(t('loginOtpSentToast'), 'info');
    otpRefs.current[0]?.focus();
  };

  const handleVerify = (e: React.FormEvent) => {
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

    setVerifying(true);
    window.setTimeout(() => {
      setVerifying(false);
      const dest = login(phone, customerMode);
      navigate(`/${dest}${location.search}`, { replace: true });
    }, 450);
  };

  return (
    <div className="h-full flex flex-col overflow-hidden bg-surface animate-page-enter">
      <TopBar
        title={step === 'phone' ? t('loginTitle') : t('loginOtpTitle')}
        onBack={() => {
          if (step === 'otp') {
            setStep('phone');
            setOtpError('');
          } else {
            navigate(`/${location.search}`);
          }
        }}
      />

      {step === 'phone' ? (
        <form onSubmit={handleSendOtp} className="flex-1 min-h-0 flex flex-col overflow-hidden">
          <div className="flex-1 min-h-0 px-4 pt-4 pb-2 flex flex-col justify-start gap-4 overflow-hidden">
            <div className="w-11 h-11 rounded-2xl bg-primary-tint text-primary flex items-center justify-center shrink-0">
              <Smartphone className="w-5 h-5" aria-hidden="true" />
            </div>

            <div>
              <h2 className="text-[20px] font-extrabold tracking-tight text-ink leading-tight">
                {t('loginTitle')}
              </h2>
              <p className="text-[13px] text-ink-muted mt-1 leading-snug">
                {t('loginSubtitle')}
              </p>
            </div>

            <Input
              label={t('loginPhoneLabel')}
              type="tel"
              inputMode="numeric"
              dir="ltr"
              autoComplete="tel-national"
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
              autoFocus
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
                    customerMode === 'new'
                      ? 'bg-card text-primary shadow-xs'
                      : 'text-ink-muted'
                  }`}
                >
                  {t('loginNewCustomer')}
                </button>
                <button
                  type="button"
                  onClick={() => setCustomerMode('returning')}
                  className={`min-h-[48px] px-2 rounded-xl text-xs font-semibold transition-all cursor-pointer truncate ${
                    customerMode === 'returning'
                      ? 'bg-card text-primary shadow-xs'
                      : 'text-ink-muted'
                  }`}
                >
                  {t('loginExistingCustomer')}
                </button>
              </div>
            </div>
          </div>

          <div className="shrink-0 px-4 pt-2 pb-3 pb-safe space-y-2 bg-surface">
            <Button type="submit" variant="accent" size="md" fullWidth loading={sending}>
              {t('loginSendOtp')}
            </Button>
            <p className="text-[11px] text-center text-ink-muted leading-snug px-2">
              {t('loginTermsNote')}
            </p>
          </div>
        </form>
      ) : (
        <form onSubmit={handleVerify} className="flex-1 min-h-0 flex flex-col overflow-hidden">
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
                    setStep('phone');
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
                        ? 'border-error text-error focus:ring-2 focus:ring-error/25'
                        : digit
                        ? 'border-primary text-ink focus:ring-2 focus:ring-primary/25'
                        : 'border-line text-ink focus:border-primary focus:ring-2 focus:ring-primary/20'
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
                    onClick={handleResend}
                    className="font-bold text-primary hover:underline min-h-[36px] px-1 cursor-pointer"
                  >
                    {t('loginResend')}
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="shrink-0 px-4 pt-2 pb-3 pb-safe bg-surface">
            <Button type="submit" variant="accent" size="md" fullWidth loading={verifying}>
              {t('loginVerifyOtp')}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
};
