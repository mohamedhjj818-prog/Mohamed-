import React, { useEffect, useState } from 'react';

interface StrokeGuideProps {
  strokes: { d: string; start: [number, number] }[];
  color: string;
  size?: number;
  showNumbers?: boolean;
  dotted?: boolean;
  playing?: boolean;
  onPlayEnd?: () => void;
  className?: string;
}

/**
 * Renders numbered letter stroke-order diagrams for tracing worksheets
 * AND plays a step-by-step animated stroke demo on screen when `playing` is true.
 */
export const StrokeGuide: React.FC<StrokeGuideProps> = ({
  strokes,
  color,
  size = 156,
  showNumbers = true,
  dotted = false,
  playing = false,
  onPlayEnd,
  className = '',
}) => {
  const [activeIndex, setActiveIndex] = useState<number>(-1);

  useEffect(() => {
    if (!playing) {
      setActiveIndex(-1);
      return;
    }
    let idx = 0;
    setActiveIndex(0);
    const timer = window.setInterval(() => {
      idx += 1;
      if (idx >= strokes.length) {
        window.clearInterval(timer);
        window.setTimeout(() => {
          setActiveIndex(-1);
          onPlayEnd?.();
        }, 650);
      } else {
        setActiveIndex(idx);
      }
    }, 950);

    return () => window.clearInterval(timer);
  }, [playing, strokes.length, onPlayEnd]);

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      className={`select-none overflow-visible max-w-full h-auto ${className}`}
      aria-hidden="true"
    >
      {/* Subtle 3-line handwriting background guides */}
      <line x1="6" y1="14" x2="94" y2="14" stroke="#93C5FD" strokeWidth="1" strokeDasharray="3 3" />
      <line x1="6" y1="50" x2="94" y2="50" stroke="#FCA5A5" strokeWidth="1" strokeDasharray="3 3" />
      <line x1="6" y1="86" x2="94" y2="86" stroke="#86EFAC" strokeWidth="1.2" />

      {/* Outer hollow/dotted letter stroke track */}
      {strokes.map((s, i) => (
        <path
          key={`base-${i}`}
          d={s.d}
          fill="none"
          stroke={dotted ? '#94A3B8' : '#E2E8F0'}
          strokeWidth={dotted ? 7.5 : 11.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={dotted ? '2.5 8' : undefined}
        />
      ))}

      {/* Active colored stroke overlay during demo or static preview */}
      {!dotted &&
        strokes.map((s, i) => {
          const isAnimated = playing;
          const isCurrent = isAnimated && i === activeIndex;
          const isDone = isAnimated ? i < activeIndex : true;
          return (
            <path
              key={`fg-${i}-${isCurrent ? 'run' : 'idle'}`}
              d={s.d}
              fill="none"
              stroke={color}
              strokeWidth={isCurrent ? 10 : 8}
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity={isCurrent ? 1 : isDone ? 0.82 : 0.14}
              pathLength={100}
              className={isCurrent ? 'animate-draw-stroke' : undefined}
            />
          );
        })}

      {/* Numbered start dots for stroke direction guidance */}
      {showNumbers &&
        strokes.map((s, i) => (
          <g key={`num-${i}`} transform={`translate(${s.start[0]}, ${s.start[1]})`}>
            <circle r={dotted ? 7.5 : 8.5} fill={dotted ? color : '#0F172A'} opacity={dotted ? 0.94 : 0.9} />
            <text
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={dotted ? '8.2' : '9.2'}
              fontWeight="700"
              fill="#FFFFFF"
              className="font-en-kid"
            >
              {i + 1}
            </text>
          </g>
        ))}
    </svg>
  );
};
