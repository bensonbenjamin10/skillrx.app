import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

/** Whether this screen is the one in front. A step she went on from stays under the next, and says nothing meanwhile. */
export function useInFront(): boolean {
  const [on, setOn] = useState(true);
  useFocusEffect(
    useCallback(() => {
      setOn(true);
      return () => setOn(false);
    }, []),
  );
  return on;
}
