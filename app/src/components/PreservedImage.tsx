import { useEffect, useRef, useState, type ImgHTMLAttributes } from "react";
import images from "../generated/images.json";
interface Derivatives {
  width: number;
  height: number;
  sources: { src: string; width: number; bytes: number }[];
}
/** Responsive build derivatives, with the original photograph/artwork as an honest fallback. */
export function PreservedImage({
  src = "",
  sizes,
  fetchPriority,
  loading,
  decoding = "async",
  width,
  height,
  onError,
  ...props
}: ImgHTMLAttributes<HTMLImageElement>) {
  const [originalOnly, setOriginalOnly] = useState(false);
  const ref = useRef<HTMLImageElement>(null);
  useEffect(() => {
    // A prerendered srcset can fail before hydration attaches onError.
    // Inspect the decoded image too, so that failure still restores the original.
    const img = ref.current;
    setOriginalOnly(!!img?.complete && img.naturalWidth === 0);
  }, [src]);
  const image = (images as Record<string, Derivatives>)[
    src.replace(/^\/Super-jewellers-web\//, "")
  ];
  const srcSet =
    !originalOnly && image
      ? image.sources.map((s) => `${s.src} ${s.width}w`).join(", ")
      : undefined;
  return (
    <img
      {...props}
      ref={ref}
      src={src}
      width={width || image?.width}
      height={height || image?.height}
      srcSet={srcSet}
      sizes={
        srcSet
          ? sizes ||
            (fetchPriority === "high"
              ? "100vw"
              : "(max-width: 680px) 90vw, 40vw")
          : undefined
      }
      fetchPriority={fetchPriority}
      loading={loading}
      decoding={decoding}
      onError={(e) => {
        if (srcSet) {
          setOriginalOnly(true);
          return;
        }
        onError?.(e);
      }}
    />
  );
}
