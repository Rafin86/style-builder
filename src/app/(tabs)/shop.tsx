import { SwipeGame } from '@/components/SwipeGame';
import { Screen } from '@/components/ui';

export default function Shop() {
  return (
    <Screen edges={['top']} style={{ paddingTop: 14 }}>
      <SwipeGame />
    </Screen>
  );
}
