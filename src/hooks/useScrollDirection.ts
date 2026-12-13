import { useEffect, useState } from "react";

// Retorna true quando o cabeçalho deve aparecer
export function useHeaderVisible(threshold = 8) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    let lastY = window.scrollY;
    let ticking = false;

    const onScroll = () => {
      if (ticking) return;
      ticking = true;

      requestAnimationFrame(() => {
        const y = window.scrollY;

        if (y < 10) {
          setVisible(true); // no topo, sempre visível
          lastY = y;
        } else if (Math.abs(y - lastY) > threshold) {
          setVisible(y < lastY); // subindo = mostra, descendo = esconde
          lastY = y;
        }

        ticking = false;
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [threshold]);

  return visible;
}