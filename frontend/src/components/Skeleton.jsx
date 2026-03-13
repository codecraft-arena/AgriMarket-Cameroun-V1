import { useMemo } from 'react';
import './Skeleton.css';

/**
 * Skeleton loading placeholder — replaces plain spinners.
 * Usage:
 *   <Skeleton width="100%" height={200} radius={12} />
 *   <ProductCardSkeleton />
 *   <PlantGrowthLoader />
 */
export function Skeleton({ width = '100%', height = 20, radius = 8, className = '' }) {
  return (
    <div
      className={`skeleton ${className}`}
      style={{ width, height, borderRadius: radius }}
      aria-hidden="true"
    />
  );
}

/** Animated growing plant loader */
export function PlantGrowthLoader({ text = 'Chargement en cours...' }) {
  return (
    <div className="plant-loader" aria-label="Chargement">
      <div className="plant-scene">
        {/* Soil */}
        <div className="plant-soil" />
        {/* Stem */}
        <div className="plant-stem">
          <div className="plant-stem-inner" />
        </div>
        {/* Leaves */}
        <div className="plant-leaf plant-leaf-left" />
        <div className="plant-leaf plant-leaf-right" />
        {/* Top bud / flower */}
        <div className="plant-bud">
          <div className="plant-bud-inner" />
        </div>
        {/* Sun rays */}
        <div className="plant-sun">
          <div className="plant-sun-core" />
          <div className="plant-sun-ray" />
          <div className="plant-sun-ray" />
          <div className="plant-sun-ray" />
          <div className="plant-sun-ray" />
        </div>
      </div>
      <p className="plant-loader-text">{text}</p>
    </div>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="skeleton-card" aria-hidden="true">
      <Skeleton height={180} radius={0} className="skeleton-card-img" />
      <div className="skeleton-card-body">
        <Skeleton width="75%" height={16} radius={6} />
        <Skeleton width="50%" height={12} radius={6} />
        <div className="skeleton-card-footer">
          <Skeleton width="40%" height={18} radius={6} />
          <Skeleton width={36} height={36} radius={8} />
        </div>
      </div>
    </div>
  );
}

export function ProductGridSkeleton({ count = 8 }) {
  return (
    <div className="skeleton-grid-wrap">
      <PlantGrowthLoader />
      <div className="grid grid-4 skeleton-grid skeleton-grid-faded">
        {Array.from({ length: count }).map((_, i) => (
          <ProductCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}

export function CategoryChipSkeleton({ count = 8 }) {
  const widths = useMemo(
    () => Array.from({ length: count }, (_, i) => 120 + ((i * 37) % 60)),
    [count],
  );
  return (
    <div className="skeleton-chips">
      {widths.map((w, i) => (
        <Skeleton key={i} width={w} height={40} radius={999} />
      ))}
    </div>
  );
}
