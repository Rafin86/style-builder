import LottieView from 'lottie-react-native';
import { View } from 'react-native';

// "the man in the suit waving his hand" by Artem Vasilchenko, from LottieFiles,
// free under the Lottie Simple License. See ASSET-LICENSES.md.
const WAVE = require('../../assets/animations/suit-waving.json');

/** Drawing is 250 x 268. */
const RATIO = 268 / 250;

interface Props {
  /** Width in px; height follows the drawing's shape. */
  size: number;
}

/** The man in the dark suit who greets you on the welcome screen. */
export function WavingGreeter({ size }: Props) {
  return (
    <View style={{ width: size, height: size * RATIO }} accessible accessibilityLabel="A man in a dark suit waving hello">
      <LottieView source={WAVE} autoPlay loop style={{ width: '100%', height: '100%' }} />
    </View>
  );
}
