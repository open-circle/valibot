import { component$, type PropsOf } from '@qwik.dev/core';

type ImageProps = Omit<PropsOf<'img'>, 'src' | 'width' | 'height'> & {
  src: { src: string; width: number; height: number };
};

/**
 * Image of a `?meta` import with its intrinsic size, loaded lazily.
 */
export const Image = component$<ImageProps>(({ src, ...props }) => (
  <img
    decoding="async"
    loading="lazy"
    {...props}
    src={src.src}
    width={src.width}
    height={src.height}
  />
));
