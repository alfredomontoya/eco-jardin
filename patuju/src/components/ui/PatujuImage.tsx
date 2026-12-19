import { cn } from '@/lib/utils';
import { useState } from 'react';

type Props = {
  src: string;
  alt: string;
  className?: string;
  imageClassName?: string;
  fit?: 'cover' | 'contain';
  fallbackLabel?: string;
  decorative?: boolean;
};

export default function PatujuImage({
  src,
  alt,
  className,
  imageClassName,
  fit = 'cover',
  fallbackLabel,
  decorative = false,
}: Props) {
  const [failed, setFailed] = useState(false);

  return (
    <div className={cn('relative overflow-hidden bg-[#F3F3F3]', className)}>
      {!failed ? (
        <img
          src={src}
          alt={decorative ? '' : alt}
          loading="lazy"
          onError={() => setFailed(true)}
          className={cn(
            'block h-full w-full',
            fit === 'contain' ? 'object-contain' : 'object-cover',
            imageClassName,
          )}
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#f7f8f6] to-[#e8efe2] p-3 text-center">
          <div>
            <div className="mx-auto mb-2 h-9 w-9 rounded-full bg-[#7AC143]/15 ring-1 ring-[#7AC143]/30" />
            {!decorative && (
              <>
                <p className="text-xs font-medium text-[#4D4D4D]">{fallbackLabel ?? alt}</p>
                <p className="mt-1 text-[10px] text-[#7a7a7a]">Imagen pendiente</p>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
