import {
  Zap,
  Droplets,
  HeartPulse,
  TrainFront,
  RadioTower,
  Siren,
  Fuel,
  Building2,
} from 'lucide-react';
import type { InfrastructureCategory } from '@/core/types';

export function CategoryIcon({
  category,
  className = 'h-4 w-4',
}: {
  category: InfrastructureCategory;
  className?: string;
}) {
  switch (category) {
    case 'electricity':
      return <Zap className={className} />;
    case 'water':
      return <Droplets className={className} />;
    case 'healthcare':
      return <HeartPulse className={className} />;
    case 'transport':
      return <TrainFront className={className} />;
    case 'communication':
      return <RadioTower className={className} />;
    case 'emergency':
      return <Siren className={className} />;
    case 'fuel':
      return <Fuel className={className} />;
    case 'municipal':
      return <Building2 className={className} />;
  }
}
