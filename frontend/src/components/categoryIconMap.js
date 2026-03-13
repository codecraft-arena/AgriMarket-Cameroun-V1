/**
 * Category slug → Lucide icon mapping.
 * Centralised here so CategoryIcon.jsx stays clean.
 */
import {
  TreePine,
  Sprout,
  Wheat,
  Beef,
  Salad,
  CircleDot,
  Flame,
  Milk,
  ShoppingBasket,
} from 'lucide-react';

export const iconMap = {
  'arbres-fruitiers': TreePine,
  'semences':         Sprout,
  'provende':         Wheat,
  'betes-a-consommer': Beef,
  'legumes':          Salad,
  'tubercules':       CircleDot,
  'epices':           Flame,
  'produits-laitiers': Milk,
};

export { ShoppingBasket };
