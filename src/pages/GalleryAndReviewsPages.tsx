import React, { useMemo, useState } from 'react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { useApp } from '../lib/store';
import { db, handleFirestoreError, isQuotaExceededError, OperationType } from '../lib/firebase';
import { extractYouTubeEmbedUrl, formatTimestamp, makeDocId } from '../lib/utils';
import { SafeImage, SectionHeading, StarRatingDisplay } from '../components/Common';
import { FIELD_LIMITS, GALLERY_CATEGORIES, type GalleryItem } from '../types';

export function GalleryPage() {
  const { gallery } = useApp();
  const [category, setCategory] = useState<string>('All');
  const [activeItem, setActiveItem] = useState<GalleryItem | null>(null);

  const cats = useMemo(() => {
    const present = new Set(gallery.map((g) => g.category));
    return ['All', ...GALLERY_CATEGORIES.filter((c) => present.has(c))];
  }, [gallery]);

  const items = useMemo(
    () => (category === 'All' ? gallery : gallery.filter((g) => g.category === category)),
    [gallery, category]
  );

  return (
    <div className="py-14 sm:py-20 bg-[#0B0A08] min-h-[70vh] animate-fade-in">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          kicker="Visual Showcase"
          title="Gallery & Craftsmanship"
          description="Explore close-up photography and showcase videos of our gold ornaments and artistry."
        />

        <div className="mt-8 flex items-center gap-2 overflow-x-auto no-scrollbar">
          {cats.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c)}
              className={`px-4 py-1.5 text-xs border whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                category === c
                  ? 'bg-[#C9A44C] text-[#0B0A08] border-[#C9A44C] font-semibold'
                  : 'bg-[#151310] text-[#B4A994] border-[#2A251C] hover:border-[#C9A44C]/50 hover:text-[#F5EFE2]'
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        {items.length === 0 ? (
          <div className="mt-10 bg-[#151310] border border-[#2A251C] p-14 text-center">
            <p className="text-3xl mb-3" aria-hidden="true">🖼️</p>
            <p className="text-sm text-[#B4A994]">Gallery items will appear here as they are added.</p>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {items.map((item) => {
              const yt = item.mediaType === 'video' ? extractYouTubeEmbedUrl(item.mediaUrl) : null;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveItem(item)}
                  className="group bg-[#151310] border border-[#2A251C] hover:border-[#C9A44C]/60 transition-colors text-left overflow-hidden cursor-pointer"
                >
                  <div className="relative aspect-[4/3] bg-[#0E0C0A] overflow-hidden">
                    {item.mediaType === 'video' ? (
                      yt ? (
                        <div className="w-full h-full flex flex-col items-center justify-center bg-[#18140F] text-[#DFC378]">
                          <span className="text-4xl mb-2" aria-hidden="true">▶️</span>
                          <span className="text-xs tracking-wider uppercase">Watch Video</span>
                        </div>
                      ) : (
                        <video
                          src={item.mediaUrl}
                          className="w-full h-full object-cover"
                          muted
                          playsInline
                        />
                      )
                    ) : (
                      <SafeImage
                        src={item.mediaUrl}
                        alt={item.title}
                        fallbackLabel={item.title}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    )}
                  </div>
                  <div className="p-4">
                    <p className="text-xs text-[#C9A44C] tracking-[0.14em] uppercase mb-1">
                      {item.category}
                    </p>
                    <h3 className="font-display text-base text-[#F5EFE2] mb-1 line-clamp-1">
                      {item.title}
                    </h3>
                    {item.caption && (
                      <p className="text-xs text-[#B4A994] line-clamp-2">{item.caption}</p>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* Lightbox */}
        {activeItem && (
          <div
            className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            onClick={() => setActiveItem(null)}
          >
            <div
              className="max-w-4xl w-full bg-[#151310] border border-[#2A251C] overflow-hidden animate-fade-in"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between px-5 py-3 border-b border-[#2A251C]">
                <div>
                  <p className="font-display text-lg text-[#F5EFE2]">{activeItem.title}</p>
                  <p className="text-xs text-[#C9A44C]">{activeItem.category}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveItem(null)}
                  className="text-sm text-[#B4A994] hover:text-[#F5EFE2] cursor-pointer px-2 py-1"
                  aria-label="Close lightbox"
                >
                  ✖️
                </button>
              </div>
              <div className="bg-black aspect-[16/10] flex items-center justify-center">
                {activeItem.mediaType === 'video' ? (
                  extractYouTubeEmbedUrl(activeItem.mediaUrl) ? (
                    <iframe
                      title={activeItem.title}
                      src={extractYouTubeEmbedUrl(activeItem.mediaUrl)!}
                      className="w-full h-full"
                      allowFullScreen
                    />
                  ) : (
                    <video src={activeItem.mediaUrl} controls className="max-h-full max-w-full" />
                  )
                ) : (
                  <SafeImage
                    src={activeItem.mediaUrl}
                    alt={activeItem.title}
                    className="w-full h-full object-contain"
                  />
                )}
              </div>
              {activeItem.caption && (
                <p className="px-5 py-3 text-sm text-[#B4A994]">{activeItem.caption}</p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function ReviewsPage() {
  const { approvedReviews, pushToast } = useApp();
  const [customerName, setCustomerName] = useState('');
  const [ornamentType, setOrnamentType] = useState('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = customerName.trim();
    const cleanComment = comment.trim();
    if (cleanName.length < 2) {
      pushToast('error', 'Please enter your name (at least 2 characters).');
      return;
    }
    if (cleanComment.length < 10) {
      pushToast('error', 'Please write a short review (at least 10 characters).');
      return;
    }

    setSubmitting(true);
    try {
      const id = makeDocId('rev');
      await setDoc(doc(db, 'reviews', id), {
        customerName: cleanName.slice(0, FIELD_LIMITS.customerName),
        ornamentType: ornamentType.trim().slice(0, FIELD_LIMITS.ornamentType),
        rating: Math.max(1, Math.min(5, rating)),
        comment: cleanComment.slice(0, FIELD_LIMITS.reviewComment),
        status: 'pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setSubmitted(true);
      setCustomerName('');
      setOrnamentType('');
      setRating(5);
      setComment('');
      pushToast('success', 'Thank you! Your review has been submitted for approval.');
    } catch (error) {
      if (isQuotaExceededError(error)) {
        pushToast('error', 'Daily submission quota reached. Please try again tomorrow.');
      } else {
        pushToast('error', 'Could not submit your review right now. Please try again.');
        try {
          handleFirestoreError(error, OperationType.CREATE, 'reviews');
        } catch {
          // logged
        }
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="py-14 sm:py-20 bg-[#0B0A08] min-h-[70vh] animate-fade-in">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          kicker="Customer Reviews"
          title="Honest Words from Our Patrons"
          description="We publish only genuine customer feedback submitted directly to ELVORA JEWELS and reviewed by our team."
        />

        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Published Reviews */}
          <div className="lg:col-span-7 space-y-5">
            {approvedReviews.length === 0 ? (
              <div className="bg-[#151310] border border-[#2A251C] p-12 text-center">
                <p className="text-3xl mb-3" aria-hidden="true">⭐</p>
                <h3 className="font-display text-2xl text-[#F5EFE2] mb-2">
                  No published reviews yet
                </h3>
                <p className="text-sm text-[#B4A994] max-w-md mx-auto leading-relaxed">
                  ELVORA JEWELS was established in 2026 and never displays fabricated testimonials. If you have visited us or commissioned a design, be the first to share your honest experience.
                </p>
              </div>
            ) : (
              approvedReviews.map((rev) => (
                <article
                  key={rev.id}
                  className="bg-[#151310] border border-[#2A251C] p-6 space-y-3"
                >
                  <div className="flex items-center justify-between gap-4">
                    <StarRatingDisplay rating={rev.rating} />
                    <span className="text-xs text-[#9E9585] tabular-nums">
                      {formatTimestamp(rev.createdAt)}
                    </span>
                  </div>
                  <p className="text-sm sm:text-base text-[#F5EFE2] leading-relaxed">
                    “{rev.comment}”
                  </p>
                  <p className="text-xs text-[#B4A994]">
                    <span className="text-[#DFC378] font-medium">{rev.customerName}</span>
                    {rev.ornamentType && (
                      <>
                        {' '}
                        <span aria-hidden="true">·</span> {rev.ornamentType}
                      </>
                    )}
                  </p>
                </article>
              ))
            )}
          </div>

          {/* Submit Review Form */}
          <div className="lg:col-span-5 bg-[#151310] border border-[#2A251C] p-6 sm:p-7">
            <h2 className="font-display text-2xl text-[#F5EFE2] mb-1">Share Your Experience</h2>
            <p className="text-xs text-[#B4A994] mb-6">
              Submitted reviews appear publicly after quick owner verification.
            </p>

            {submitted ? (
              <div className="bg-[#171A13] border border-[#6F8F54] p-5 text-sm text-[#F5EFE2] space-y-3">
                <p>✅ Thank you for your feedback! It is pending review before appearing publicly.</p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="text-xs text-[#DFC378] underline cursor-pointer"
                >
                  Submit another review
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs text-[#B4A994] mb-1.5" htmlFor="rev-name">
                    Your Name *
                  </label>
                  <input
                    id="rev-name"
                    type="text"
                    required
                    maxLength={FIELD_LIMITS.customerName}
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full bg-[#0B0A08] border border-[#2A251C] px-3 py-2.5 text-sm text-[#F5EFE2] focus:border-[#C9A44C] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs text-[#B4A994] mb-1.5" htmlFor="rev-ornament">
                    Ornament / Service (optional)
                  </label>
                  <input
                    id="rev-ornament"
                    type="text"
                    maxLength={FIELD_LIMITS.ornamentType}
                    value={ornamentType}
                    onChange={(e) => setOrnamentType(e.target.value)}
                    placeholder="e.g., Bridal Choker, Custom Ring"
                    className="w-full bg-[#0B0A08] border border-[#2A251C] px-3 py-2.5 text-sm text-[#F5EFE2] placeholder-[#7B7364] focus:border-[#C9A44C] outline-none"
                  />
                </div>

                <div>
                  <p className="text-xs text-[#B4A994] mb-2">Rating</p>
                  <div className="flex items-center gap-2">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => setRating(n)}
                        className={`h-10 w-10 border text-lg transition-colors cursor-pointer ${
                          n <= rating
                            ? 'bg-[#1F1A11] border-[#C9A44C] opacity-100'
                            : 'bg-[#0B0A08] border-[#2A251C] opacity-40 hover:opacity-75'
                        }`}
                        aria-label={`Rate ${n} stars`}
                      >
                        ⭐
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-[#B4A994] mb-1.5" htmlFor="rev-comment">
                    Your Feedback *
                  </label>
                  <textarea
                    id="rev-comment"
                    rows={4}
                    required
                    minLength={10}
                    maxLength={FIELD_LIMITS.reviewComment}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Share your thoughts on our craftsmanship and service..."
                    className="w-full bg-[#0B0A08] border border-[#2A251C] px-3 py-2.5 text-sm text-[#F5EFE2] placeholder-[#7B7364] focus:border-[#C9A44C] outline-none resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 bg-[#C9A44C] text-[#0B0A08] text-xs font-semibold tracking-[0.16em] uppercase hover:bg-[#DFC378] transition-colors cursor-pointer disabled:opacity-50"
                >
                  {submitting ? 'Submitting...' : 'Submit Review'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
