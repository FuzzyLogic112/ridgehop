import React from 'react';
import {AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import type {FeatureScene, Scene} from '../config';
import {Background, Headline, Logo, SceneOut, Stripes, Window, useIn} from '../components/ui';
import {C, FONT, MONO} from '../theme';

type P<K extends Scene['kind']> = {scene: Extract<Scene, {kind: K}>};

export const Intro: React.FC<P<'intro'>> = ({scene}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const pop = spring({frame: f - 10, fps, config: {damping: 14, mass: 0.6}});
  const tag = useIn(30, 20);
  const letters = scene.name.split('');
  return (
    <Background>
      <Stripes start={0} />
      <SceneOut>
        <AbsoluteFill style={{justifyContent: 'center', paddingLeft: 170}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 34}}>
            <div style={{transform: `scale(${pop}) rotate(${(1 - pop) * -20}deg)`}}>
              <Logo size={150} />
            </div>
            <div style={{display: 'flex', fontSize: 168, fontWeight: 800, letterSpacing: -6, color: C.white}}>
              {letters.map((ch, i) => {
                const p = spring({frame: f - 14 - i * 2, fps, config: {damping: 200}});
                return (
                  <span
                    key={i}
                    style={{
                      display: 'inline-block',
                      opacity: p,
                      transform: `translateY(${(1 - p) * 60}px)`,
                      color: i >= 5 ? C.sky : C.white,
                    }}
                  >
                    {ch}
                  </span>
                );
              })}
            </div>
          </div>
          <div
            style={{
              marginTop: 26,
              marginLeft: 6,
              fontSize: 44,
              fontWeight: 500,
              color: C.sub,
              opacity: tag,
              transform: `translateY(${(1 - tag) * 18}px)`,
            }}
          >
            {scene.tagline}
          </div>
        </AbsoluteFill>
      </SceneOut>
    </Background>
  );
};

export const Feature: React.FC<P<'feature'>> = ({scene}) => <FeatureLayout scene={scene} />;

const FeatureLayout: React.FC<{scene: FeatureScene}> = ({scene}) => {
  const left = scene.side === 'left';
  const textW = 640;
  const textX = left ? 120 : 1920 - 120 - textW;
  // the windows sit on the other side and lean away from the headline
  const winW = scene.second ? 900 : 1000;
  const winX = left ? 1920 - winW - (scene.second ? 170 : 100) : scene.second ? 120 : 100;
  return (
    <Background>
      <SceneOut>
        <AbsoluteFill>
          {scene.second ? (
            <Window
              shot={scene.second}
              width={winW * 0.86}
              tilt={left ? -14 : 14}
              start={10}
              from={left ? 'right' : 'left'}
              dark={!scene.second.src.includes('map')}
              style={{left: left ? winX + 90 : winX, top: 90, filter: 'brightness(0.78)'}}
              maxHeight={520}
            />
          ) : null}
          <div
            style={{
              position: 'absolute',
              left: scene.second ? (left ? winX : winX + 60) : winX,
              top: scene.second ? 360 : 0,
              height: scene.second ? 'auto' : 1080,
              display: 'flex',
              alignItems: 'center',
            }}
          >
            <Window
              shot={scene.main}
              width={winW}
              tilt={left ? -12 : 12}
              start={4}
              from={left ? 'right' : 'left'}
              dark={!scene.main.src.includes('map')}
              style={{position: 'relative'}}
              maxHeight={scene.second ? 640 : 860}
            />
          </div>
        </AbsoluteFill>
        <AbsoluteFill style={{justifyContent: 'center', paddingLeft: textX}}>
          <Headline line1={scene.line1} line2={scene.line2} sub={scene.sub} width={textW} size={70} />
        </AbsoluteFill>
      </SceneOut>
    </Background>
  );
};

export const Roadmap: React.FC<P<'roadmap'>> = ({scene}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <Background>
      <SceneOut>
        <AbsoluteFill style={{padding: '110px 120px'}}>
          <Headline line1={scene.line1} line2={scene.line2} sub={scene.sub} width={1500} size={72} />
          <div style={{display: 'flex', gap: 30, marginTop: 70}}>
            {scene.pillars.map((p, i) => {
              const s = spring({frame: f - 22 - i * 6, fps, config: {damping: 200, mass: 0.8}});
              return (
                <div
                  key={p.n}
                  style={{
                    flex: 1,
                    height: 400,
                    borderRadius: 22,
                    padding: '34px 30px',
                    background: `linear-gradient(170deg, rgba(43,108,240,0.28), ${C.card})`,
                    border: `1px solid ${C.cardBorder}`,
                    boxShadow: '0 30px 80px rgba(0,0,0,0.35)',
                    opacity: s,
                    transform: `perspective(1600px) translateY(${(1 - s) * 90}px) rotateX(${(1 - s) * 18}deg)`,
                    position: 'relative',
                  }}
                >
                  <div style={{fontSize: 74, fontWeight: 800, color: C.sky, opacity: 0.9, lineHeight: 1}}>{p.n}</div>
                  <div style={{fontSize: 34, fontWeight: 700, color: C.white, marginTop: 26, lineHeight: 1.2}}>{p.title}</div>
                  <div style={{fontSize: 24, color: C.sub, marginTop: 18, lineHeight: 1.45}}>{p.body}</div>
                  {p.now ? (
                    <div
                      style={{
                        position: 'absolute',
                        top: 34,
                        right: 28,
                        fontSize: 19,
                        fontWeight: 700,
                        letterSpacing: 1.5,
                        color: C.navy,
                        background: C.sky,
                        borderRadius: 20,
                        padding: '6px 14px',
                      }}
                    >
                      UNDER WAY
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        </AbsoluteFill>
      </SceneOut>
    </Background>
  );
};

export const Community: React.FC<P<'community'>> = ({scene}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const cols = 6;
  return (
    <Background>
      <Stripes start={-40} opacity={0.35} />
      <SceneOut>
        <AbsoluteFill style={{justifyContent: 'center', paddingLeft: 120}}>
          <Headline line1={scene.line1} line2={scene.line2} sub={scene.sub} size={92} width={760} />
        </AbsoluteFill>
        <AbsoluteFill style={{justifyContent: 'center', alignItems: 'flex-end', paddingRight: 120}}>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: `repeat(${cols}, 120px)`,
              gap: 22,
              transform: 'perspective(2000px) rotateY(-12deg) rotateX(4deg)',
            }}
          >
            {scene.avatars.map((login, i) => {
              const s = spring({frame: f - 8 - i * 1.6, fps, config: {damping: 13, mass: 0.5}});
              return (
                <div
                  key={login}
                  style={{
                    width: 120,
                    height: 120,
                    borderRadius: 60,
                    overflow: 'hidden',
                    border: `3px solid ${i === 0 ? C.sky : 'rgba(125,211,252,0.35)'}`,
                    boxShadow: '0 16px 40px rgba(0,0,0,0.45)',
                    transform: `scale(${s})`,
                    background: C.navy2,
                  }}
                >
                  <Img src={staticFile(`avatars/${login}.png`)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
                </div>
              );
            })}
          </div>
        </AbsoluteFill>
      </SceneOut>
    </Background>
  );
};

export const Outro: React.FC<P<'outro'>> = ({scene}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const url = useIn(18, 18);
  const pos = [
    {x: -120, y: -60, w: 760, r: 14},
    {x: 640, y: -90, w: 720, r: -10},
    {x: 1320, y: -40, w: 760, r: -14},
    {x: -160, y: 620, w: 760, r: 12},
    {x: 600, y: 700, w: 740, r: -8},
    {x: 1300, y: 600, w: 780, r: -12},
  ];
  return (
    <Background>
      <AbsoluteFill style={{opacity: 0.55}}>
        {scene.collage.map((shot, i) => {
          const s = spring({frame: f - i * 2, fps, config: {damping: 200, mass: 1}});
          const p = pos[i];
          return (
            <Img
              key={shot.src + i}
              src={staticFile(shot.src)}
              style={{
                position: 'absolute',
                left: p.x,
                top: p.y + (1 - s) * 120,
                width: p.w,
                borderRadius: 14,
                opacity: s,
                transform: `perspective(2000px) rotateY(${p.r}deg) rotateZ(${p.r / 6}deg) scale(${1 + f / 900})`,
                boxShadow: '0 40px 100px rgba(0,0,0,0.6)',
              }}
            />
          );
        })}
      </AbsoluteFill>
      <AbsoluteFill style={{background: `radial-gradient(ellipse at center, ${C.navy}f2 30%, ${C.navy}b0 62%, ${C.navy}40 100%)`}} />
      <Stripes start={-60} opacity={0.3} />
      <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', textAlign: 'center'}}>
        <div style={{display: 'flex', justifyContent: 'center', marginBottom: 30}}>
          <Logo size={96} />
        </div>
        <Headline line1={scene.line1} line2={scene.line2} size={96} align="center" width={1400} start={0} />
        <div
          style={{
            marginTop: 54,
            opacity: url,
            transform: `scale(${0.94 + url * 0.06})`,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 22,
            padding: '24px 44px',
            borderRadius: 18,
            background: 'rgba(125,211,252,0.12)',
            border: `2px solid ${C.sky}`,
            boxShadow: `0 0 60px ${C.sky2}55`,
          }}
        >
          <svg width="52" height="52" viewBox="0 0 16 16" fill={C.white}>
            <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
          </svg>
          <span style={{fontSize: 58, fontWeight: 700, color: C.white, letterSpacing: -0.5}}>{scene.url}</span>
        </div>
        <div style={{marginTop: 30, fontSize: 30, color: C.sub, fontFamily: MONO, opacity: url}}>{scene.install}</div>
      </AbsoluteFill>
    </Background>
  );
};

export const SceneView: React.FC<{scene: Scene}> = ({scene}) => {
  switch (scene.kind) {
    case 'intro':
      return <Intro scene={scene} />;
    case 'feature':
      return <Feature scene={scene} />;
    case 'roadmap':
      return <Roadmap scene={scene} />;
    case 'community':
      return <Community scene={scene} />;
    case 'outro':
      return <Outro scene={scene} />;
  }
};

export {FONT};
