import React from 'react';
import {AbsoluteFill, Composition, Sequence} from 'remotion';
import {FPS, SCENES, TOTAL_FRAMES, frames} from './config';
import {SceneView} from './scenes/Scenes';

const Demo: React.FC = () => {
  let from = 0;
  return (
    <AbsoluteFill style={{background: '#071330'}}>
      {SCENES.map((scene) => {
        const d = frames(scene.seconds);
        const el = (
          <Sequence key={scene.id} from={from} durationInFrames={d} name={scene.id}>
            <SceneView scene={scene} />
          </Sequence>
        );
        from += d;
        return el;
      })}
    </AbsoluteFill>
  );
};

export const Root: React.FC = () => (
  <Composition id="RidgehopDemo" component={Demo} durationInFrames={TOTAL_FRAMES} fps={FPS} width={1920} height={1080} />
);
