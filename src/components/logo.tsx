import { Leaf } from 'lucide-react';
import { cn } from '@/lib/utils';

type LogoProps = {
  className?: string;
};

export function Logo({ className }: LogoProps) {
  return (
    <div className={cn('flex items-center gap-2', className)}>
      <Leaf className="h-6 w-6 text-primary" />
      <span className="text-xl font-bold text-primary">CropVue</span>
    </div>
  );
}
