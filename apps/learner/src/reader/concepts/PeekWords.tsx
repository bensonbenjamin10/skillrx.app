import { useContext, useRef, type ReactNode } from 'react';
import { ScrollView, View } from 'react-native';
import { PeekRoomContext } from './peekRoom';

/** The peek's words: in the wide card they scroll inside the room it gives them; in the phone's sheet they are as they are. */
export function PeekWords({ children, gap }: { children: ReactNode; gap: number }) {
  const room = useContext(PeekRoomContext);
  const drawn = useRef(0);
  const whole = useRef(0);
  if (!room) return <View style={{ gap }}>{children}</View>;
  return (
    <ScrollView
      style={{ flexGrow: 0, maxHeight: room.maxHeight }}
      contentContainerStyle={{ gap }}
      showsVerticalScrollIndicator
      onLayout={(e) => {
        drawn.current = e.nativeEvent.layout.height;
        room.onWords(drawn.current, whole.current);
      }}
      onContentSizeChange={(_w, h) => {
        whole.current = h;
        room.onWords(drawn.current, whole.current);
      }}
    >
      {children}
    </ScrollView>
  );
}
