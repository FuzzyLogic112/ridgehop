import React from 'react';
import logoSrc from '../../assets/logo.svg';
import {AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, FONT} from '../theme';
import type {Shot} from '../config';

const ease = Easing.bezier(0.22, 1, 0.36, 1);

/** 0→1 over `dur` frames starting at `start`, with an ease-out curve. */
export const useIn = (start: number, dur = 18) => {
  const f = useCurrentFrame();
  return interpolate(f, [start, start + dur], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
};

/** 1→0 over the last `dur` frames of the scene, for quick cuts. */
export const useOut = (dur = 7) => {
  const f = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  return interpolate(f, [durationInFrames - dur, durationInFrames], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.in(Easing.cubic),
  });
};

export const Background: React.FC<{children?: React.ReactNode}> = ({children}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(1200px 800px at ${70 + Math.sin(f / 60) * 4}% 20%, ${C.blue}55 0%, transparent 60%),
          radial-gradient(900px 700px at 10% 100%, ${C.navy2} 0%, transparent 70%),
          linear-gradient(160deg, ${C.navy2} 0%, ${C.navy} 65%)`,
        fontFamily: FONT,
        overflow: 'hidden',
      }}
    >
      <AbsoluteFill
        style={{
          backgroundImage:
            'linear-gradient(rgba(125,211,252,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(125,211,252,0.05) 1px, transparent 1px)',
          backgroundSize: '64px 64px',
          maskImage: 'radial-gradient(ellipse at 50% 40%, black 20%, transparent 75%)',
        }}
      />
      {children}
    </AbsoluteFill>
  );
};

/** Diagonal sky-blue bands sweeping across the frame. */
export const Stripes: React.FC<{start?: number; opacity?: number}> = ({start = 0, opacity = 1}) => {
  const f = useCurrentFrame();
  const bands = [
    {w: 140, x: -300, d: 0, a: 0.9},
    {w: 46, x: -40, d: 4, a: 0.55},
    {w: 260, x: 260, d: 8, a: 0.25},
    {w: 22, x: 640, d: 12, a: 0.7},
    {w: 90, x: 820, d: 16, a: 0.35},
  ];
  return (
    <AbsoluteFill style={{opacity, overflow: 'hidden'}}>
      {bands.map((b, i) => {
        const t = interpolate(f - start - b.d, [0, 26], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: ease,
        });
        const drift = (f - start) * 1.2;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              top: -400,
              left: 1500 + b.x + drift - (1 - t) * 900,
              width: b.w,
              height: 2000,
              transform: 'rotate(28deg)',
              background: `linear-gradient(180deg, ${C.sky}00, ${C.sky}, ${C.sky2}00)`,
              opacity: b.a * t,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/** Two-line kinetic headline: line 1 white, line 2 sky blue, then a grey subtitle. */
export const Headline: React.FC<{
  line1: string;
  line2: string;
  sub?: string;
  size?: number;
  align?: 'left' | 'center';
  width?: number;
  start?: number;
}> = ({line1, line2, sub, size = 76, align = 'left', width = 720, start = 2}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const line = (text: string, delay: number, color: string) => {
    const p = spring({frame: f - start - delay, fps, config: {damping: 200, mass: 0.7}});
    return (
      <div style={{overflow: 'hidden', paddingBottom: 6}}>
        <div
          style={{
            transform: `translateY(${(1 - p) * 110}%)`,
            color,
            fontWeight: 800,
            fontSize: size,
            lineHeight: 1.06,
            letterSpacing: -1.5,
          }}
        >
          {text}
        </div>
      </div>
    );
  };
  const subIn = interpolate(f - start, [12, 30], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
  return (
    <div style={{width, textAlign: align}}>
      {line(line1, 0, C.white)}
      {line(line2, 5, C.sky)}
      {sub ? (
        <div
          style={{
            marginTop: 28,
            fontSize: 30,
            lineHeight: 1.4,
            fontWeight: 400,
            color: C.sub,
            opacity: subIn,
            transform: `translateY(${(1 - subIn) * 16}px)`,
            maxWidth: width,
            marginLeft: align === 'center' ? 'auto' : 0,
            marginRight: align === 'center' ? 'auto' : 0,
          }}
        >
          {sub}
        </div>
      ) : null}
    </div>
  );
};

/** A real capture inside a window with a title bar, shadow and a slight 3D tilt. */
export const Window: React.FC<{
  shot: Shot;
  width: number;
  tilt?: number; // rotateY degrees; negative leans away to the right
  start?: number;
  from?: 'left' | 'right' | 'bottom';
  style?: React.CSSProperties;
  maxHeight?: number;
  dark?: boolean;
}> = ({shot, width, tilt = -10, start = 4, from = 'right', style, maxHeight, dark = true}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = spring({frame: f - start, fps, config: {damping: 200, mass: 0.9}});
  const dx = from === 'right' ? 160 : from === 'left' ? -160 : 0;
  const dy = from === 'bottom' ? 140 : 0;
  const drift = interpolate(f, [0, 200], [0, -1.5]);
  return (
    <div
      style={{
        position: 'absolute',
        width,
        opacity: p,
        transform: `perspective(2200px) translate3d(${(1 - p) * dx}px, ${(1 - p) * dy}px, 0) rotateY(${tilt + (1 - p) * tilt * 1.4 + drift}deg) rotateX(3deg)`,
        transformOrigin: tilt < 0 ? 'left center' : 'right center',
        borderRadius: 16,
        overflow: 'hidden',
        background: dark ? '#11131c' : '#ffffff',
        boxShadow: '0 50px 120px rgba(0,0,0,0.55), 0 12px 30px rgba(0,0,0,0.35), 0 0 0 1px rgba(125,211,252,0.18)',
        ...style,
      }}
    >
      <div
        style={{
          height: 40,
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          gap: 9,
          padding: '0 16px',
          background: dark ? '#1b1e2b' : '#eef1f6',
          borderBottom: dark ? '1px solid #262a3a' : '1px solid #d9dee8',
        }}
      >
        {['#ff5f57', '#febc2e', '#28c840'].map((c) => (
          <div key={c} style={{width: 13, height: 13, borderRadius: 7, background: c}} />
        ))}
        <div
          style={{
            flex: 1,
            textAlign: 'center',
            marginRight: 60,
            fontSize: 17,
            fontWeight: 500,
            color: dark ? '#8b93ad' : '#5b6478',
            fontFamily: FONT,
          }}
        >
          {shot.title}
        </div>
        {shot.badge ? (
          <div
            style={{
              position: 'absolute',
              right: 16,
              padding: '4px 12px',
              borderRadius: 999,
              background: 'rgba(251,191,36,0.16)',
              border: '1px solid rgba(251,191,36,0.6)',
              color: '#fcd34d',
              fontFamily: FONT,
              fontSize: 15,
              fontWeight: 700,
              letterSpacing: 1.2,
              textTransform: 'uppercase',
            }}
          >
            {shot.badge}
          </div>
        ) : null}
      </div>
      <div style={{maxHeight, overflow: 'hidden'}}>
        <Img src={staticFile(shot.src)} style={{width: '100%', display: 'block'}} />
      </div>
    </div>
  );
};

export const SceneOut: React.FC<{children: React.ReactNode}> = ({children}) => {
  const o = useOut();
  return <AbsoluteFill style={{opacity: o, transform: `scale(${1 + (1 - o) * 0.02})`}}>{children}</AbsoluteFill>;
};

// The mark lives in demo-video/assets/logo.svg so it can be swapped without touching code.
export const Logo: React.FC<{size?: number}> = ({size = 64}) => (
  <Img src={logoSrc} style={{width: size, height: size, display: 'block'}} />
);
