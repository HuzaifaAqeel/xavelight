import { Link } from '@tanstack/react-router';

// Header "Book a Call" button: dotted-arrow pill (from Huzaifa's Framer
// reference, dotted-arrow-button.framer.website). White pill, black circle
// with a white dotted arrow on the left; on hover the label rolls letter by
// letter, the black circle shrinks away and a lime circle with a black
// dotted up-right arrow scales in on the right while the padding flips.
const LABEL = 'Book a Call';
const LETTERS = LABEL.split('');
const LETTER_COUNT = LETTERS.filter((c) => c !== ' ').length;

// Dot positions inside the 36px circle (3px dots), arrow pointing right.
const DOTS: Array<[number, number]> = [
  [17, 9], [17, 13], [17, 17], [17, 21], [17, 25],
  [13, 21], [9, 17], [21, 21], [25, 17],
];
const DOT_DELAYS = [0, 140, 280, 420, 560, 420, 280, 420, 280];

function DottedArrow({ className }: { className: string }) {
  return (
    <span className={className} aria-hidden="true">
      {DOTS.map(([top, left], i) => (
        <i
          key={i}
          style={{ top, left, animationDelay: `${DOT_DELAYS[i]}ms` }}
        />
      ))}
    </span>
  );
}

function LetterLayer({ mode }: { mode: 'initial' | 'hover' }) {
  let letterIndex = -1;
  return (
    <span className={`hx-dotted-letters hx-dotted-letters--${mode}`} aria-hidden="true">
      {LETTERS.map((char, i) => {
        if (char === ' ') {
          return <span key={i} className="hx-dotted-space" />;
        }
        letterIndex += 1;
        const delay =
          LETTER_COUNT > 1
            ? ((LETTER_COUNT - 1 - letterIndex) / (LETTER_COUNT - 1)) * 0.22
            : 0;
        const total = mode === 'hover' ? delay + 0.06 : delay;
        return (
          <span
            key={i}
            className="hx-dotted-letter"
            style={{ transitionDelay: `${total}s` }}
          >
            {char}
          </span>
        );
      })}
    </span>
  );
}

export function BookCallButton() {
  return (
    <Link to="/book-call" className="hx-dotted-btn" aria-label="Book a Call">
      <span className="hx-dotted-surface">
        <span className="hx-dotted-label">
          <span className="hx-dotted-label-sizer" aria-hidden="true">
            {LETTERS.map((char, i) =>
              char === ' ' ? (
                <span key={i} className="hx-dotted-space" />
              ) : (
                <span key={i} className="hx-dotted-letter">{char}</span>
              ),
            )}
          </span>
          <LetterLayer mode="initial" />
          <LetterLayer mode="hover" />
        </span>
        <span className="hx-dotted-icon hx-dotted-icon--start" aria-hidden="true">
          <DottedArrow className="hx-dotted-arrow" />
        </span>
        <span className="hx-dotted-icon hx-dotted-icon--hover" aria-hidden="true">
          <DottedArrow className="hx-dotted-arrow hx-dotted-arrow--upright" />
        </span>
      </span>
    </Link>
  );
}
