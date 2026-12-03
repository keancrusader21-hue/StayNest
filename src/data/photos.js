// Real photos: put the image in assets/houses/ and add a line here (key = house id in houses.js).
// Houses without an entry show a colored placeholder.
export const photos = {
  '1': require('../../assets/houses/jiomer.jpg'),
  '2': require('../../assets/houses/cabanillia.jpg'),
  '3': require('../../assets/houses/uno.jpg'),
  '6': require('../../assets/houses/hiponia.jpg'),
};

export function formatPeso(n) {
  return '₱' + String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}
