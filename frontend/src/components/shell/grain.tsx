/** Textura de grão da página (skill §4.1). Fica atrás de tudo, 25% de opacidade. */
export function Grain() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0"
      style={{ backgroundImage: "url(/textures/grain.png)", backgroundRepeat: "repeat", opacity: 0.25 }}
    />
  );
}
