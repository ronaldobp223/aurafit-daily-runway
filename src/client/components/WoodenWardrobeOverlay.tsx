import { getItemsBySlot } from '../../shared/fashionCatalog';
import type { EquippedOutfit, FashionItem, ItemSlot } from '../../shared/types';
import { useLanguage } from '../utils/language';
import { OptionalImg } from './OptionalImg';

type WoodenWardrobeOverlayProps = {
  unlockedItemIds: string[];
  equipped: EquippedOutfit;
  onEquipOwned: (slot: ItemSlot, item: FashionItem) => void;
};

// The scene displays a selection. The wardrobe grid lists every owned item.
const shelfSelection = (
  items: FashionItem[],
  equippedId: string,
  capacity: number
) => {
  const visible = items.slice(0, capacity);
  const worn = items.find((item) => item.id === equippedId);
  if (worn && !visible.includes(worn)) visible[visible.length - 1] = worn;
  return visible;
};

export const WoodenWardrobeOverlay = ({
  unlockedItemIds,
  equipped,
  onEquipOwned,
}: WoodenWardrobeOverlayProps) => {
  const { t } = useLanguage();
  const ownedSet = new Set(unlockedItemIds);
  const owned = (slot: ItemSlot) =>
    getItemsBySlot(slot).filter((item) => ownedSet.has(item.id));
  const ownedHats = shelfSelection(
    owned('head').filter(
      (item) => item.id !== 'head_daily_messy' && item.id !== 'head_daily_bob'
    ),
    equipped.head,
    5
  );
  const ownedTops = shelfSelection(owned('top'), equipped.top, 4);
  const ownedBottoms = shelfSelection(owned('bottom'), equipped.bottom, 3);
  const ownedShoes = shelfSelection(owned('shoes'), equipped.shoes, 3);
  const ownedAccs = shelfSelection(owned('accessory'), equipped.accessory, 4);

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
                title={t(item.name)}
                className={`pointer-events-auto relative h-full max-w-[22%] flex-1 flex items-end justify-center cursor-pointer transition-transform hover:-translate-y-0.5 hover:scale-115 ${
                  isWorn ? 'z-20 drop-shadow-[0_0_3px_#facc15]' : 'opacity-95'
                }`}
              >
                <OptionalImg
                  src={`/assets/wardrobe/${item.id}.png`}
                  alt={t(item.name)}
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
        className="absolute flex items-start justify-start gap-[3%] overflow-visible"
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
              title={t(item.name)}
              style={{
                zIndex: isWorn ? 25 : 10 + idx,
              }}
              className={`pointer-events-auto relative h-full w-[22%] shrink-0 cursor-pointer transition-transform hover:-translate-y-0.5 hover:scale-108 hover:z-30 ${
                isWorn
                  ? 'drop-shadow-[0_0_4px_#fde047] -translate-y-0.5'
                  : 'drop-shadow-[1px_2px_1px_rgba(0,0,0,0.45)]'
              }`}
            >
              <OptionalImg
                src={`/assets/wardrobe/${item.id}.png`}
                alt={t(item.name)}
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
              title={t(item.name)}
              className={`pointer-events-auto relative h-full max-w-[24%] flex-1 flex items-end justify-center cursor-pointer transition-transform hover:-translate-y-0.5 hover:scale-115 ${
                isWorn
                  ? 'z-20 drop-shadow-[0_0_3px_#fde047]'
                  : 'drop-shadow-[1px_1px_1px_rgba(0,0,0,0.4)]'
              }`}
            >
              <OptionalImg
                src={`/assets/wardrobe/${item.id}.png`}
                alt={t(item.name)}
                className="w-full h-full object-contain object-bottom pixelated"
                fallback={null}
              />
            </button>
          );
        })}
      </div>

      {/* ZONE 4: Upper-Right Cubby Shelf (`x: 82.6%..95.8%, y: 65%..74.5%`) — Horizontally Folded Pants/Skirt Stacks! */}
      <div
        className="absolute flex items-end justify-start gap-[3%] px-[0.4%]"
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
              title={t(item.name)}
              style={{ zIndex: isWorn ? 25 : 10 + idx }}
              className={`pointer-events-auto relative w-[30%] h-[84%] flex items-end justify-center cursor-pointer transition-transform hover:scale-115 hover:z-30 ${
                isWorn
                  ? 'drop-shadow-[0_0_3px_#fde047]'
                  : 'drop-shadow-[0_1px_1px_rgba(0,0,0,0.45)]'
              }`}
            >
              <OptionalImg
                src={`/assets/wardrobe/${item.id}.png`}
                alt={t(item.name)}
                className="w-full h-full object-contain object-bottom pixelated"
                fallback={null}
              />
            </button>
          );
        })}
      </div>

      {/* ZONE 5: Bottom-Right Shoe Cubby (`x: 82.6%..95.8%, y: 76.2%..86.8%`) — Owned Shoe Pairs lined up horizontally! */}
      <div
        className="absolute flex items-end justify-start gap-[3%] px-[0.4%]"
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
              title={t(item.name)}
              style={{ zIndex: isWorn ? 25 : 10 + idx }}
              className={`pointer-events-auto relative w-[30%] h-[84%] flex items-end justify-center cursor-pointer transition-transform hover:scale-115 hover:z-30 ${
                isWorn
                  ? 'drop-shadow-[0_0_3px_#fde047]'
                  : 'drop-shadow-[0_1px_1px_rgba(0,0,0,0.45)]'
              }`}
            >
              <OptionalImg
                src={`/assets/wardrobe/${item.id}.png`}
                alt={t(item.name)}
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
