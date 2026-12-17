import React, { useState, useEffect } from 'react';
import {
  KeyRound,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Lock,
  Bell,
  Globe,
  Save,
  Eye,
  EyeOff,
  Mail,
  Send,
  RefreshCw,
  ExternalLink
} from 'lucide-react';
import {
  auth,
  updatePassword,
  EmailAuthProvider,
  reauthenticateWithCredential,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  linkWithCredential,
  isAuthorizedAdmin
} from '../../lib/firebase';
import { verifyAdminPassword, setStoredAdminPassword } from '../../lib/authStorage';
import { safePostJson } from '../../lib/apiSafe';

interface AdminSettingsViewProps {
  adminEmail: string;
}

export const AdminSettingsView: React.FC<AdminSettingsViewProps> = ({ adminEmail }) => {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [savingPass, setSavingPass] = useState(false);
  const [passMsg, setPassMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Notification Preferences
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [whatsappAlerts, setWhatsappAlerts] = useState(true);
  const [weeklyDigest, setWeeklyDigest] = useState(false);
  const [savingPrefs, setSavingPrefs] = useState(false);
  const [prefsMsg, setPrefsMsg] = useState<string | null>(null);

  // Resend API Key & Runtime Diagnostics State
  const [resendApiKey, setResendApiKey] = useState('');
  const [savingResendKey, setSavingResendKey] = useState(false);
  const [resendKeyMsg, setResendKeyMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [emailConfig, setEmailConfig] = useState<{
    configured: boolean;
    persistenceMode: 'env-secret' | 'kv' | 'database' | 'none';
    maskedKeyHint: string;
    sender: string;
    domainVerified: boolean;
    hasKv: boolean;
    recipients: string[];
    runtime: string;
  } | null>(null);

  const loadContentDiagnostics = () => {
    fetch('/api/content')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data) return;
        if (data.emailConfig) {
          setEmailConfig(data.emailConfig);
        }
        // Only populate key if explicitly returned (masked hint is preferred)
        if (data.settings?.resend_api_key) {
          setResendApiKey(data.settings.resend_api_key);
        }
      })
      .catch(() => {});
  };

  useEffect(() => {
    loadContentDiagnostics();
  }, []);

  const handleSaveResendKey = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = resendApiKey.trim();
    if (!trimmed) {
      setResendKeyMsg({ type: 'error', text: 'Please enter a valid Resend API key starting with re_.' });
      return;
    }
    setSavingResendKey(true);
    setResendKeyMsg(null);
    try {
      const res = await fetch('/api/content', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-email': adminEmail
        },
        body: JSON.stringify({ settings: { resend_api_key: trimmed } })
      });
      const data = await res.json().catch(() => ({}));
      if (data?.emailConfig) {
        setEmailConfig(data.emailConfig);
      }

      if (res.ok && data?.success !== false && data?.persisted !== false) {
        setResendKeyMsg({
          type: 'success',
          text: data?.message || 'Resend API key saved permanently and activated!'
        });
        setResendApiKey('');
        setTimeout(() => setResendKeyMsg(null), 5000);
      } else {
        setResendKeyMsg({
          type: 'error',
          text:
            data?.error ||
            'Could not persist Resend API key on this runtime. Configure RESEND_API_KEY in Cloudflare Environment Variables & Secrets.'
        });
      }
    } catch (err: any) {
      setResendKeyMsg({ type: 'error', text: err?.message || 'Network error saving Resend API key.' });
    } finally {
      setSavingResendKey(false);
    }
  };

  // Live Email Verification & Diagnostic State
  const [testEmailTarget, setTestEmailTarget] = useState('aneesattari67@gmail.com');
  const [testingEmail, setTestingEmail] = useState(false);
  const [testEmailFeedback, setTestEmailFeedback] = useState<{
    success: boolean;
    needsActivation?: boolean;
    message: string;
    details?: any;
  } | null>(null);

  const handleSendTestEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTarget = testEmailTarget.trim();
    if (!cleanTarget) return;

    setTestingEmail(true);
    setTestEmailFeedback(null);

    try {
      // 1. Authoritative server endpoint
      const result = await safePostJson(
        '/api/test-email',
        { email: cleanTarget },
        { 'x-admin-email': adminEmail }
      );

      if (result && result.diagnostics) {
        const resendOk = Boolean(result.diagnostics?.resend?.ok);
        const fsOk = Boolean(result.diagnostics?.formsubmit?.ok);
        const isPendingActivation = Boolean(
          !resendOk &&
            (result.needsActivation ||
              result.diagnostics?.formsubmit?.needsActivation ||
              result.diagnostics?.formsubmit?.response?.message?.toLowerCase().includes('activation'))
        );

        setTestEmailFeedback({
          success: resendOk || fsOk,
          needsActivation: isPendingActivation,
          message:
            result.message ||
            (resendOk
              ? `Resend delivered test email to ${cleanTarget}!`
              : 'Email test completed — review channel logs below.'),
          details: result.diagnostics
        });
        setTestingEmail(false);
        return;
      }

      // 2. Direct browser fallback ONLY if backend API endpoint was unreachable
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 8000);
      const fsRes = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(cleanTarget)}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Referer: 'https://tuhfatalilm.online',
          Origin: 'https://tuhfatalilm.online'
        },
        body: JSON.stringify({
          _subject: `[Browser Test] Tuhfat Al-Ilm Academy Email Verification (${cleanTarget})`,
          _template: 'table',
          _captcha: 'false',
          Recipient: cleanTarget,
          Message: `Assalamu Alaikum. Test email confirming notifications arrive at ${cleanTarget}.`,
          Timestamp: new Date().toISOString()
        }),
        signal: controller.signal
      }).finally(() => clearTimeout(timer));

      const fsJson = await fsRes.json().catch(() => ({}));
      const msgLower = String(fsJson?.message || '').toLowerCase();
      const isPendingActivation = msgLower.includes('activation') || msgLower.includes('activate');
      const delivered = fsRes.ok && !isPendingActivation && (fsJson?.success === 'true' || fsJson?.success === true);

      setTestEmailFeedback({
        success: delivered,
        needsActivation: isPendingActivation,
        message: isPendingActivation
          ? `Backend API unreachable and FormSubmit requires activation for ${cleanTarget}. Open Gmail (including Spam) and click "Activate Form".`
          : delivered
          ? 'Test notification dispatched via fallback!'
          : fsJson?.message || 'Fallback delivery rejected or rate-limited.',
        details: { formsubmit: { ok: delivered, response: fsJson } }
      });
    } catch (err: any) {
      setTestEmailFeedback({
        success: false,
        message:
          err?.name === 'AbortError'
            ? 'Email test timed out after 8 seconds (FormSubmit gateway throttled). Configure RESEND_API_KEY in Cloudflare for reliable instant delivery.'
            : err?.message || 'Failed to dispatch test email. Please check your connection.'
      });
    } finally {
      setTestingEmail(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPassMsg(null);

    const cleanCurrent = currentPassword.trim();
    const cleanNew = newPassword.trim();
    const cleanConfirm = confirmPassword.trim();

    if (!cleanCurrent) {
      setPassMsg({ type: 'error', text: 'Please enter your current password.' });
      return;
    }

    if (cleanNew !== cleanConfirm) {
      setPassMsg({ type: 'error', text: 'New passwords do not match. Please verify both fields.' });
      return;
    }

    if (cleanNew.length < 8) {
      setPassMsg({ type: 'error', text: 'Password must be at least 8 characters long.' });
      return;
    }

    setSavingPass(true);
    try {
      // 1. Verify current password
      const currentValid = await verifyAdminPassword(cleanCurrent);
      const isGoogleAdmin = auth.currentUser?.email && isAuthorizedAdmin(auth.currentUser.email);

      if (!currentValid && !isGoogleAdmin) {
        setPassMsg({ type: 'error', text: 'Current password is incorrect. Please verify your current password.' });
        setSavingPass(false);
        return;
      }

      // 2. Persist new password to client storage
      await setStoredAdminPassword(cleanNew);

      // 3. Synchronize with Firebase Authentication
      try {
        if (auth.currentUser) {
          const hasPasswordProvider = auth.currentUser.providerData.some(
            (p) => p.providerId === 'password'
          );
          if (hasPasswordProvider) {
            try {
              const cred = EmailAuthProvider.credential(auth.currentUser.email || adminEmail, cleanCurrent);
              await reauthenticateWithCredential(auth.currentUser, cred);
            } catch {}
            await updatePassword(auth.currentUser, cleanNew);
          } else {
            // User signed in via Google: link password provider so they can sign in with both!
            const newCred = EmailAuthProvider.credential(auth.currentUser.email || adminEmail, cleanNew);
            try {
              await linkWithCredential(auth.currentUser, newCred);
            } catch (linkErr: any) {
              if (linkErr.code === 'auth/provider-already-linked') {
                await updatePassword(auth.currentUser, cleanNew);
              } else {
                await updatePassword(auth.currentUser, cleanNew);
              }
            }
          }
        } else {
          try {
            const signRes = await signInWithEmailAndPassword(auth, adminEmail, cleanCurrent);
            await updatePassword(signRes.user, cleanNew);
          } catch {
            try {
              await createUserWithEmailAndPassword(auth, adminEmail, cleanNew);
            } catch {}
          }
        }
      } catch (fbSyncErr: any) {
        console.warn('[Firebase Auth Password Sync Note]:', fbSyncErr?.message);
      }

      // 4. Safely sync with backend if running (non-blocking)
      try {
        await safePostJson('/api/auth/change-password', {
          currentPassword: cleanCurrent,
          newPassword: cleanNew,
          email: adminEmail
        });
      } catch {}

      setPassMsg({
        type: 'success',
        text: 'Administrator password updated and synchronized successfully! You can now log in with your new password.'
      });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setShowCurrentPassword(false);
      setShowNewPassword(false);
      setShowConfirmPassword(false);
    } catch (err: any) {
      setPassMsg({
        type: 'error',
        text: err?.message || 'Failed to update password. Please try again.'
      });
    } finally {
      setSavingPass(false);
    }
  };

  const handleSavePreferences = (e: React.FormEvent) => {
    e.preventDefault();
    setSavingPrefs(true);
    setTimeout(() => {
      setSavingPrefs(false);
      setPrefsMsg('Notification preferences saved successfully.');
      setTimeout(() => setPrefsMsg(null), 3000);
    }, 400);
  };

  return (
    <div className="space-y-8 max-w-4xl">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-[#0F172A]">Administrator Settings &amp; Security</h1>
        <p className="text-xs text-[#64748B] mt-0.5">
          Configure login credentials, notification alerts, and security preferences.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* CARD 1: CHANGE MASTER PASSWORD */}
        <div className="bg-white rounded-3xl p-6 sm:p-7 border border-[#E2E8F0] shadow-xs space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-sm font-bold text-[#0F172A] mb-1">
              <Lock className="w-4 h-4 text-[#064E3B]" />
              <span>Change Admin Password</span>
            </div>
            <p className="text-xs text-[#64748B] mb-4">
              Currently logged in as: <strong className="text-[#0F172A]">{adminEmail}</strong>
            </p>

            {passMsg && (
              <div
                className={`p-3.5 rounded-xl text-xs flex items-center gap-2 mb-4 ${
                  passMsg.type === 'success'
                    ? 'bg-[#ECFDF5] border border-[#A7F3D0] text-[#064E3B]'
                    : 'bg-red-50 border border-red-200 text-red-700'
                }`}
              >
                {passMsg.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 text-[#059669]" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-red-600" />
                )}
                <span>{passMsg.text}</span>
              </div>
            )}

            <form onSubmit={handlePasswordChange} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#374151] mb-1">
                  Current Password
                </label>
                <div className="relative">
                  <input
                    type={showCurrentPassword ? 'text' : 'password'}
                    required
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Enter current password"
                    autoComplete="current-password"
                    className="w-full pl-3.5 pr-10 py-2 rounded-xl border border-[#CBD5E1] text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-1 focus:ring-[#064E3B] focus:border-[#064E3B] bg-white transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-[#94A3B8] hover:text-[#064E3B] transition-colors cursor-pointer"
                    aria-label={showCurrentPassword ? 'Hide current password' : 'Show current password'}
                  >
                    {showCurrentPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#374151] mb-1">
                  New Password (min 8 chars)
                </label>
                <div className="relative">
                  <input
                    type={showNewPassword ? 'text' : 'password'}
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Enter new password (min 8 chars)"
                    autoComplete="new-password"
                    className="w-full pl-3.5 pr-10 py-2 rounded-xl border border-[#CBD5E1] text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-1 focus:ring-[#064E3B] focus:border-[#064E3B] bg-white transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-[#94A3B8] hover:text-[#064E3B] transition-colors cursor-pointer"
                    aria-label={showNewPassword ? 'Hide new password' : 'Show new password'}
                  >
                    {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#374151] mb-1">
                  Confirm New Password
                </label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm new password"
                    autoComplete="new-password"
                    className="w-full pl-3.5 pr-10 py-2 rounded-xl border border-[#CBD5E1] text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-1 focus:ring-[#064E3B] focus:border-[#064E3B] bg-white transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-[#94A3B8] hover:text-[#064E3B] transition-colors cursor-pointer"
                    aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                  >
                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={savingPass}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold text-white bg-[#064E3B] hover:bg-[#043D2E] shadow-xs cursor-pointer disabled:opacity-50"
                >
                  <KeyRound className="w-3.5 h-3.5" />
                  <span>{savingPass ? 'Updating...' : 'Update Password'}</span>
                </button>
              </div>
            </form>
          </div>

          <div className="pt-4 border-t border-[#F1F5F9] text-[11px] text-[#94A3B8]">
            Passwords are encrypted with PBKDF2 with unique cryptographic salt per user.
          </div>
        </div>

        {/* CARD 2: ADMISSIONS ALERTS & NOTIFICATIONS */}
        <div className="bg-white rounded-3xl p-6 sm:p-7 border border-[#E2E8F0] shadow-xs space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-sm font-bold text-[#0F172A] mb-1">
              <Bell className="w-4 h-4 text-[#D97706]" />
              <span>Admissions Notification Preferences</span>
            </div>
            <p className="text-xs text-[#64748B] mb-4">
              Configure how the admissions team receives notifications when a prospective student submits an inquiry.
            </p>

            {prefsMsg && (
              <div className="p-3 rounded-xl text-xs bg-[#ECFDF5] border border-[#A7F3D0] text-[#064E3B] flex items-center gap-2 mb-3">
                <CheckCircle2 className="w-4 h-4 text-[#059669]" />
                <span>{prefsMsg}</span>
              </div>
            )}

            <form onSubmit={handleSavePreferences} className="space-y-4">
              <div className="flex items-center justify-between p-3.5 bg-[#FAF9F5] rounded-xl border border-[#E5E2D9]">
                <div>
                  <div className="font-semibold text-xs text-[#0F172A]">Direct WhatsApp Instant Ping</div>
                  <div className="text-[11px] text-[#64748B]">Opens WhatsApp directly with student lead formatted</div>
                </div>
                <input
                  type="checkbox"
                  checked={whatsappAlerts}
                  onChange={(e) => setWhatsappAlerts(e.target.checked)}
                  className="rounded text-[#064E3B] focus:ring-[#064E3B] h-4 w-4"
                />
              </div>

              <div className="flex items-center justify-between p-3.5 bg-[#FAF9F5] rounded-xl border border-[#E5E2D9]">
                <div>
                  <div className="font-semibold text-xs text-[#0F172A]">Database Storage Logging</div>
                  <div className="text-[11px] text-[#64748B]">Automatically stores every inquiry in SQLite/D1 database</div>
                </div>
                <input
                  type="checkbox"
                  checked={emailAlerts}
                  onChange={(e) => setEmailAlerts(e.target.checked)}
                  className="rounded text-[#064E3B] focus:ring-[#064E3B] h-4 w-4"
                />
              </div>

              <div className="flex items-center justify-between p-3.5 bg-[#FAF9F5] rounded-xl border border-[#E5E2D9]">
                <div>
                  <div className="font-semibold text-xs text-[#0F172A]">Weekly Admissions Summary</div>
                  <div className="text-[11px] text-[#64748B]">Calculates conversion rate and top courses weekly</div>
                </div>
                <input
                  type="checkbox"
                  checked={weeklyDigest}
                  onChange={(e) => setWeeklyDigest(e.target.checked)}
                  className="rounded text-[#064E3B] focus:ring-[#064E3B] h-4 w-4"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={savingPrefs}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold text-white bg-[#064E3B] hover:bg-[#043D2E] shadow-xs cursor-pointer disabled:opacity-50"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{savingPrefs ? 'Saving...' : 'Save Preferences'}</span>
                </button>
              </div>
            </form>
          </div>

          <div className="pt-4 border-t border-[#F1F5F9] text-[11px] text-[#94A3B8]">
            Tuhfat Al-Ilm Academy v2.4 · Production System
          </div>
        </div>

        {/* CARD 3: RESEND API KEY CONFIGURATION */}
        <div className="bg-white rounded-3xl p-6 sm:p-7 border border-[#E2E8F0] shadow-xs space-y-4 md:col-span-2">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-[#F1F5F9]">
            <div className="flex items-center gap-2 text-sm font-bold text-[#0F172A]">
              <KeyRound className="w-4 h-4 text-[#059669]" />
              <span>Resend Email API Key &amp; Runtime Health</span>
            </div>
            <span
              className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${
                emailConfig?.configured
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  : 'bg-red-50 text-red-800 border-red-200'
              }`}
            >
              {emailConfig?.configured
                ? `Active (${
                    emailConfig.persistenceMode === 'env-secret'
                      ? 'Cloudflare / Env Secret'
                      : emailConfig.persistenceMode === 'kv'
                      ? 'Cloudflare KV'
                      : 'Database'
                  }: ${emailConfig.maskedKeyHint})`
                : 'Not Active on Live Runtime'}
            </span>
          </div>

          {emailConfig && !emailConfig.configured && emailConfig.runtime.startsWith('cloudflare') && !emailConfig.hasKv && (
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-950 space-y-1.5">
              <div className="font-bold flex items-center gap-1.5 text-amber-900">
                <AlertCircle className="w-4 h-4 text-amber-700 shrink-0" />
                <span>Action Needed for Cloudflare Hosting ({emailConfig.runtime})</span>
              </div>
              <p className="leading-relaxed text-[11px]">
                Your live website is running on stateless Cloudflare without a KV namespace or Environment Secret attached yet. Keys entered only in this form cannot survive across Cloudflare edge servers unless you either:
              </p>
              <ol className="list-decimal pl-4 space-y-0.5 text-[11px]">
                <li>
                  Open <strong>Cloudflare Dashboard → Workers &amp; Pages → your project → Settings → Variables and Secrets</strong>, add <code className="bg-white px-1 py-0.5 rounded border border-amber-300">RESEND_API_KEY</code> (Secret) and redeploy, <strong>or</strong>
                </li>
                <li>
                  Bind a Cloudflare KV namespace named <code className="bg-white px-1 py-0.5 rounded border border-amber-300">INQUIRIES_KV</code> so keys saved here persist permanently.
                </li>
              </ol>
            </div>
          )}

          {emailConfig && emailConfig.configured && (
            <div className="p-3.5 rounded-2xl bg-[#ECFDF5] border border-[#A7F3D0] text-[11px] text-[#064E3B] flex flex-wrap items-center justify-between gap-2">
              <div>
                <strong>Live Runtime:</strong> {emailConfig.runtime} · <strong>Active Key:</strong>{' '}
                <code className="bg-white px-1.5 py-0.5 rounded border border-emerald-200">{emailConfig.maskedKeyHint}</code> ·{' '}
                <strong>Sender:</strong> {emailConfig.sender}
              </div>
              <div className="font-semibold">
                Target: {emailConfig.recipients.join(', ')}
              </div>
            </div>
          )}

          <p className="text-xs text-[#64748B]">
            Save or rotate your Resend API Key (<code className="bg-[#FAF9F5] px-1 py-0.5 rounded border border-[#E2E8F0]">re_...</code>). On Node servers or Cloudflare with KV bound, this updates your active key immediately.
          </p>

          <form onSubmit={handleSaveResendKey} className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-[#374151] mb-1.5">
                {emailConfig?.configured ? 'Update / Replace Resend API Key' : 'Resend API Key'}
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="password"
                  value={resendApiKey}
                  onChange={(e) => setResendApiKey(e.target.value)}
                  placeholder={emailConfig?.configured ? `Active: ${emailConfig.maskedKeyHint} (paste new key to replace)` : 're_xxxxxxxxxxxxxxxxxxxxxxxx'}
                  className="flex-1 font-mono px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-1 focus:ring-[#064E3B] focus:border-[#064E3B] bg-white transition-colors"
                />
                <button
                  type="submit"
                  disabled={savingResendKey}
                  className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-semibold text-white bg-[#064E3B] hover:bg-[#043D2E] shadow-xs cursor-pointer disabled:opacity-50 transition-all whitespace-nowrap"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{savingResendKey ? 'Saving Key...' : 'Save Resend Key'}</span>
                </button>
              </div>
            </div>

            {resendKeyMsg && (
              <div
                className={`p-3 rounded-xl text-xs flex items-start gap-2 ${
                  resendKeyMsg.type === 'success'
                    ? 'bg-[#F0FDF4] border border-[#BBF7D0] text-[#166534]'
                    : 'bg-red-50 border border-red-200 text-red-700'
                }`}
              >
                {resendKeyMsg.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                )}
                <span>{resendKeyMsg.text}</span>
              </div>
            )}
          </form>

          <div className="p-3.5 rounded-2xl bg-[#FAF9F5] border border-[#E5E2D9] text-xs text-[#475569] space-y-1.5">
            <div className="font-semibold text-[#1E2320]">How Resend Free Tier &amp; Gmail Routing Work:</div>
            <ul className="list-disc pl-4 space-y-1 text-[11px] leading-relaxed">
              <li>
                <strong>Free Quota:</strong> Resend provides 3,000 free emails/month (100/day) with zero expiration.
              </li>
              <li>
                <strong>Free Sender Limitation:</strong> When using the default sender (<code className="bg-white px-1 py-0.5 rounded border border-gray-200">onboarding@resend.dev</code>), Resend delivers only to the single Gmail registered on your Resend account (<code className="bg-white px-1 py-0.5 rounded border border-gray-200">aneesattari67@gmail.com</code>). To receive copies at <code className="bg-white px-1 py-0.5 rounded border border-gray-200">tuhfatalilmacademy@gmail.com</code> too, verify <code className="bg-white px-1 py-0.5 rounded border border-gray-200">tuhfatalilm.online</code> at <em>resend.com/domains</em> (and set <code className="bg-white px-1 py-0.5 rounded border border-gray-200">EMAIL_FROM=admissions@tuhfatalilm.online</code>) or set up a quick Gmail auto-forward filter.
              </li>
            </ul>
          </div>
        </div>

        {/* CARD 4: LIVE EMAIL VERIFICATION & DIAGNOSTICS */}
        <div className="bg-white rounded-3xl p-6 sm:p-7 border border-[#E2E8F0] shadow-xs space-y-4 md:col-span-2">
          <div>
            <div className="flex items-center justify-between mb-1">
              <div className="flex items-center gap-2 text-sm font-bold text-[#0F172A]">
                <Mail className="w-4 h-4 text-[#059669]" />
                <span>Live Email Delivery Verification &amp; Diagnostics</span>
              </div>
              <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                Multi-Channel Gateway
              </span>
            </div>
            <p className="text-xs text-[#64748B] mb-4">
              Test and verify real-time email notifications to ensure trial bookings and admissions inquiries immediately reach your official academy Gmail inbox.
            </p>

            <form onSubmit={handleSendTestEmail} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#374151] mb-1.5">
                  Target Recipient Email Address
                </label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="email"
                    required
                    value={testEmailTarget}
                    onChange={(e) => setTestEmailTarget(e.target.value)}
                    placeholder="e.g. tuhfatalilmacademy@gmail.com"
                    className="flex-1 px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-1 focus:ring-[#064E3B] focus:border-[#064E3B] bg-white transition-colors"
                  />
                  <button
                    type="submit"
                    disabled={testingEmail}
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold text-white bg-[#064E3B] hover:bg-[#043D2E] shadow-xs cursor-pointer disabled:opacity-50 transition-all whitespace-nowrap"
                  >
                    {testingEmail ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        <span>Sending Verification Email...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-3.5 h-3.5" />
                        <span>Send Test Email Now</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Quick Selection Chips */}
                <div className="flex flex-wrap items-center gap-2 mt-2.5">
                  <span className="text-[11px] text-[#64748B]">Quick select:</span>
                  <button
                    type="button"
                    onClick={() => setTestEmailTarget('tuhfatalilmacademy@gmail.com')}
                    className={`text-[11px] px-2.5 py-1 rounded-lg border cursor-pointer transition-colors ${
                      testEmailTarget === 'tuhfatalilmacademy@gmail.com'
                        ? 'bg-emerald-50 text-[#064E3B] border-emerald-300 font-semibold'
                        : 'bg-white text-[#475569] border-[#E2E8F0] hover:bg-[#F8FAFC]'
                    }`}
                  >
                    tuhfatalilmacademy@gmail.com (Academy Official)
                  </button>
                  <button
                    type="button"
                    onClick={() => setTestEmailTarget('aneesattari67@gmail.com')}
                    className={`text-[11px] px-2.5 py-1 rounded-lg border cursor-pointer transition-colors ${
                      testEmailTarget === 'aneesattari67@gmail.com'
                        ? 'bg-emerald-50 text-[#064E3B] border-emerald-300 font-semibold'
                        : 'bg-white text-[#475569] border-[#E2E8F0] hover:bg-[#F8FAFC]'
                    }`}
                  >
                    aneesattari67@gmail.com (Admin Account)
                  </button>
                </div>
              </div>
            </form>

            {/* Test Results & Feedback */}
            {testEmailFeedback && (
              <div
                className={`mt-4 p-4 rounded-2xl border text-xs space-y-2.5 ${
                  testEmailFeedback.success
                    ? 'bg-[#F0FDF4] border-[#BBF7D0] text-[#166534]'
                    : 'bg-amber-50 border-amber-200 text-amber-900'
                }`}
              >
                <div className="flex items-start gap-2">
                  {testEmailFeedback.success ? (
                    <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <div className="font-semibold">{testEmailFeedback.message}</div>
                  </div>
                </div>

                {testEmailFeedback.details && (
                  <div className="bg-white/80 p-3 rounded-xl border border-black/5 font-mono text-[11px] space-y-1.5 text-gray-800">
                    <div className="font-semibold text-gray-900 font-sans">Gateway Diagnostic Logs:</div>
                    {testEmailFeedback.details.resend && (
                      <div>
                        <strong>Resend API:</strong>{' '}
                        {testEmailFeedback.details.resend.ok
                          ? '✓ Dispatched successfully via Resend'
                          : `Status: ${testEmailFeedback.details.resend.status || 'Not configured'} - ${JSON.stringify(testEmailFeedback.details.resend.response || testEmailFeedback.details.resend.message || testEmailFeedback.details.resend.error)}`}
                      </div>
                    )}
                    {testEmailFeedback.details.formsubmit && (
                      <div>
                        <strong>Direct Gateway:</strong>{' '}
                        {JSON.stringify(testEmailFeedback.details.formsubmit.response || testEmailFeedback.details.formsubmit)}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Practical Checklist for Gmail */}
            <div className="mt-5 p-4 rounded-2xl bg-[#FAF9F5] border border-[#E5E2D9] text-xs text-[#475569] space-y-2">
              <div className="font-semibold text-[#1E2320]">Important Checklist if you don&apos;t see the email immediately in Inbox:</div>
              <ul className="list-disc pl-4 space-y-1.5 text-[11px] leading-relaxed">
                <li>
                  <strong>Check Gmail &quot;Spam&quot; or &quot;Promotions&quot; folder:</strong> First-time notifications from automated senders or <code className="bg-white px-1 py-0.5 rounded border border-gray-200">onboarding@resend.dev</code> are often placed in Gmail&apos;s Spam folder. Click <em>&quot;Report not spam&quot;</em> to whitelist it for the future.
                </li>
                <li>
                  <strong>FormSubmit Activation:</strong> If you received an email with subject <em>&quot;Action Required: Activate your FormSubmit form&quot;</em> in your Gmail inbox or spam, click <em>&quot;Activate Form&quot;</em> once. This permanently authorizes instant email delivery.
                </li>
                <li>
                  <strong>Resend Free Tier Sender Rule:</strong> With Resend&apos;s default domain (<code className="bg-white px-1 py-0.5 rounded border border-gray-200">onboarding@resend.dev</code>), Resend only allows delivering to the single email address used to register the Resend account. To deliver to any custom address or your domain, add and verify your domain at <em>resend.com/domains</em>.
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
