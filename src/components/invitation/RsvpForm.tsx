'use client';

import React, { useState } from 'react';
import { CheckCircle2, Send, UserCheck, AlertCircle } from 'lucide-react';
import confetti from 'canvas-confetti';

interface RsvpRecord {
  id?: string;
  attendanceStatus: string;
  attendeeCount: number;
  mealPreference?: string | null;
  message?: string | null;
}

interface RsvpFormProps {
  token: string;
  weddingSlug?: string;
  guestName?: string;
  maxAttendees?: number;
  existingRsvp?: RsvpRecord | null;
  locale?: string;
  onRsvpSuccess?: (updatedRsvp: RsvpRecord) => void;
}

export default function RsvpForm({
  token,
  weddingSlug,
  guestName = '',
  maxAttendees = 2,
  existingRsvp = null,
  locale = 'km',
  onRsvpSuccess,
}: RsvpFormProps) {
  const initialStatus =
    existingRsvp?.attendanceStatus === 'ATTENDING' ||
    existingRsvp?.attendanceStatus === 'DECLINED'
      ? existingRsvp.attendanceStatus
      : '';

  const [name, setName] = useState(guestName);
  const [status, setStatus] = useState<string>(initialStatus);
  const [attendeeCount, setAttendeeCount] = useState<number>(
    existingRsvp?.attendeeCount && existingRsvp.attendeeCount > 0 ? existingRsvp.attendeeCount : 1
  );
  const [message, setMessage] = useState(existingRsvp?.message || '');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(!!existingRsvp);
  const [errorMsg, setErrorMsg] = useState('');

  const isKm = locale === 'km';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!status) {
      setErrorMsg(isKm ? 'សូមជ្រើសរើសវត្តមានរបស់អ្នក' : 'Please select your attendance');
      return;
    }
    setLoading(true);
    setErrorMsg('');

    try {
      const res = await fetch(`/api/public/invitations/${token}/rsvp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          weddingSlug,
          guestName: name,
          attendanceStatus: status,
          attendeeCount: status === 'DECLINED' ? 0 : attendeeCount,
          message,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to submit RSVP');
      }

      setSubmitted(true);
      if (status === 'ATTENDING') {
        confetti({
          particleCount: 50,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#D4AF37', '#10B981', '#F59E0B'],
        });
      }

      if (onRsvpSuccess) {
        onRsvpSuccess(data.rsvp);
      }
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section id="rsvp-section" className="py-12 px-4 max-w-xl mx-auto">
      <div className="bg-white/95 rounded-3xl p-6 sm:p-8 gold-border shadow-xl relative overflow-hidden">
        {/* Ornate Gold Border Accent */}
        <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-[#b8860b] via-[#ffd700] to-[#b8860b]"></div>

        <div className="text-center mb-6">
          <span className="text-xs uppercase font-semibold tracking-widest text-[#b89726]">
            {isKm ? 'ការឆ្លើយតប' : 'RSVP'}
          </span>
          <h2 className={`text-2xl sm:text-3xl text-stone-800 mt-1 ${isKm ? 'font-khmer-moul' : 'font-serif-luxury font-bold'}`}>
            {isKm ? 'ការបញ្ជាក់ការចូលរួម' : 'Confirm Attendance'}
          </h2>
          <p className="text-xs sm:text-sm text-stone-500 font-khmer mt-2 max-w-md mx-auto">
            {isKm
              ? 'សូមជួយបញ្ជាក់វត្តមានរបស់លោកអ្នក ដើម្បីងាយស្រួលដល់ក្រុមគ្រួសារក្នុងការរៀបចំកន្លែងទទួលបដិសណ្ឋារកិច្ច'
              : 'Please kindly respond to help our family prepare and reserve seating for you.'}
          </p>
        </div>

        {submitted && (
          <div className="mb-6 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 flex items-start gap-3 animate-in fade-in">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <div className="text-xs sm:text-sm font-khmer">
              <p className="font-bold">
                {isKm ? 'បានកត់ត្រាការឆ្លើយតបរួចរាល់!' : 'RSVP Saved Successfully!'}
              </p>
              <p className="text-emerald-700 mt-0.5">
                {status === 'ATTENDING' && (isKm ? `ចូលរួមចំនួន ${attendeeCount} នាក់` : `Attending: ${attendeeCount} guests`)}
                {status === 'DECLINED' && (isKm ? 'មិនអាចចូលរួមបាន' : "Can't attend")}
                {' • '}{isKm ? 'លោកអ្នកអាចកែសម្រួលឡើងវិញបានគ្រប់ពេល' : 'You can update your response anytime below.'}
              </p>
            </div>
          </div>
        )}

        {errorMsg && (
          <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs sm:text-sm font-khmer flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Guest Name */}
          <div>
            <label className="block text-xs sm:text-sm font-medium font-khmer text-stone-700 mb-1.5">
              {isKm ? 'ឈ្មោះភ្ញៀវកិត្តិយស' : 'Honored Guest Name'} *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={isKm ? 'បញ្ចូលឈ្មោះរបស់អ្នក...' : 'Your name...'}
              className="w-full px-4 py-2.5 rounded-xl border border-stone-300 focus:border-[#d4af37] focus:ring-2 focus:ring-[#d4af37]/20 outline-none text-sm font-khmer bg-stone-50/50"
            />
          </div>

          {/* Attendance Status Buttons */}
          <div>
            <label className="block text-xs sm:text-sm font-medium font-khmer text-stone-700 mb-2">
              {isKm ? 'វត្តមានរបស់អ្នក' : 'Your Attendance'} *
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  setStatus('ATTENDING');
                  setErrorMsg('');
                }}
                aria-pressed={status === 'ATTENDING'}
                className={`py-3 px-3 rounded-xl text-xs sm:text-sm font-khmer font-semibold border flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  status === 'ATTENDING'
                    ? 'bg-emerald-600 text-white border-emerald-600 shadow-md'
                    : 'bg-stone-50 text-stone-700 border-stone-200 hover:border-emerald-300'
                }`}
              >
                <UserCheck className="w-4 h-4 shrink-0" />
                <span>{isKm ? 'ចូលរួម' : 'Attend'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setStatus('DECLINED');
                  setErrorMsg('');
                }}
                aria-pressed={status === 'DECLINED'}
                className={`py-3 px-3 rounded-xl text-xs sm:text-sm font-khmer font-semibold border flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  status === 'DECLINED'
                    ? 'bg-rose-600 text-white border-rose-600 shadow-md'
                    : 'bg-stone-50 text-stone-700 border-stone-200 hover:border-rose-300'
                }`}
              >
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{isKm ? 'មិនអាចចូលរួម' : "Can't Attend"}</span>
              </button>
            </div>
          </div>

          {/* Guest Count (shown only after choosing Attend) */}
          {status === 'ATTENDING' && (
            <div className="animate-in fade-in">
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-xs sm:text-sm font-medium font-khmer text-stone-700">
                  {isKm ? 'ចំនួនអ្នកចូលរួម' : 'Number of Guests'}
                </label>
                <span className="text-[11px] text-stone-400 font-khmer">
                  {isKm ? `អតិបរមា: ${maxAttendees} នាក់` : `Max allowed: ${maxAttendees}`}
                </span>
              </div>
              <select
                value={attendeeCount}
                onChange={(e) => setAttendeeCount(parseInt(e.target.value, 10))}
                className="w-full px-4 py-2.5 rounded-xl border border-stone-300 focus:border-[#d4af37] focus:ring-2 focus:ring-[#d4af37]/20 outline-none text-sm font-khmer bg-stone-50/50"
              >
                {Array.from({ length: maxAttendees }, (_, i) => i + 1).map((n) => (
                  <option key={n} value={n}>
                    {n} {isKm ? 'នាក់' : (n === 1 ? 'Guest' : 'Guests')}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Message Field & Submit (shown after choosing Attend or Can't Attend) */}
          {status !== '' && (
            <div className="space-y-5 animate-in fade-in">
              <div>
                <label className="block text-xs sm:text-sm font-medium font-khmer text-stone-700 mb-1.5">
                  {isKm ? 'សារប្រសិទ្ធពរជ័យជូនគូស្វាមីភរិយាថ្មី' : 'Message / Wishes for the Couple'}
                </label>
                <textarea
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={isKm ? 'សូមជូនពរឱ្យគូស្វាមីភរិយាថ្មីស្រឡាញ់គ្នារហូតដល់ចាស់កោងខ្នង...' : 'Write your heartfelt congratulations and wishes...'}
                  className="w-full px-4 py-2.5 rounded-xl border border-stone-300 focus:border-[#d4af37] focus:ring-2 focus:ring-[#d4af37]/20 outline-none text-sm font-khmer bg-stone-50/50 resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 px-6 rounded-xl font-khmer font-bold text-stone-900 bg-gradient-to-r from-[#ffd700] via-[#d4af37] to-[#e6ca65] hover:from-[#ffe043] hover:to-[#ffd700] transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
                <span>
                  {loading
                    ? (isKm ? 'កំពុងរក្សាទុក...' : 'Saving...')
                    : submitted
                    ? (isKm ? 'ធ្វើបច្ចុប្បន្នភាពការឆ្លើយតប' : 'Update My RSVP')
                    : (isKm ? 'ផ្ញើការបញ្ជាក់ (Confirm RSVP)' : 'Submit RSVP')}
                </span>
              </button>
            </div>
          )}
        </form>
      </div>
    </section>
  );
}
