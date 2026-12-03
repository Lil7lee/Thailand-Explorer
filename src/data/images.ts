/**
 * Thematische Unsplash-Bildpools. Jede URL wird mit Größenparametern geladen;
 * schlägt ein Bild fehl, zeigt <SmartImage> einen gestalteten Platzhalter.
 */
const u = (id: string, w = 1200) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=75`;

export const pools = {
  beach: [
    u('photo-1552465011-b4e21bf6e79a'),
    u('photo-1507525428034-b723cf961d3e'),
    u('photo-1519046904884-53103b34b206'),
    u('photo-1506665531195-3566af2b4dfa'),
    u('photo-1537956965359-7573183d1f57'),
    u('photo-1504214208698-ea1916a2195a'),
    u('photo-1559827260-dc66d52bef19'),
    u('photo-1540202404-a2f29016b523'),
    u('photo-1589394815804-964ed0be2eb5'),
    u('photo-1573790387438-4da905039392'),
  ],
  city: [
    u('photo-1514933651103-005eec06c04b'),
    u('photo-1470337458703-46ad1756a187'),
    u('photo-1533174072545-7a4b6ad7a6c3'),
    u('photo-1504674900247-0877df9cc836'),
    u('photo-1555396273-367ea4eb4db5'),
    u('photo-1508009603885-50cf7c579365'),
    u('photo-1563492065599-3520f775eeed'),
    u('photo-1528181304800-259b08848526'),
    u('photo-1414235077428-338989a2e8c0'),
    u('photo-1520250497591-112f2f40a3f4'),
  ],
  nature: [
    u('photo-1544551763-46a013bb70d5'),
    u('photo-1583212292454-1fe6229603b7'),
    u('photo-1501785888041-af3ef285b470'),
    u('photo-1505142468610-359e7d316be0'),
    u('photo-1441974231531-c6227db76b6e'),
    u('photo-1432405972618-c60b0225b8f9'),
    u('photo-1566073771259-6a8506099945'),
    u('photo-1571896349842-33c89424de2d'),
  ],
};

export function pick(pool: keyof typeof pools, index: number) {
  const list = pools[pool];
  return list[index % list.length];
}
