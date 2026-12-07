import { getItemsBySlot } from '../../shared/fashionCatalog';
import type { EquippedOutfit, FashionItem, ItemSlot } from '../../shared/types';
import { OptionalImg } from './OptionalImg';

type WoodenWardrobeOverlayProps = {
  unlockedItemIds: string[];
  equipped: EquippedOutfit;
  onEquipOwned: (slot: ItemSlot, item: FashionItem) => void;
};

/**
 * Diegetic Pixel-Art Wooden Wardrobe Population Overlay (`x = 67%..96%` of `closet_fitting_room_empty.png`):
 * - Displays ONLY items actually owned (`unlockedItemIds`) — unpurchased Shop try-on items NEVER appear here!
 * - Zone 1 (Top Roof `y: 1%..9.2%`): Owned Hats (`head_*`, excluding bare starter hair)
 * - Zone 2 (Metal Rod `y: 19.3%..53.5%`): Owned Hanging Tops (`top_*` on wooden hangers hooked onto the grey bar!)
 * - Zone 3 (Middle Full Shelf `y: 53.2%..63.2%`): Owned Accessories (`acc_*`)
 * - Zone 4 (Upper-Right Cubby `y: 64.5%..74.5%`): Owned Horizontally-Folded Pants/Skirt Stacks (`bot_*`)
 * - Zone 5 (Bottom-Right Shoe Cubby `y: 76.2%..86.8%`): Owned Shoe Pairs (`shoes_*`)
 * Clicking any garment directly inside the wooden cabinet equips it immediately!
 */
export const WoodenWardrobeOverlay = ({
  unlockedItemIds,
  equipped,
  onEquipOwned,
}: WoodenWardrobeOverlayProps) => {
  const ownedSet = new Set(unlockedItemIds);

  // Exclude bare starter hairstyles from sitting as physical hats on the wardrobe roof
  const ownedHats = getItemsBySlot('head').filter(
    (i) => ownedSet.has(i.id) && i.id !== 'head_daily_messy' && i.id !== 'head_daily_bob'
  );
  const ownedTops = getItemsBySlot('top').filter((i) => ownedSet.has(i.id));
  const ownedBottoms = getItemsBySlot('bottom').filter((i) => ownedSet.has(i.id));
  const ownedShoes = getItemsBySlot('shoes').filter((i) => ownedSet.has(i.id));
  const ownedAccs = getItemsBySlot('accessory').filter((i) => ownedSet.has(i.id));

  // Dynamic negative margin when owning many tops so all 11 hang side-by-side along the 26% rod like real hangers!
  const topOverlapStyle =
    ownedTops.length >= 9
      ? '-10.5%'
      : ownedTops.length >= 6
        ? '-7.5%'
        : ownedTops.length >= 4
          ? '-4%'
          : '-1%';

  const cubbyBotSize =
    ownedBottoms.length <= 3 ? 'w-[33%] h-[84%]' : 'w-[33%] h-[50%]';
  const cubbyShoeSize =
    ownedShoes.length <= 2
      ? 'w-[48%] h-[82%]'
      : ownedShoes.length <= 3
        ? 'w-[33%] h-[80%]'
        : 'w-[33%] h-[50%]';

  return (
    <div className="pointer-events-none absolute inset-0 z-10 select-none">
      {/* ZONE 1: Top Roof of Wooden Wardrobe — Owned Hats lined up horizontally */}
      {ownedHats.length > 0 ? (
        <div
          className="absolute flex items-end justify-start gap-[1.2%] px-[0.5%]"
          style={{
            left: '67.5%',
            top: '0.2%',
            width: '29%',
            height: '9.2%',
          }}
        >
          {ownedHats.map((item) => {
            const isWorn = equipped.head === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onEquipOwned('head', item)}
                title={`${item.name} (Owned)`}
                className={`pointer-events-auto relative h-full max-w-[22%] flex-1 flex items-end justify-center cursor-pointer transition-transform hover:-translate-y-0.5 hover:scale-115 ${
                  isWorn ? 'z-20 drop-shadow-[0_0_3px_#facc15]' : 'opacity-95'
                }`}
              >
                <OptionalImg
                  src={`/assets/wardrobe/${item.id}.png`}
                  alt={item.name}
                  className="w-full h-full object-contain object-bottom pixelated"
                  fallback={null}
                />
              </button>
            );
          })}
        </div>
      ) : null}

      {/* ZONE 2: Grey Metal Hanging Rod (`y = 20.5%`) — Owned Tops hanging side-by-side on wooden hangers! */}
      <div
        className="absolute flex items-start justify-start overflow-visible"
        style={{
          left: '69.1%',
          top: '18.5%',
          width: '26.2%',
          height: '35.5%',
        }}
      >
        {ownedTops.map((item, idx) => {
          const isWorn = equipped.top === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onEquipOwned('top', item)}
              title={`${item.name} (Owned — Click to wear)`}
              style={{
                marginLeft: idx === 0 ? '0%' : topOverlapStyle,
                zIndex: isWorn ? 25 : 10 + idx,
              }}
              className={`pointer-events-auto relative h-full w-[33%] shrink-0 cursor-pointer transition-transform hover:-translate-y-0.5 hover:scale-108 hover:z-30 ${
                isWorn
                  ? 'drop-shadow-[0_0_4px_#fde047] -translate-y-0.5'
                  : 'drop-shadow-[1px_2px_1px_rgba(0,0,0,0.45)]'
              }`}
            >
              <OptionalImg
                src={`/assets/wardrobe/${item.id}.png`}
                alt={item.name}
                className="w-full h-full object-contain object-top pixelated"
                fallback={null}
              />
            </button>
          );
        })}
      </div>

      {/* ZONE 3: Full-Width Middle Wooden Shelf (`y = 63.0%`) — Owned Accessories lined up horizontally */}
      <div
        className="absolute flex items-end justify-start gap-[1.5%] px-[1%]"
        style={{
          left: '69.3%',
          top: '52.6%',
          width: '26%',
          height: '10.5%',
        }}
      >
        {ownedAccs.map((item) => {
          const isWorn = equipped.accessory === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onEquipOwned('accessory', item)}
              title={`${item.name} (Owned — Click to wear)`}
              className={`pointer-events-auto relative h-full max-w-[24%] flex-1 flex items-end justify-center cursor-pointer transition-transform hover:-translate-y-0.5 hover:scale-115 ${
                isWorn
                  ? 'z-20 drop-shadow-[0_0_3px_#fde047]'
                  : 'drop-shadow-[1px_1px_1px_rgba(0,0,0,0.4)]'
              }`}
            >
              <OptionalImg
                src={`/assets/wardrobe/${item.id}.png`}
                alt={item.name}
                className="w-full h-full object-contain object-bottom pixelated"
                fallback={null}
              />
            </button>
          );
        })}
      </div>

      {/* ZONE 4: Upper-Right Cubby Shelf (`x: 82.6%..95.8%, y: 65%..74.5%`) — Horizontally Folded Pants/Skirt Stacks! */}
      <div
        className="absolute flex flex-wrap-reverse content-start items-end justify-start px-[0.4%]"
        style={{
          left: '82.6%',
          top: '64.4%',
          width: '13.2%',
          height: '10.1%',
        }}
      >
        {ownedBottoms.map((item, idx) => {
          const isWorn = equipped.bottom === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onEquipOwned('bottom', item)}
              title={`${item.name} (Owned — Click to wear)`}
              style={{ zIndex: isWorn ? 25 : 10 + idx }}
              className={`pointer-events-auto relative ${cubbyBotSize} flex items-end justify-center cursor-pointer transition-transform hover:scale-115 hover:z-30 ${
                isWorn
                  ? 'drop-shadow-[0_0_3px_#fde047]'
                  : 'drop-shadow-[0_1px_1px_rgba(0,0,0,0.45)]'
              }`}
            >
              <OptionalImg
                src={`/assets/wardrobe/${item.id}.png`}
                alt={item.name}
                className="w-full h-full object-contain object-bottom pixelated"
                fallback={null}
              />
            </button>
          );
        })}
      </div>

      {/* ZONE 5: Bottom-Right Shoe Cubby (`x: 82.6%..95.8%, y: 76.2%..86.8%`) — Owned Shoe Pairs lined up horizontally! */}
      <div
        className="absolute flex flex-wrap-reverse content-start items-end justify-start px-[0.4%]"
        style={{
          left: '82.6%',
          top: '76.0%',
          width: '13.2%',
          height: '10.8%',
        }}
      >
        {ownedShoes.map((item, idx) => {
          const isWorn = equipped.shoes === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onEquipOwned('shoes', item)}
              title={`${item.name} (Owned — Click to wear)`}
              style={{ zIndex: isWorn ? 25 : 10 + idx }}
              className={`pointer-events-auto relative ${cubbyShoeSize} flex items-end justify-center cursor-pointer transition-transform hover:scale-115 hover:z-30 ${
                isWorn
                  ? 'drop-shadow-[0_0_3px_#fde047]'
                  : 'drop-shadow-[0_1px_1px_rgba(0,0,0,0.45)]'
              }`}
            >
              <OptionalImg
                src={`/assets/wardrobe/${item.id}.png`}
                alt={item.name}
                className="w-full h-full object-contain object-bottom pixelated"
                fallback={null}
              />
            </button>
          );
        })}
      </div>
    </div>
  );
};
