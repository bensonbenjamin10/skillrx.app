import { Redirect } from 'expo-router';
import type { ComponentProps } from 'react';
import { OpenFrame } from '../open/OpenFrame';
import { useStartWay } from './useStartWay';

/** A step of the opening: the open frame, and Today at once for a doctor whose plan is already saved. */
export function StartFrame(props: ComponentProps<typeof OpenFrame>) {
  const { planned } = useStartWay();
  if (planned) return <Redirect href="/today" />;
  return <OpenFrame {...props} />;
}
