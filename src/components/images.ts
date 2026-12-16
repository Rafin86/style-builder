// Example images, made for the app (see ASSET-LICENSES.md). Not real products.
 
export const PIECE_IMAGE: Record<string, number> = {
  'white-tee': require('../../assets/images/library/starter-white-tee.jpg'),
  crewneck: require('../../assets/images/library/starter-crew-sweater.jpg'),
  oxford: require('../../assets/images/library/starter-oxford-shirt.jpg'),
  'white-dress-shirt': require('../../assets/images/library/starter-white-dress-shirt.jpg'),
  chinos: require('../../assets/images/library/starter-chinos.jpg'),
  'dark-jeans': require('../../assets/images/library/starter-dark-jeans.jpg'),
  'dress-shoes': require('../../assets/images/library/starter-dress-shoes.jpg'),
  'white-sneakers': require('../../assets/images/library/starter-white-sneakers.jpg'),
  belt: require('../../assets/images/library/starter-brown-belt.jpg'),
};
 

 
 

/** The grey each example photo's backdrop fades to, so a frame painted in it shows the whole photo with no strips or crop. */
export const PHOTO_BG: Record<string, string> = {
  'white-tee': '#d6d5d1',
  crewneck: '#dbdad8',
  oxford: '#dcdbd7',
  'white-dress-shirt': '#d0cfcb',
  chinos: '#e0dfdd',
  'dark-jeans': '#e0dfdd',
  'dress-shoes': '#dcdad6',
  'white-sneakers': '#d8d4d1',
  belt: '#dedcd8',
};
export const photoBg = (pieceId: string) => PHOTO_BG[pieceId] ?? '#dcdbd7';

/** The colour each example photo shows, so a card can say when an item's colour differs from its photo. */
export const PHOTO_COLOUR: Record<string, string> = {
  'white-tee': 'white',
  crewneck: 'burgundy',
  oxford: 'light blue',
  'white-dress-shirt': 'white',
  chinos: 'khaki',
  'dark-jeans': 'indigo',
  'dress-shoes': 'dark brown',
  'white-sneakers': 'white',
  belt: 'dark brown',
};
