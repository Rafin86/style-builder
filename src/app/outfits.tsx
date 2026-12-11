import { OutfitPicker } from '@/components/OutfitPicker';
import { TabScreen } from '@/components/TabScreen';
import { Body, Title } from '@/components/ui';

/** Outfits from what he owns, one at a time, by occasion. */
export default function Outfits() {
  return (
    <TabScreen tab="outfits">
      <Title>Outfits</Title>
      <Body muted>Built from the pieces you own.</Body>
      <OutfitPicker />
    </TabScreen>
  );
}
