import { color, space } from '@skillrx/tokens';
import { View } from 'react-native';
import { type Bone, boneStyle } from './states';

export interface SkeletonProps {
  bones: readonly Bone[];
  /** What is loading, read by screen readers ("Loading the note"). */
  label: string;
  /** The shapes' colour: the app's skeleton grey, or the reader theme's track. */
  tint?: string;
  gap?: number;
}

/** Loading (board "States"): the shapes of the real blocks, never a spinner. */
export function Skeleton({ bones, label, tint = color.skeleton, gap = space.md }: SkeletonProps) {
  return (
    <View accessibilityRole="progressbar" accessibilityLabel={label} accessibilityState={{ busy: true }} aria-busy style={{ gap }}>
      {bones.map((b, i) => (
        <View key={i} style={boneStyle(b, tint)} />
      ))}
    </View>
  );
}
