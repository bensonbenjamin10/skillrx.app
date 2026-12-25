import type { Scene, Step } from '@skillrx/contracts';
import { drawing } from '@skillrx/tokens';
import { useReducedMotion } from '@skillrx/ui';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { G } from 'react-native-svg';
import { SceneLayer } from './SceneLayer';
import { ShapeView } from './shapes';

interface Props {
  scene: Scene;
  /** The step it stands at. Left out: a picture that never moves. */
  step?: Step;
  width: number;
  height: number;
  radius?: number;
  /** The words around it already say what it shows (a card's picture beside its title). */
  quiet?: boolean;
  /** Over the drawing (a film's play circle, the pill that says it moves). */
  children?: ReactNode;
}

/**
 * A drawing of ours in a box, on phone, tablet and web alike: it fills the box as a photo would, cut evenly where the
 * shapes differ, and at a step its layers glide to where that step puts them.
 */
export function SceneView({ scene, step, width, height, radius = 0, quiet, children }: Props) {
  const still = useReducedMotion();
  return (
    <View style={[styles.box, { width, height, borderRadius: radius, backgroundColor: drawing[scene.ground] }]}>
      <View
        {...(quiet ? { 'aria-hidden': true, accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants' as const } : { accessible: true, accessibilityRole: 'image' as const, accessibilityLabel: scene.alt })}
        style={StyleSheet.absoluteFill}
      >
        {!step && !scene.layers.some((l) => l.clip) ? (
          // A picture is one drawing: a long list of cards stays light.
          <Svg width={width} height={height} viewBox={`0 0 ${scene.w} ${scene.h}`} preserveAspectRatio="xMidYMid slice">
            {scene.layers.map((l) => (
              <G key={l.id} opacity={l.show ?? 1}>
                {l.shapes.map((s, i) => (
                  <ShapeView key={i} shape={s} />
                ))}
              </G>
            ))}
          </Svg>
        ) : (
          scene.layers.map((l) => <SceneLayer key={l.id} scene={scene} layer={l} step={step ?? null} width={width} height={height} still={still} />)
        )}
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({ box: { overflow: 'hidden' } });
