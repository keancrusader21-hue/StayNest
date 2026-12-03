// Real photos: put the image in assets/houses/ and add a line here.
// Example:  '1': require('../../assets/houses/jiomer.jpg'),
// Houses without an entry show a colored placeholder.
export const photos = {
  // '1': require('../../assets/houses/jiomer.jpg'),
};

export function formatPeso(n) {
  return '₱' + String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}
