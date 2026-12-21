import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { MessageSquareHeart, Send, Star } from 'lucide-react';

const FEEDBACK_EMAIL = 'ba4462286@gmail.com';
const FEEDBACK_SUBJECT = 'App Hub Feedback';
const STAR_VALUES = [1, 2, 3, 4, 5] as const;

export function FeedbackCard() {
  const [message, setMessage] = useState('');
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState<number | null>(null);
  const [popping, setPopping] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [isThrusting, setIsThrusting] = useState(false);
  const [rippleKey, setRippleKey] = useState(0);

  const popTimerRef = useRef<number | null>(null);
  const thrustTimerRef = useRef<number | null>(null);
  const statusTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (popTimerRef.current !== null) window.clearTimeout(popTimerRef.current);
      if (thrustTimerRef.current !== null) window.clearTimeout(thrustTimerRef.current);
      if (statusTimerRef.current !== null) window.clearTimeout(statusTimerRef.current);
    };
  }, []);

  const displayedRating = hoveredRating ?? rating;

  const handleSelectStar = (value: number) => {
    const nextRating = rating === value ? 0 : value;
    setHoveredRating(null);
    setRating((prev) => (prev === value ? 0 : value));

    if (nextRating > 0) {
      setPopping(false);
      window.requestAnimationFrame(() => setPopping(true));
      if (popTimerRef.current !== null) window.clearTimeout(popTimerRef.current);
      popTimerRef.current = window.setTimeout(() => setPopping(false), 280);
    } else {
      setPopping(false);
    }

    if (errorMsg) setErrorMsg('');
  };

  const handleStarPointerEnter = (
    event: PointerEvent<HTMLButtonElement>,
    value: number
  ) => {
    if (
      event.pointerType === 'mouse' &&
      typeof window !== 'undefined' &&
      window.matchMedia('(hover: hover)').matches
    ) {
      setHoveredRating(value);
    }
  };

  const handleSendFeedback = () => {
    const trimmedMessage = message.trim();

    if (rating === 0 && !trimmedMessage) {
      setStatusMsg('');
      setErrorMsg('Please select a star rating or write a quick note first.');
      return;
    }

    setErrorMsg('');

    // Trigger fluid ripple flash + playful paper-plane forward thrust
    setRippleKey((prev) => prev + 1);
    setIsThrusting(false);
    window.requestAnimationFrame(() => {
      setIsThrusting(true);
    });
    if (thrustTimerRef.current !== null) window.clearTimeout(thrustTimerRef.current);
    thrustTimerRef.current = window.setTimeout(() => {
      setIsThrusting(false);
    }, 540);

    // Build RFC-safe URL-encoded mailto: link
    const ratingLine =
      rating > 0 ? `Rating: ${rating}/5 ${rating === 1 ? 'Star' : 'Stars'}` : 'Rating: Not rated';
    const bodyText = trimmedMessage
      ? `${ratingLine}\r\n\r\nFeedback / Request:\r\n${trimmedMessage}`
      : `${ratingLine}\r\n\r\nFeedback / Request:\r\n(No message provided)`;

    const mailtoHref = `mailto:${FEEDBACK_EMAIL}?subject=${encodeURIComponent(
      FEEDBACK_SUBJECT
    )}&body=${encodeURIComponent(bodyText)}`;

    // Open visitor's email client safely across mobile browsers & iframes
    const anchor = document.createElement('a');
    anchor.href = mailtoHref;
    anchor.style.display = 'none';
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);

    setStatusMsg('Opening your email app with your feedback ready to send.');
    if (statusTimerRef.current !== null) window.clearTimeout(statusTimerRef.current);
    statusTimerRef.current = window.setTimeout(() => {
      setStatusMsg('');
    }, 4500);
  };

  const ratingLabel =
    rating === 0
      ? 'No rating selected'
      : `Rating: ${rating} / 5 ${rating === 1 ? 'Star' : 'Stars'}`;

  return (
    <section
      aria-labelledby="feedback-heading"
      className="relative overflow-hidden rounded-3xl border border-cyan-400/20 bg-white/[0.045] p-5 sm:p-6 backdrop-blur-xl shadow-[0_0_40px_-22px_rgba(6,182,212,0.5)]"
    >
      {/* Subtle cyan corner glow */}
      <div
        className="pointer-events-none absolute -right-14 -top-14 h-44 w-44 rounded-full bg-gradient-to-br from-cyan-500/15 via-sky-500/6 to-transparent blur-2xl"
        aria-hidden="true"
      />

      {/* Header */}
      <div className="relative z-10 flex items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-cyan-400/30 bg-cyan-500/15 text-cyan-300 shadow-[0_0_20px_-6px_rgba(6,182,212,0.65)]">
          <MessageSquareHeart className="h-5 w-5" strokeWidth={1.85} aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h2
            id="feedback-heading"
            className="font-display text-lg font-semibold tracking-tight text-white sm:text-xl"
          >
            Share Feedback / Request a Feature
          </h2>
          <p className="text-xs text-slate-400">
            Report a bug, rate your experience, or suggest the next app idea.
          </p>
        </div>
      </div>

      <div className="relative z-10 mt-5 space-y-3.5">
        {/* Box 1: Feedback / Request Input */}
        <div>
          <label htmlFor="hub-feedback-message" className="sr-only">
            Feedback or feature request
          </label>
          <textarea
            id="hub-feedback-message"
            rows={3}
            value={message}
            onChange={(e) => {
              setMessage(e.target.value);
              if (errorMsg) setErrorMsg('');
            }}
            placeholder="Tell us what you think or request a feature..."
            className="w-full resize-none rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm leading-relaxed text-white placeholder:text-slate-500 backdrop-blur-md transition-colors focus:border-cyan-400/45 focus:bg-black/35 focus:outline-none focus:ring-2 focus:ring-cyan-400/25"
          />
        </div>

        {/* Box 2: Interactive 5-Star Rating + Box 3: Option 1 Liquid Morphing Edge Wave Send Button */}
        <div className="flex flex-col gap-3.5 sm:flex-row sm:items-center sm:justify-between">
          {/* Separate dark glass 5-star rating box with label directly below */}
          <div
            className="relative z-10 flex flex-col items-center gap-1 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-2.5 sm:items-start"
            onPointerLeave={() => setHoveredRating(null)}
            onTouchEnd={() => setHoveredRating(null)}
            onTouchCancel={() => setHoveredRating(null)}
          >
            <div
              role="radiogroup"
              aria-label="Rate Bhaskar's App Hub"
              className="relative z-10 flex items-center gap-1"
            >
              {STAR_VALUES.map((value) => {
                const isFilled = value <= displayedRating;
                const isSelected = value === rating;
                const shouldPop = popping && isFilled && rating > 0;

                return (
                  <button
                    key={value}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    aria-label={`${value} ${value === 1 ? 'star' : 'stars'}`}
                    onPointerEnter={(e) => handleStarPointerEnter(e, value)}
                    onPointerLeave={() => setHoveredRating(null)}
                    onTouchEnd={() => setHoveredRating(null)}
                    onClick={() => handleSelectStar(value)}
                    className="group/star relative z-10 flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl transition-colors [@media(hover:hover)]:hover:bg-cyan-500/10 cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                  >
                    <Star
                      className={`pointer-events-none h-6 w-6 transition-all duration-150 ${
                        shouldPop ? 'animate-star-pop' : ''
                      } ${
                        isFilled
                          ? 'fill-cyan-400 text-cyan-200 drop-shadow-[0_0_10px_rgba(34,211,238,0.88)]'
                          : 'fill-transparent text-slate-500 [@media(hover:hover)]:group-hover/star:text-cyan-300/75'
                      }`}
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  </button>
                );
              })}
            </div>

            <span
              className={`font-mono text-xs tabular-nums ${
                rating > 0 ? 'font-medium text-cyan-200' : 'text-slate-400'
              }`}
              aria-live="polite"
            >
              {ratingLabel}
            </span>
          </div>

          {/* Box 3: Option 1 - Liquid Morphing Edge Wave Send Feedback Button */}
          <div className="relative flex w-full shrink-0 items-center justify-center sm:w-auto">
            {/* Soft outer morphing cyan plasma halo */}
            <span
              className="liquid-morph-halo pointer-events-none absolute -inset-[2px] bg-gradient-to-r from-cyan-500/35 via-sky-400/30 to-cyan-500/35 blur-[8px]"
              aria-hidden="true"
            />

            <button
              type="button"
              onClick={handleSendFeedback}
              className={`group/send liquid-morph-shell relative inline-flex min-h-[54px] w-full sm:w-auto sm:min-w-[214px] items-center justify-center overflow-hidden bg-cyan-400/20 p-[2px] cursor-pointer select-none transition-transform duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#070b14] ${
                isThrusting ? 'scale-[0.95]' : 'active:scale-[0.96]'
              }`}
            >
              {/* Flowing cyan plasma conic sweep driving the morphing border glow */}
              <span className="liquid-plasma-conic pointer-events-none" aria-hidden="true" />

              {/* Dark frosted-glass morphing capsule body */}
              <span className="liquid-morph-core relative z-10 inline-flex h-full min-h-[50px] w-full items-center justify-center gap-2.5 overflow-hidden bg-[#081529]/92 px-7 text-sm font-semibold text-white backdrop-blur-xl transition-colors duration-200 [@media(hover:hover)]:group-hover/send:bg-[#0a1c36]/90">
                {/* Specular glass rim highlight */}
                <span
                  className="pointer-events-none absolute inset-x-4 top-0 h-px bg-gradient-to-r from-transparent via-cyan-200/45 to-transparent"
                  aria-hidden="true"
                />

                {/* Quick fluid ripple flash on click/tap */}
                {rippleKey > 0 && (
                  <span
                    key={rippleKey}
                    className="send-fluid-ripple"
                    aria-hidden="true"
                  />
                )}

                <span className="relative z-10 tracking-wide">Send Feedback</span>

                {/* Paper plane icon in gentle natural flight inside the button */}
                <span className="relative z-10 inline-flex h-4.5 w-4.5 items-center justify-center">
                  <Send
                    className={`h-4 w-4 text-cyan-300 drop-shadow-[0_0_7px_rgba(56,189,248,0.85)] ${
                      isThrusting ? 'plane-flight-thrust' : 'plane-flight-idle'
                    }`}
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                </span>
              </span>
            </button>
          </div>
        </div>

        {/* Inline validation or launch status */}
        {errorMsg && (
          <p role="alert" className="text-xs text-amber-200/90">
            {errorMsg}
          </p>
        )}
        {!errorMsg && statusMsg && (
          <p role="status" className="text-xs text-cyan-200/90">
            {statusMsg}
          </p>
        )}
      </div>
    </section>
  );
}
