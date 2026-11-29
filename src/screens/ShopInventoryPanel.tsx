import React, { useMemo, useState } from 'react';
import {
  ArrowUpCircle,
  Check,
  Coins,
  Gem,
  Heart,
  Lock,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  UserCheck,
} from 'lucide-react';
import {
  GEAR_CATALOG,
  GEAR_RARITY_LABELS,
  GEAR_SLOT_LABELS,
  STARTER_GEAR_IDS,
  computeHeroStats,
  getScaledItemStats,
  getUpgradeCost,
} from '../data/gear';
import {
  GearItem,
  GearSlot,
  HERO_PROFILES,
  HeroId,
  PlayerProgress,
} from '../types/game';
import { computePlayerLevel } from '../services/storage';
import { GearIcon } from '../components/GearIcon';
import { audioEngine } from '../utils/audioEngine';

interface ShopInventoryPanelProps {
  progress: PlayerProgress;
  onBuyGear: (item: GearItem) => void;
  onEquipGear: (item: GearItem) => void;
  onUnequipSlot: (slot: GearSlot) => void;
  onUpgradeGear: (item: GearItem) => void;
  onSellGear: (item: GearItem) => void;
  onSwitchHero: (heroId: HeroId) => void;
  onGoEarnCoins: () => void;
}

export const ShopInventoryPanel: React.FC<ShopInventoryPanelProps> = ({
  progress,
  onBuyGear,
  onEquipGear,
  onUnequipSlot,
  onUpgradeGear,
  onSellGear,
  onSwitchHero,
  onGoEarnCoins,
}) => {
  const [activeSlotFilter, setActiveSlotFilter] = useState<'all' | GearSlot>('all');
  const [selectedId, setSelectedId] = useState<string>('blade_emerald');
  const [feedbackMsg, setFeedbackMsg] = useState<string>('');

  const hero = HERO_PROFILES[progress.heroId];
  const lvlInfo = computePlayerLevel(progress.xp);
  const heroStats = useMemo(() => computeHeroStats(progress), [progress]);
  const ownedMap = useMemo(
    () => new Map(progress.ownedGear.map((e) => [e.itemId, e.upgradeLevel])),
    [progress.ownedGear]
  );

  const filteredItems = useMemo(
    () =>
      activeSlotFilter === 'all'
        ? GEAR_CATALOG
        : GEAR_CATALOG.filter((g) => g.slot === activeSlotFilter),
    [activeSlotFilter]
  );

  const selectedItem =
    GEAR_CATALOG.find((g) => g.id === selectedId) ?? filteredItems[0] ?? GEAR_CATALOG[0];

  const isOwned = ownedMap.has(selectedItem.id);
  const upgradeLevel = ownedMap.get(selectedItem.id) ?? 0;
  const isEquipped = progress.equippedGear[selectedItem.slot] === selectedItem.id;
  const crystalLocked =
    Boolean(selectedItem.requiredCrystal) &&
    !progress.crystals.includes(selectedItem.requiredCrystal!);

  const selectedStats = getScaledItemStats(selectedItem, upgradeLevel);
  const currentlyEquippedInSlot = progress.equippedGear[selectedItem.slot]
    ? GEAR_CATALOG.find((g) => g.id === progress.equippedGear[selectedItem.slot])
    : undefined;
  const equippedUpgrade = currentlyEquippedInSlot
    ? ownedMap.get(currentlyEquippedInSlot.id) ?? 0
    : 0;
  const equippedStats = currentlyEquippedInSlot
    ? getScaledItemStats(currentlyEquippedInSlot, equippedUpgrade)
    : { bonusXp: 0, bonusCoins: 0, extraHearts: 0, precision: 0 };

  const upgradeCost = getUpgradeCost(selectedItem, upgradeLevel);
  const canUpgrade = isOwned && upgradeLevel < 3 && progress.coins >= upgradeCost;
  const canBuy = !isOwned && !crystalLocked && progress.coins >= selectedItem.price;
  const isStarter = STARTER_GEAR_IDS.includes(selectedItem.id);

  const triggerMessage = (msg: string) => {
    setFeedbackMsg(msg);
    window.setTimeout(() => {
      setFeedbackMsg((prev) => (prev === msg ? '' : prev));
    }, 3000);
  };

  const crystalNames: Record<string, string> = {
    forest: 'Kristal Hutan Emerald (Level 1)',
    mountain: 'Kristal Gunung Langit (Level 2)',
    castle: 'Kristal Kastil Ungu (Level 3)',
  };

  return (
    <div className="rounded-3xl border-2 border-[#C8A66A] bg-[#FBF4E4] shadow-lg overflow-hidden">
      {/* Header Toko & Inventori RPG (gaya panel kanan bawah referensi) */}
      <div className="bg-gradient-to-r from-[#36281A] via-[#4A3723] to-[#36281A] px-5 py-4 text-amber-50 flex flex-wrap items-center justify-between gap-4 border-b-2 border-[#B68D40]">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-400/20 border border-amber-400/60 text-amber-300">
            <ShoppingBag className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display text-lg sm:text-xl font-extrabold tracking-tight text-amber-100">
              Toko & Perlengkapan Kerajaan
            </h2>
            <p className="text-xs text-amber-200/80">
              Beli, pasang, dan tingkatkan perlengkapan Pythagoras menggunakan Koin Emas hasil kuis.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 rounded-xl border border-amber-400/50 bg-[#251B11] px-3.5 py-2 text-xs font-extrabold tabular-nums">
            <Coins className="h-4 w-4 text-amber-400" />
            <span className="text-amber-200">{progress.coins} Koin</span>
          </div>
          <div className="flex items-center gap-2 rounded-xl border border-sky-400/50 bg-[#1B2230] px-3.5 py-2 text-xs font-extrabold tabular-nums">
            <Gem className="h-4 w-4 text-sky-400" />
            <span className="text-sky-200">{progress.crystals.length}/3 Kristal</span>
          </div>
          <button
            type="button"
            onClick={() => {
              audioEngine.playSfx('click');
              onGoEarnCoins();
            }}
            className="rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-extrabold text-white hover:bg-emerald-500 transition-colors cursor-pointer whitespace-nowrap"
          >
            + Cari Koin di Kuis
          </button>
        </div>
      </div>

      {/* Konten 2 Kolom: Kiri Hero Showcase + Kanan Grid 12 Item */}
      <div className="p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* KIRI: Hero Showcase, Slot Terpasang & Statistik Tempur */}
        <div className="lg:col-span-5 rounded-2xl border-2 border-[#D2B47C] bg-[#F3E6CA] p-5 space-y-5">
          {/* Kartu Hero & Bintang */}
          <div className="flex items-center gap-4">
            <div className="relative shrink-0">
              <img
                src={hero.image}
                alt={hero.name}
                referrerPolicy="no-referrer"
                className="h-24 w-24 rounded-2xl object-cover border-2 border-[#A87E34] shadow-md animate-hero-breathe"
              />
            </div>

            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex items-center gap-1 text-amber-600">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`h-3.5 w-3.5 ${
                      i < heroStats.stars ? 'fill-amber-500 text-amber-600' : 'text-stone-300'
                    }`}
                  />
                ))}
              </div>
              <h3 className="font-display text-xl font-extrabold text-[#2B1F12] truncate">
                {progress.playerName || hero.name}
              </h3>
              <p className="text-xs font-bold text-[#6E532D]">
                {hero.role} · Level {lvlInfo.level}
              </p>

              <div className="pt-1 flex flex-wrap gap-1.5">
                {(['arka', 'luna'] as HeroId[]).map((id) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      audioEngine.playSfx('click');
                      onSwitchHero(id);
                    }}
                    className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold transition-colors cursor-pointer ${
                      progress.heroId === id
                        ? 'bg-[#3C2D1E] text-amber-200'
                        : 'bg-white/75 text-[#4E3A24] hover:bg-white'
                    }`}
                  >
                    <UserCheck className="h-3 w-3" />
                    <span>{HERO_PROFILES[id].name}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 4 Slot Terpasang */}
          <div className="space-y-2">
            <p className="text-xs font-extrabold text-[#5A4226]">Perlengkapan Terpasang:</p>
            <div className="grid grid-cols-2 gap-2.5">
              {(['weapon', 'armor', 'helm', 'artifact'] as GearSlot[]).map((slot) => {
                const eqId = progress.equippedGear[slot];
                const eqItem = eqId ? GEAR_CATALOG.find((g) => g.id === eqId) : undefined;
                const eqUpg = eqId ? ownedMap.get(eqId) ?? 0 : 0;

                return (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => {
                      if (eqItem) {
                        audioEngine.playSfx('click');
                        setSelectedId(eqItem.id);
                      } else {
                        setActiveSlotFilter(slot);
                      }
                    }}
                    className="flex items-center gap-2.5 rounded-xl border border-[#C9AA71] bg-[#FCF7EC] p-2.5 text-left hover:border-amber-600 transition-colors cursor-pointer"
                  >
                    {eqItem ? (
                      <GearIcon item={eqItem} size="sm" />
                    ) : (
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-dashed border-[#B7985E] bg-[#EFE3C6] text-[10px] font-bold text-[#7A613D]">
                        Kosong
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="text-[10px] font-bold text-[#7C5E36]">
                        {GEAR_SLOT_LABELS[slot]}
                      </p>
                      <p className="text-xs font-extrabold text-[#2B1F12] truncate">
                        {eqItem
                          ? `${eqItem.name}${eqUpg > 0 ? ` +${eqUpg}` : ''}`
                          : 'Belum dipilih'}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Panel Statistik Aktif Hero */}
          <div className="rounded-xl border border-[#C9AA71] bg-[#2C2217] p-4 text-amber-50 space-y-2.5">
            <div className="flex items-center justify-between text-xs font-bold border-b border-amber-500/25 pb-2">
              <span className="text-amber-200">Total Kekuatan Karakter</span>
              <span className="font-math text-sm text-amber-400 tabular-nums">
                {heroStats.powerRating} PWR
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="flex items-center justify-between rounded-lg bg-[#3A2D1F] px-2.5 py-2">
                <span className="text-amber-100/80">Bonus XP/Soal</span>
                <span className="font-math font-bold text-emerald-300 tabular-nums">
                  +{heroStats.bonusXp}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-lg bg-[#3A2D1F] px-2.5 py-2">
                <span className="text-amber-100/80">Bonus Koin/Soal</span>
                <span className="font-math font-bold text-amber-300 tabular-nums">
                  +{heroStats.bonusCoins}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-lg bg-[#3A2D1F] px-2.5 py-2">
                <span className="text-amber-100/80">Ketelitian</span>
                <span className="font-math font-bold text-sky-300 tabular-nums">
                  +{heroStats.precision}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-lg bg-[#3A2D1F] px-2.5 py-2">
                <span className="text-amber-100/80">Nyawa Maks</span>
                <span className="font-math font-bold text-rose-300 tabular-nums inline-flex items-center gap-1">
                  <Heart className="h-3 w-3 fill-rose-400 text-rose-400" />
                  {heroStats.maxHearts} Hati
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* KANAN: Filter Slot + Grid Item + Detail Pembandingan & Aksi */}
        <div className="lg:col-span-7 space-y-4">
          {/* Bar Filter Kategori Item */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5 rounded-xl bg-[#EAD9B7] p-1 border border-[#C9AA71]">
              {(
                [
                  { id: 'all', label: 'Semua' },
                  { id: 'weapon', label: 'Senjata' },
                  { id: 'armor', label: 'Jubah' },
                  { id: 'helm', label: 'Mahkota' },
                  { id: 'artifact', label: 'Artefak' },
                ] as { id: 'all' | GearSlot; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    audioEngine.playSfx('click');
                    setActiveSlotFilter(tab.id);
                  }}
                  className={`rounded-lg px-3 py-1.5 text-xs font-extrabold transition-colors cursor-pointer whitespace-nowrap ${
                    activeSlotFilter === tab.id
                      ? 'bg-[#3C2D1E] text-amber-200 shadow-sm'
                      : 'text-[#4E3A24] hover:bg-white/60'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <span className="text-xs font-extrabold text-[#5A4226] tabular-nums">
              Item Dimiliki: {progress.ownedGear.length}/{GEAR_CATALOG.length}
            </span>
          </div>

          {/* Grid Koleksi Item */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {filteredItems.map((item) => {
              const itemOwned = ownedMap.has(item.id);
              const itemUpg = ownedMap.get(item.id) ?? 0;
              const itemEquipped = progress.equippedGear[item.slot] === item.id;
              const locked =
                Boolean(item.requiredCrystal) &&
                !progress.crystals.includes(item.requiredCrystal!);
              const selected = selectedItem.id === item.id;
              const rarity = GEAR_RARITY_LABELS[item.rarity];

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    audioEngine.playSfx('click');
                    setSelectedId(item.id);
                  }}
                  className={`relative flex flex-col items-center rounded-2xl border-2 p-3 text-center transition-all cursor-pointer ${
                    selected
                      ? 'border-amber-600 bg-white ring-2 ring-amber-400/50 shadow-md'
                      : `${rarity.borderClass} bg-[#FCF7EC] hover:bg-white`
                  } ${!itemOwned && locked ? 'opacity-75' : ''}`}
                >
                  <div className="relative">
                    <GearIcon item={item} size="md" />
                    {itemEquipped && (
                      <span
                        title="Sedang dipakai"
                        className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-emerald-600 text-white shadow"
                      >
                        <Check className="h-3 w-3" />
                      </span>
                    )}
                    {!itemOwned && locked && (
                      <span
                        title="Butuh kristal wilayah"
                        className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-slate-700 text-white shadow"
                      >
                        <Lock className="h-3 w-3" />
                      </span>
                    )}
                  </div>

                  <p className="mt-2 text-xs font-extrabold text-[#2B1F12] line-clamp-2 leading-tight min-h-[2rem]">
                    {item.name}
                    {itemUpg > 0 ? ` +${itemUpg}` : ''}
                  </p>

                  <div className="mt-1.5 text-[11px] font-bold tabular-nums">
                    {itemEquipped ? (
                      <span className="text-emerald-700">Terpasang</span>
                    ) : itemOwned ? (
                      <span className="text-sky-700">Di Tas</span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-amber-800">
                        <Coins className="h-3 w-3 text-amber-600" />
                        {item.price}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Detail Item Terpilih + Perbandingan Stat + Tombol Aksi */}
          <div className="rounded-2xl border-2 border-[#C9AA71] bg-white p-4 sm:p-5 space-y-4 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3.5">
                <GearIcon item={selectedItem} size="lg" />
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                    <span className={GEAR_RARITY_LABELS[selectedItem.rarity].badgeClass}>
                      {GEAR_RARITY_LABELS[selectedItem.rarity].label}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="text-slate-500">{GEAR_SLOT_LABELS[selectedItem.slot]}</span>
                    {isOwned && upgradeLevel > 0 && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-purple-700">Upgrade +{upgradeLevel}/3</span>
                      </>
                    )}
                  </div>
                  <h3 className="font-display text-lg font-extrabold text-slate-900 mt-0.5">
                    {selectedItem.name}
                  </h3>
                  <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                    {selectedItem.description}
                  </p>
                </div>
              </div>

              {crystalLocked && selectedItem.requiredCrystal && (
                <div className="rounded-xl border border-purple-200 bg-purple-50 px-3 py-2 text-xs font-bold text-purple-900 shrink-0">
                  Butuh {crystalNames[selectedItem.requiredCrystal]}
                </div>
              )}
            </div>

            {/* Tabel Perbandingan Stat */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
              {[
                {
                  label: 'Bonus XP',
                  val: selectedStats.bonusXp,
                  diff: selectedStats.bonusXp - equippedStats.bonusXp,
                },
                {
                  label: 'Bonus Koin',
                  val: selectedStats.bonusCoins,
                  diff: selectedStats.bonusCoins - equippedStats.bonusCoins,
                },
                {
                  label: 'Ketelitian',
                  val: selectedStats.precision,
                  diff: selectedStats.precision - equippedStats.precision,
                },
                {
                  label: 'Ekstra Hati',
                  val: selectedStats.extraHearts,
                  diff: selectedStats.extraHearts - equippedStats.extraHearts,
                },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2"
                >
                  <p className="text-[11px] font-semibold text-slate-500">{stat.label}</p>
                  <div className="mt-0.5 flex items-baseline justify-between tabular-nums">
                    <span className="font-math text-sm font-extrabold text-slate-900">
                      +{stat.val}
                    </span>
                    {!isEquipped && stat.diff !== 0 && (
                      <span
                        className={`text-[11px] font-bold ${
                          stat.diff > 0 ? 'text-emerald-700' : 'text-rose-600'
                        }`}
                      >
                        {stat.diff > 0 ? `+${stat.diff}` : stat.diff}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {feedbackMsg && (
              <p className="text-xs font-extrabold text-emerald-700 flex items-center gap-1.5">
                <Sparkles className="h-4 w-4" />
                <span>{feedbackMsg}</span>
              </p>
            )}

            {/* Tombol Aksi (Beli / Pasang / Lepas / Upgrade / Jual) */}
            <div className="flex flex-wrap items-center gap-2.5 pt-1 border-t border-slate-100">
              {!isOwned ? (
                <button
                  type="button"
                  disabled={!canBuy}
                  onClick={() => {
                    audioEngine.playSfx('crystal');
                    onBuyGear(selectedItem);
                    triggerMessage(`${selectedItem.name} berhasil dibeli dan langsung tersedia di tas!`);
                  }}
                  className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-5 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-amber-400 disabled:bg-slate-200 disabled:text-slate-500 cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
                >
                  <Coins className="h-4 w-4" />
                  <span>
                    {crystalLocked
                      ? 'Terkunci oleh Kristal'
                      : progress.coins < selectedItem.price
                      ? `Butuh ${selectedItem.price} Koin`
                      : `Beli Item (${selectedItem.price} Koin)`}
                  </span>
                </button>
              ) : (
                <>
                  {isEquipped ? (
                    <button
                      type="button"
                      onClick={() => {
                        audioEngine.playSfx('click');
                        onUnequipSlot(selectedItem.slot);
                        triggerMessage(`${selectedItem.name} dilepas ke dalam tas.`);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-slate-100 px-4 py-2.5 text-xs font-extrabold text-slate-800 hover:bg-slate-200 cursor-pointer whitespace-nowrap"
                    >
                      <span>Lepas Item</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        audioEngine.playSfx('unlock');
                        onEquipGear(selectedItem);
                        triggerMessage(`${selectedItem.name} kini dipakai oleh ${hero.name}!`);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-extrabold text-white hover:bg-emerald-700 cursor-pointer whitespace-nowrap"
                    >
                      <ShieldCheck className="h-4 w-4" />
                      <span>Pasang ke Hero</span>
                    </button>
                  )}

                  <button
                    type="button"
                    disabled={!canUpgrade}
                    onClick={() => {
                      audioEngine.playSfx('crystal');
                      onUpgradeGear(selectedItem);
                      triggerMessage(`${selectedItem.name} ditingkatkan ke +${upgradeLevel + 1}!`);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 px-4 py-2.5 text-xs font-extrabold text-white hover:bg-sky-700 disabled:bg-slate-200 disabled:text-slate-500 cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
                  >
                    <ArrowUpCircle className="h-4 w-4" />
                    <span>
                      {upgradeLevel >= 3
                        ? 'Level Maks (+3)'
                        : `Upgrade (${upgradeCost} Koin)`}
                    </span>
                  </button>

                  {!isStarter && (
                    <button
                      type="button"
                      onClick={() => {
                        audioEngine.playSfx('click');
                        onSellGear(selectedItem);
                        triggerMessage(
                          `${selectedItem.name} dijual (+${Math.round(selectedItem.price * 0.5)} Koin).`
                        );
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-bold text-rose-700 hover:bg-rose-100 cursor-pointer whitespace-nowrap"
                    >
                      <span>Jual (+{Math.round(selectedItem.price * 0.5)} Koin)</span>
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
