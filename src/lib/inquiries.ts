import { db } from './firebase';
import { safePostJson } from './apiSafe';
import { doc, setDoc } from 'firebase/firestore';

export interface InquiryRecord {
  id: string;
  name: string;
  parent_name?: string;
  phone: string;
  email?: string;
  course: string;
  preferred_date?: string;
  preferred_time?: string;
  timezone?: string;
  country?: string;
  message?: string;
  status: 'New' | 'Contacted' | 'Trial Scheduled' | 'Enrolled' | 'Closed';
  source?: string;
  notes?: string;
  email_sent?: boolean;
  email_provider?: string;
  email_error?: string;
  created_at: string;
  updated_at: string;
}

export interface SubmitTrialParams {
  name: string;
  parent_name?: string;
  phone: string;
  email?: string;
  course: string;
  preferred_date?: string;
  preferred_time?: string;
  timezone?: string;
  country?: string;
  message?: string;
  formMode?: 'trial' | 'general';
}

const LOCAL_STORAGE_KEY = 'tuhfat_local_inquiries';
const BACKUP_STORAGE_KEY = 'tuhfat_inquiries_backup';

export function getLocalInquiries(): InquiryRecord[] {
  try {
    let raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) {
      raw = localStorage.getItem(BACKUP_STORAGE_KEY);
      if (raw) {
        localStorage.setItem(LOCAL_STORAGE_KEY, raw);
      }
    }
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveLocalInquiry(record: InquiryRecord): void {
  try {
    const existing = getLocalInquiries();
    const updated = [record, ...existing.filter((item) => item.id !== record.id)];
    const serialized = JSON.stringify(updated);
    localStorage.setItem(LOCAL_STORAGE_KEY, serialized);
    localStorage.setItem(BACKUP_STORAGE_KEY, serialized);
  } catch (err) {
    console.warn('Unable to persist inquiry to localStorage:', err);
  }
}

/**
 * Submits an inquiry or trial booking to the authoritative server API
 * and Firestore, without cancelling in-flight email delivery at 2.5s
 * or firing duplicate FormSubmit blasts that cause IP rate-limit blocks.
 */
export async function submitInquiryOrTrial(
  params: SubmitTrialParams
): Promise<{
  success: boolean;
  emailDelivered: boolean;
  bookingId: string;
  booking: InquiryRecord;
  notification?: {
    sent?: boolean;
    provider?: string;
    status?: string;
    error?: string | null;
  };
}> {
  const cleanName = (params.name || '').trim();
  const cleanPhone = (params.phone || '').trim();

  if (!cleanName || !cleanPhone) {
    throw new Error('Please provide both the student name and WhatsApp/Phone number.');
  }

  const bookingId = 'TAB-' + Math.floor(100000 + Math.random() * 900000);
  const now = new Date().toISOString();

  const record: InquiryRecord = {
    id: bookingId,
    name: cleanName,
    parent_name: (params.parent_name || '').trim(),
    phone: cleanPhone,
    email: (params.email || '').trim(),
    course: (params.course || 'Quran Reading / Nazra').trim(),
    preferred_date: (params.preferred_date || '').trim(),
    preferred_time: (params.preferred_time || '').trim(),
    timezone: (params.timezone || '').trim(),
    country: (params.country || '').trim(),
    message: (params.message || '').trim(),
    status: 'New',
    source: params.formMode === 'general' ? 'Contact Page - Academic Inquiry' : 'Contact Page - Free Trial Booking',
    notes: '',
    created_at: now,
    updated_at: now
  };

  // 1. Immediately guarantee localStorage persistence
  saveLocalInquiry(record);

  const syncTimeout = <T>(promise: Promise<T>, ms: number): Promise<T | null> =>
    Promise.race([
      promise,
      new Promise<null>((resolve) => setTimeout(() => resolve(null), ms))
    ]).catch(() => null);

  // 2. Immediately write to Firestore (non-blocking up to 6s)
  const firestoreSync = async () => {
    try {
      const ref = doc(db, 'inquiries', record.id);
      await setDoc(ref, record, { merge: true });
    } catch (fsErr) {
      console.info('Firestore inquiry write skipped/cached:', fsErr);
    }
  };

  // 3. Authoritative backend API dispatch (15s allowance so Resend / fallback finishes cleanly)
  let serverResult: any = null;
  let serverReachable = false;

  const serverApiSync = async () => {
    try {
      const endpoint = params.formMode === 'general' ? '/api/inquiries' : '/api/trial-bookings';
      const result = await safePostJson(endpoint, {
        ...record,
        source: record.source
      });

      if (result && typeof result === 'object' && ('success' in result || 'bookingId' in result || 'inquiryId' in result)) {
        serverReachable = true;
        serverResult = result;
        const resolvedId = result.bookingId || result.inquiryId || result.booking?.id;
        if (resolvedId) {
          record.id = resolvedId;
        }
        if (result.notification) {
          record.email_sent = Boolean(result.notification.sent);
          record.email_provider = result.notification.provider || result.notification.status || 'server';
          if (result.notification.error) {
            record.email_error = String(result.notification.error);
          }
        }
        saveLocalInquiry(record);
      }
    } catch (apiErr) {
      console.info('Server API dispatch unreachable:', apiErr);
    }
  };

  await Promise.allSettled([
    syncTimeout(firestoreSync(), 6000),
    syncTimeout(serverApiSync(), 15000)
  ]);

  // Update Firestore with authoritative server email delivery telemetry if available
  if (serverReachable && serverResult?.notification) {
    try {
      const ref = doc(db, 'inquiries', record.id);
      setDoc(
        ref,
        {
          id: record.id,
          email_sent: Boolean(serverResult.notification.sent),
          email_provider: serverResult.notification.provider || serverResult.notification.status || 'unknown',
          email_error: serverResult.notification.error || ''
        },
        { merge: true }
      ).catch(() => {});
    } catch {}
  }

  // 4. Only if the backend API is completely unreachable (offline/static fallback), attempt bounded client FormSubmit
  if (!serverReachable) {
    try {
      const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
      const timer = controller ? setTimeout(() => controller.abort(), 7500) : null;
      const fsRes = await fetch('https://formsubmit.co/ajax/aneesattari67@gmail.com', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Referer': 'https://tuhfatalilm.online',
          'Origin': 'https://tuhfatalilm.online'
        },
        body: JSON.stringify({
          _subject: `New Free Trial Class Booking: ${record.name} (${record.course})`,
          _template: 'table',
          _captcha: 'false',
          'Booking Reference ID': record.id,
          'Student Name': record.name,
          'Parent / Guardian': record.parent_name || 'N/A',
          'Phone / WhatsApp': record.phone,
          'Email Address': record.email || 'Not provided',
          'Selected Course': record.course,
          'Preferred Date': record.preferred_date || 'Flexible',
          'Preferred Time': record.preferred_time || 'Flexible',
          'Timezone': record.timezone || 'Not specified',
          'Country': record.country || 'Not specified',
          'Message / Notes': record.message || 'None',
          'Submission Timestamp': record.created_at
        }),
        signal: controller?.signal
      }).catch(() => null);
      if (timer) clearTimeout(timer);

      const fsJson: any = fsRes ? await fsRes.json().catch(() => null) : null;
      const fsOk = Boolean(fsRes?.ok && (fsJson?.success === 'true' || fsJson?.success === true));
      record.email_sent = fsOk;
      record.email_provider = 'formsubmit-client';
      if (!fsOk && fsJson?.message) {
        record.email_error = fsJson.message;
      }
      saveLocalInquiry(record);
    } catch {}
  }

  const emailDelivered = Boolean(serverResult?.notification?.sent || record.email_sent);

  return {
    success: emailDelivered,
    emailDelivered,
    bookingId: record.id,
    booking: record,
    notification: serverResult?.notification || {
      sent: emailDelivered,
      provider: record.email_provider || 'none',
      status: emailDelivered ? 'sent' : 'failed',
      error: record.email_error || 'Email notification service is currently unavailable.'
    }
  };
}
