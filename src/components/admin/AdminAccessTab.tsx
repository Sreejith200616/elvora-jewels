import React, { useState } from 'react';
import {
  deleteDoc,
  doc,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../../lib/firebase';
import { generateOneTimeOtp, hashOtpCode, maskOtpCode } from '../../lib/otp';
import { FIELD_LIMITS, type AdminInvite, type AdminUser } from '../../types';

const EXPIRY_OPTIONS = [
  { label: '15 Minutes', minutes: 15 },
  { label: '1 Hour', minutes: 60 },
  { label: '24 Hours', minutes: 60 * 24 },
  { label: '7 Days', minutes: 60 * 24 * 7 },
];

export function AdminAccessTab({
  invites,
  admins,
  ownerEmail,
  onChanged,
  pushToast,
}: {
  invites: AdminInvite[];
  admins: AdminUser[];
  ownerEmail: string;
  onChanged: () => Promise<void>;
  pushToast: (tone: 'success' | 'error' | 'info', text: string) => void;
}) {
  const [label, setLabel] = useState('');
  const [targetEmail, setTargetEmail] = useState('');
  const [expiryMinutes, setExpiryMinutes] = useState(60);
  const [generating, setGenerating] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmRemoveUid, setConfirmRemoveUid] = useState<string | null>(null);

  const [freshOtp, setFreshOtp] = useState<{
    code: string;
    label: string;
    targetEmail: string;
    expiresLabel: string;
  } | null>(null);

  const handleGenerateOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = targetEmail.trim().toLowerCase().slice(0, FIELD_LIMITS.email);
    if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      pushToast('error', 'Please enter a valid email address or leave it blank for anyone.');
      return;
    }

    setGenerating(true);
    try {
      const code = generateOneTimeOtp();
      const hash = await hashOtpCode(code);
      const maskedCode = maskOtpCode(code);
      const expiresDate = new Date(Date.now() + expiryMinutes * 60 * 1000);

      await setDoc(doc(db, 'adminInvites', hash), {
        maskedCode,
        label: label.trim().slice(0, FIELD_LIMITS.adminLabel),
        targetEmail: cleanEmail,
        expiresAt: Timestamp.fromDate(expiresDate),
        used: false,
        revoked: false,
        usedByUid: '',
        usedByEmail: '',
        createdAt: serverTimestamp(),
      });

      setFreshOtp({
        code,
        label: label.trim() || 'Authorized Guest',
        targetEmail: cleanEmail,
        expiresLabel: expiresDate.toLocaleString('en-IN', {
          dateStyle: 'medium',
          timeStyle: 'short',
        }),
      });
      setLabel('');
      setTargetEmail('');
      pushToast('success', 'One-time OTP generated! Share it securely before closing this card.');
      await onChanged();
    } catch (error) {
      pushToast('error', 'Could not generate OTP. Please check your owner connection.');
      try {
        handleFirestoreError(error, OperationType.CREATE, 'adminInvites');
      } catch {
        // logged
      }
    } finally {
      setGenerating(false);
    }
  };

  const handleCopy = async (text: string, msg: string) => {
    try {
      await navigator.clipboard.writeText(text);
      pushToast('success', msg);
    } catch {
      pushToast('info', 'Copy manually from the box above.');
    }
  };

  const handleRevokeInvite = async (invite: AdminInvite) => {
    setBusyId(invite.id);
    try {
      await updateDoc(doc(db, 'adminInvites', invite.id), {
        revoked: true,
        label: invite.label || '',
      });
      pushToast('success', 'OTP invite revoked immediately.');
      await onChanged();
    } catch (error) {
      pushToast('error', 'Could not revoke OTP invite.');
      try {
        handleFirestoreError(error, OperationType.UPDATE, `adminInvites/${invite.id}`);
      } catch {
        // logged
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteInvite = async (inviteId: string) => {
    setBusyId(inviteId);
    try {
      await deleteDoc(doc(db, 'adminInvites', inviteId));
      setConfirmDeleteId(null);
      pushToast('success', 'Invite record deleted.');
      await onChanged();
    } catch (error) {
      pushToast('error', 'Could not delete invite record.');
      try {
        handleFirestoreError(error, OperationType.DELETE, `adminInvites/${inviteId}`);
      } catch {
        // logged
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleRemoveAdmin = async (admin: AdminUser) => {
    setBusyId(admin.id);
    try {
      await deleteDoc(doc(db, 'admins', admin.id));
      setConfirmRemoveUid(null);
      pushToast('success', `Removed admin access for ${admin.email}.`);
      await onChanged();
    } catch (error) {
      pushToast('error', 'Could not remove admin user.');
      try {
        handleFirestoreError(error, OperationType.DELETE, `admins/${admin.id}`);
      } catch {
        // logged
      }
    } finally {
      setBusyId(null);
    }
  };

  const adminUrl = `${window.location.origin}${window.location.pathname}#/admin`;
  const shareMessage = freshOtp
    ? `ELVORA JEWELS Admin Access\nLink: ${adminUrl}\nOne-Time OTP: ${freshOtp.code}\nExpires: ${freshOtp.expiresLabel}\nSign in with Google, then enter this single-use OTP to unlock access.`
    : '';
  const whatsappShareUrl = freshOtp
    ? `https://wa.me/?text=${encodeURIComponent(shareMessage)}`
    : '#';

  const nowMs = Date.now();

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-display text-2xl text-[#F5EFE2]">Team Access &amp; One-Time OTP Invites</h2>
        <p className="text-xs text-[#B4A994] mt-1 max-w-2xl leading-relaxed">
          Only you ({ownerEmail}) can generate one-time OTP codes or revoke access. Share an OTP with anyone you trust — once they sign in with Google and verify the OTP, it expires automatically and cannot be reused.
        </p>
      </div>

      {/* Generate OTP Form */}
      <form
        onSubmit={handleGenerateOtp}
        className="bg-[#151310] border border-[#2A251C] p-6 space-y-4"
      >
        <h3 className="font-display text-lg text-[#DFC378]">🔐 Create One-Time Access OTP</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs text-[#B4A994] mb-1">Person Name / Note (optional)</label>
            <input
              type="text"
              maxLength={FIELD_LIMITS.adminLabel}
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="e.g., Store Manager or Staff"
              className="w-full bg-[#0B0A08] border border-[#2A251C] px-3 py-2 text-sm text-[#F5EFE2]"
            />
          </div>
          <div>
            <label className="block text-xs text-[#B4A994] mb-1">
              Restrict to Email (leave blank for anyone)
            </label>
            <input
              type="email"
              maxLength={FIELD_LIMITS.email}
              value={targetEmail}
              onChange={(e) => setTargetEmail(e.target.value)}
              placeholder="Anyone with OTP can claim"
              className="w-full bg-[#0B0A08] border border-[#2A251C] px-3 py-2 text-sm text-[#F5EFE2]"
            />
          </div>
          <div>
            <label className="block text-xs text-[#B4A994] mb-1">OTP Expiry Time</label>
            <select
              value={expiryMinutes}
              onChange={(e) => setExpiryMinutes(Number(e.target.value))}
              className="w-full bg-[#0B0A08] border border-[#2A251C] px-3 py-2 text-sm text-[#F5EFE2]"
            >
              {EXPIRY_OPTIONS.map((opt) => (
                <option key={opt.minutes} value={opt.minutes}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>
        <button
          type="submit"
          disabled={generating}
          className="px-6 py-2.5 bg-[#C9A44C] text-[#0B0A08] text-xs font-semibold uppercase tracking-wider cursor-pointer disabled:opacity-50"
        >
          {generating ? 'Generating...' : '✨ Generate One-Time OTP'}
        </button>
      </form>

      {/* Newly Generated OTP Display (Shown Once) */}
      {freshOtp && (
        <div className="bg-[#1A1610] border border-[#C9A44C] p-6 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-[#C9A44C]">
                Shown Once — Never Stored in Plaintext
              </p>
              <h3 className="font-display text-xl text-[#F5EFE2] mt-1">
                Ready for {freshOtp.label}
              </h3>
              <p className="text-xs text-[#B4A994] mt-1">
                {freshOtp.targetEmail
                  ? `Locked strictly to ${freshOtp.targetEmail}`
                  : 'Open to any verified Google account holding this OTP'}
                {' • '}Expires {freshOtp.expiresLabel}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setFreshOtp(null)}
              className="text-xs text-[#B4A994] hover:text-[#F5EFE2] cursor-pointer"
            >
              ✕ Dismiss
            </button>
          </div>

          <div className="bg-[#0B0A08] border border-[#2A251C] py-4 px-5 text-center">
            <p className="font-display text-3xl sm:text-4xl tracking-[0.22em] text-[#DFC378] select-all">
              {freshOtp.code}
            </p>
          </div>

          <div className="flex flex-wrap gap-3 text-xs">
            <button
              type="button"
              onClick={() => handleCopy(freshOtp.code, 'OTP code copied!')}
              className="px-4 py-2 bg-[#C9A44C] text-[#0B0A08] font-semibold uppercase tracking-wider cursor-pointer"
            >
              📋 Copy OTP
            </button>
            <button
              type="button"
              onClick={() => handleCopy(shareMessage, 'Admin link & OTP copied!')}
              className="px-4 py-2 border border-[#C9A44C] text-[#DFC378] cursor-pointer"
            >
              🔗 Copy Link + OTP
            </button>
            <a
              href={whatsappShareUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 border border-[#2A251C] text-[#F5EFE2] hover:border-[#C9A44C] inline-flex items-center"
            >
              💬 Share on WhatsApp
            </a>
          </div>
        </div>
      )}

      {/* Active Delegated Admins */}
      <div className="bg-[#151310] border border-[#2A251C] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-lg text-[#DFC378]">👥 Authorized Admin Accounts</h3>
          <span className="text-xs text-[#9E9585]">{admins.length + 1} total active</span>
        </div>

        <div className="divide-y divide-[#2A251C]">
          {/* Primary Owner row */}
          <div className="py-3 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm text-[#F5EFE2] font-medium">
                {ownerEmail} <span className="text-xs text-[#DFC378] ml-2">👑 Primary Owner</span>
              </p>
              <p className="text-xs text-[#9E9585]">Permanent owner access via verified Google Sign-In</p>
            </div>
          </div>

          {admins.length === 0 ? (
            <p className="py-4 text-xs text-[#9E9585]">
              No extra users have been granted access yet. Generate an OTP above whenever you want to invite someone.
            </p>
          ) : (
            admins.map((member) => {
              const matchingInvite = member.inviteHash
                ? invites.find((i) => i.id === member.inviteHash)
                : undefined;
              const displayLabel = member.label || matchingInvite?.label || 'OTP-Verified Member';
              return (
                <div key={member.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-sm text-[#F5EFE2] font-medium">
                      {member.email}{' '}
                      <span className="text-xs text-[#B4A994] ml-2">({displayLabel})</span>
                    </p>
                    <p className="text-xs text-[#9E9585]">
                      Added{' '}
                      {member.createdAt?.toDate?.().toLocaleString('en-IN', {
                        dateStyle: 'medium',
                        timeStyle: 'short',
                      }) || 'recently'}
                      {matchingInvite ? ` • via ${matchingInvite.maskedCode}` : ''}
                    </p>
                  </div>
                  {confirmRemoveUid === member.id ? (
                    <div className="flex items-center gap-2 text-xs">
                      <button
                        type="button"
                        disabled={busyId === member.id}
                        onClick={() => handleRemoveAdmin(member)}
                        className="px-3 py-1.5 bg-[#B24A4A] text-white cursor-pointer disabled:opacity-50"
                      >
                        {busyId === member.id ? 'Removing...' : 'Confirm Remove'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmRemoveUid(null)}
                        className="px-2 py-1.5 text-[#B4A994] hover:text-[#F5EFE2] cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmRemoveUid(member.id)}
                      className="px-3 py-1.5 border border-[#B24A4A]/60 text-xs text-[#E88D8D] hover:border-[#B24A4A] cursor-pointer"
                    >
                      🚫 Revoke Access
                    </button>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Invite History Table */}
      <div className="bg-[#151310] border border-[#2A251C] p-6 space-y-4">
        <h3 className="font-display text-lg text-[#DFC378]">🎟️ One-Time OTP Invites</h3>
        {invites.length === 0 ? (
          <p className="text-xs text-[#9E9585]">No OTP invites created yet.</p>
        ) : (
          <div className="divide-y divide-[#2A251C]">
            {invites.map((invite) => {
              const expiresMs = invite.expiresAt?.toMillis?.() ?? 0;
              const isExpired = expiresMs > 0 && expiresMs < nowMs;
              const statusLabel = invite.used
                ? '✅ Used'
                : invite.revoked
                  ? '⛔ Revoked'
                  : isExpired
                    ? '⏰ Expired'
                    : '🟢 Active';
              return (
                <div key={invite.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                  <div className="space-y-0.5">
                    <p className="text-sm text-[#F5EFE2]">
                      <span className="font-mono tracking-wider text-[#DFC378] mr-2">
                        {invite.maskedCode}
                      </span>
                      <span>{invite.label || 'Guest Invite'}</span>
                      <span className="ml-2 text-xs text-[#B4A994]">{statusLabel}</span>
                    </p>
                    <p className="text-xs text-[#9E9585]">
                      {invite.targetEmail ? `Locked to ${invite.targetEmail}` : 'Open to any verified Google account'}
                      {' • '}
                      Expires{' '}
                      {invite.expiresAt?.toDate?.().toLocaleString('en-IN', {
                        dateStyle: 'medium',
                        timeStyle: 'short',
                      }) || '—'}
                      {invite.used && invite.usedByEmail ? ` • Claimed by ${invite.usedByEmail}` : ''}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    {!invite.used && !invite.revoked && !isExpired && (
                      <button
                        type="button"
                        disabled={busyId === invite.id}
                        onClick={() => handleRevokeInvite(invite)}
                        className="px-3 py-1.5 border border-[#C9A44C]/60 text-[#DFC378] hover:border-[#C9A44C] cursor-pointer disabled:opacity-50"
                      >
                        Revoke
                      </button>
                    )}
                    {confirmDeleteId === invite.id ? (
                      <>
                        <button
                          type="button"
                          disabled={busyId === invite.id}
                          onClick={() => handleDeleteInvite(invite.id)}
                          className="px-3 py-1.5 bg-[#B24A4A] text-white cursor-pointer disabled:opacity-50"
                        >
                          Confirm
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2 py-1.5 text-[#B4A994] cursor-pointer"
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(invite.id)}
                        className="px-2.5 py-1.5 border border-[#2A251C] text-[#9E9585] hover:text-[#F5EFE2] cursor-pointer"
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Security & SMS Option Note */}
      <div className="bg-[#151310] border border-[#C9A44C]/30 p-5 text-xs text-[#D7CEBC] leading-relaxed space-y-1.5">
        <p className="text-[#DFC378] font-medium">🔒 How this OTP protection works</p>
        <p>
          Each OTP is single-use, cryptographically random, expires automatically, and is stored only as a SHA-256 hash so nobody can read active codes from the database. Delegated admins can manage store content and orders, but only you can issue OTPs or revoke access.
        </p>
        <p className="text-[#B4A994]">
          Want raw mobile SMS OTP sign-in (without Google accounts) in the future? Enable <strong>Phone Authentication</strong> inside the Firebase Console (requires Firebase Blaze billing for live SMS).
        </p>
      </div>
    </div>
  );
}
