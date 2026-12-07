import React, { useRef, useState } from 'react';
import { motion } from 'motion/react';
import { BookingRecord } from '../../types/sathi';
import { triggerHaptic } from '../../motion/haptics';
import { MOTION_SPRING } from '../../motion/motionTokens';
import { useMotionCapabilities } from '../../motion/MotionProvider';
import { Icon } from '../common/Icon';
import { SafeImage } from '../common/SafeImage';

interface PostMeetupReviewProps {
  booking: BookingRecord;
  onCancel: () => void;
  onSubmitReview: (
    bookingId: string,
    rating: number,
    comment: string,
    tags: string[],
    boundaryFlagged: boolean
  ) => Promise<void> | void;
}

const REVIEW_TAGS = [
  'Strictly Platonic',
  'Great Conversationalist',
  'Punctual & Courteous',
  'Public Venue Expert',
  'Respectful Boundaries',
  'Intellectual Depth',
];

const STAR_CAPTIONS: Record<number, string> = {
  1: 'Needs Immediate Safety Review',
  2: 'Below Expectations',
  3: 'Pleasant & Polite',
  4: 'Thoughtful & Engaging',
  5: 'Exceptional Platonic Host',
};

export const PostMeetupReview: React.FC<PostMeetupReviewProps> = ({
  booking,
  onCancel,
  onSubmitReview,
}) => {
  const { prefersReducedMotion } = useMotionCapabilities();
  const [rating, setRating] = useState(5);
  const [submitting, setSubmitting] = useState(false);
  const submitLockRef = useRef(false);
  const [selectedTags, setSelectedTags] = useState<string[]>([
    'Strictly Platonic',
    'Public Venue Expert',
  ]);
  const [comment, setComment] = useState(
    'Thoughtful architecture anecdotes and completely respectful public meetup protocol.'
  );
  const [privateBoundaryReport, setPrivateBoundaryReport] = useState(false);

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  return (
    <div className="max-w-2xl mx-auto px-4 pt-6 pb-24 md:pb-14 space-y-5">
      <button
        type="button"
        onClick={onCancel}
        className="inline-flex items-center gap-1.5 text-xs font-bold text-on-surface hover:text-primary-ink"
      >
        <Icon name="arrow_back" className="text-[16px]" />
        Back to Meetup Hub
      </button>

      <div className="bg-surface-container-lowest rounded-3xl border border-outline-variant/40 p-6 md:p-8 shadow-md space-y-6">
        <div className="flex items-center gap-4 border-b border-outline-variant/30 pb-5">
          <SafeImage
            src={booking.companionAvatar}
            alt={booking.companionName}
            fallbackText={booking.companionName}
            className="w-16 h-16 rounded-2xl object-cover object-[50%_38%] border border-outline-variant/40"
          />
          <div>
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-tertiary-ink">
              Post-Meetup Review & Escrow Release
            </span>
            <h1 className="text-xl font-extrabold text-on-surface">
              How was your session with {booking.companionName}?
            </h1>
            <p className="text-xs text-on-surface-variant">
              {booking.activityTitle} • {booking.venueName}
            </p>
          </div>
        </div>

        {/* 5-Star Selector */}
        <div className="text-center space-y-2 bg-surface-container-low rounded-2xl p-5">
          <div className="flex items-center justify-center gap-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <motion.button
                key={star}
                type="button"
                aria-label={`Rate ${star} stars`}
                whileTap={!prefersReducedMotion ? { scale: 0.88 } : undefined}
                transition={MOTION_SPRING.tactile}
                onClick={() => {
                  triggerHaptic('selection');
                  setRating(star);
                }}
                className="p-1.5 rounded-xl transition-transform hover:scale-110"
              >
                <Icon
                  name="star"
                  filled={star <= rating}
                  className={`text-[34px] ${
                    star <= rating ? 'text-amber-500 dark:text-amber-400' : 'text-outline/40'
                  }`}
                />
              </motion.button>
            ))}
          </div>
          <p className="text-sm font-extrabold text-primary-ink">{STAR_CAPTIONS[rating]}</p>
        </div>

        {/* Attribute Chips */}
        <div className="space-y-2">
          <label className="block text-xs font-extrabold text-on-surface">
            Highlight Positive Attributes
          </label>
          <div className="flex flex-wrap gap-2">
            {REVIEW_TAGS.map((tag) => {
              const active = selectedTags.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleTag(tag)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                    active
                      ? 'bg-tertiary text-white border-tertiary'
                      : 'bg-surface-container-low text-on-surface-variant border-outline-variant/40'
                  }`}
                >
                  {tag}
                </button>
              );
            })}
          </div>
        </div>

        {/* Textarea (300 char limit) */}
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs font-extrabold text-on-surface">
            <label htmlFor="review-comment">Public Verified Feedback</label>
            <span className="tabular-nums text-outline">{comment.length}/300</span>
          </div>
          <textarea
            id="review-comment"
            maxLength={300}
            rows={4}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Share how the walk or cafe dialogue went..."
            className="w-full rounded-2xl border border-outline-variant/50 bg-surface-container-low p-3.5 text-xs leading-relaxed text-on-surface"
          />
        </div>

        {/* Private Safety Escalation Toggle */}
        <div className="p-4 rounded-2xl bg-[#fff5f3] dark:bg-[#2a1715] border border-primary/25 dark:border-primary-ink/35 space-y-2">
          <label className="flex items-center justify-between cursor-pointer text-xs font-bold text-on-surface">
            <span className="flex items-center gap-2">
              <Icon name="gavel" className="text-primary-ink text-[17px]" />
              Report a private boundary or safety concern (confidential)
            </span>
            <input
              type="checkbox"
              checked={privateBoundaryReport}
              onChange={(e) => setPrivateBoundaryReport(e.target.checked)}
              className="rounded text-primary focus:ring-primary"
            />
          </label>
          {privateBoundaryReport && (
            <p className="text-[11px] text-primary-ink leading-relaxed">
              Your review will trigger a confidential Trust Desk investigation
              and place booking settlement on temporary hold pending Admin review.
            </p>
          )}
        </div>

        <button
          type="button"
          disabled={submitting}
          onClick={async () => {
            if (submitLockRef.current || submitting) return;
            submitLockRef.current = true;
            setSubmitting(true);
            try {
              await onSubmitReview(
                booking.id,
                rating,
                comment,
                selectedTags,
                privateBoundaryReport
              );
              triggerHaptic('success');
            } finally {
              submitLockRef.current = false;
              setSubmitting(false);
            }
          }}
          className="sathi-press w-full py-3.5 rounded-2xl bg-primary hover:bg-primary-container text-white text-sm font-extrabold shadow-md transition-colors min-h-[48px] disabled:opacity-65"
        >
          {submitting ? 'Submitting Review...' : 'Submit Verified Review & Finalize Ledger'}
        </button>
      </div>
    </div>
  );
};
