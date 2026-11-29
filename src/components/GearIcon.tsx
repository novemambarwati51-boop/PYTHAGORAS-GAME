import React from 'react';
import { Crown, Shield, Sparkles, Sword, Wand2, Compass, BookOpen } from 'lucide-react';
import { GearItem } from '../types/game';
import { GEAR_RARITY_LABELS } from '../data/gear';

interface GearIconProps {
  item: GearItem;
  size?: 'sm' | 'md' | 'lg';
}

export const GearIcon: React.FC<GearIconProps> = ({ item, size = 'md' }) => {
  const rarityStyle = GEAR_RARITY_LABELS[item.rarity];
  const dim =
    size === 'sm' ? 'h-10 w-10' : size === 'lg' ? 'h-16 w-16' : 'h-12 w-12';
  const iconDim =
    size === 'sm' ? 'h-5 w-5' : size === 'lg' ? 'h-8 w-8' : 'h-6 w-6';

  const bgGradient =
    item.rarity === 'legendary'
      ? 'from-amber-200 via-yellow-100 to-amber-300 text-amber-900 border-amber-500'
      : item.rarity === 'epic'
      ? 'from-purple-200 via-violet-100 to-purple-300 text-purple-900 border-purple-400'
      : item.rarity === 'rare'
      ? 'from-sky-200 via-cyan-100 to-sky-300 text-sky-900 border-sky-400'
      : 'from-stone-200 via-amber-50 to-stone-300 text-stone-800 border-stone-400';

  const renderGlyph = () => {
    if (item.id.includes('staff') || item.id.includes('scepter')) {
      return <Wand2 className={iconDim} />;
    }
    if (item.id.includes('blade')) {
      return <Sword className={iconDim} />;
    }
    if (item.id.includes('compass')) {
      return <Compass className={iconDim} />;
    }
    if (item.id.includes('tome')) {
      return <BookOpen className={iconDim} />;
    }
    if (item.slot === 'helm') {
      return <Crown className={iconDim} />;
    }
    if (item.slot === 'armor' || item.slot === 'artifact') {
      return <Shield className={iconDim} />;
    }
    return <Sparkles className={iconDim} />;
  };

  return (
    <div
      className={`relative flex shrink-0 items-center justify-center rounded-xl border-2 bg-gradient-to-br shadow-inner ${dim} ${bgGradient}`}
      title={`${item.name} (${rarityStyle.label})`}
    >
      {renderGlyph()}
    </div>
  );
};
