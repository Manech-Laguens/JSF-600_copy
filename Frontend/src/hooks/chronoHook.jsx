// le chrono  pour calculer le temps d'action de l user.

import { useState, useRef } from "react";

export function useChrono() {
  const [temps, setTemps] = useState(0);
  const timerRef = useRef(null);

  const startChrono = () => {
    // on evite deux chrono sinon ça va etre ... compliqué
    if (timerRef.current) return;
    const debut = Date.now() - temps;
    timerRef.current = setInterval(() => {
      setTemps(Date.now() - debut);
    }, 100);
  };

  const stopChrono = () => {
    clearInterval(timerRef.current);
    timerRef.current = null;
  };

  return { temps, startChrono, stopChrono };
}
