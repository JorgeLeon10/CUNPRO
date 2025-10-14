import { useEffect, useState } from "react";
export function useSpotlight() {
  const [pos, setPos] = useState({ x: 0, y: 0 });
  useEffect(() => {
    const h = (e: MouseEvent) => setPos({ x: e.clientX, y: e.clientY });
    window.addEventListener("mousemove", h);
    return () => window.removeEventListener("mousemove", h);
  }, []);
  const bg = `radial-gradient(500px at ${pos.x}px ${pos.y}px, rgba(34,211,238,0.12), transparent 70%)`;
  return { style: { background: bg } as React.CSSProperties };
}
