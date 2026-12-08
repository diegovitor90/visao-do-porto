import { DefaultSkeleton, MobileHomeSkeleton } from "./skeletons";

/** Mantido por compatibilidade. Prefira os esqueletos específicos de ./skeletons. */
export function PageSkeleton({ variant = "desktop" }: { variant?: "desktop" | "mobile" }) {
  return variant === "mobile" ? <MobileHomeSkeleton /> : <DefaultSkeleton />;
}
