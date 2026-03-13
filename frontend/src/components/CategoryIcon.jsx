/**
 * Maps category slugs to Lucide icon components.
 * Eliminates emoji usage in the UI (UX Pro Max rule: no-emoji-icons).
 */
import { iconMap, ShoppingBasket } from './categoryIconMap';

/**
 * Returns a Lucide React icon component for a given category slug.
 * Falls back to ShoppingBasket if slug is unknown.
 *
 * @param {string} slug - Category slug (e.g. "arbres-fruitiers")
 * @param {number} size - Icon size in px (default 18)
 * @returns {JSX.Element}
 */
export default function CategoryIcon({ slug, size = 18, ...props }) {
  const Icon = iconMap[slug] || ShoppingBasket;
  return <Icon size={size} {...props} />;
}
