import { useEffect, useRef } from 'react';

export function useEscToClose(onClose) {
  const ref = useRef(onClose);
  useEffect(() => { ref.current = onClose; });

  useEffect(() => {
    const handle = (e) => { if (e.key === 'Escape') ref.current?.(); };
    document.addEventListener('keydown', handle);
    return () => document.removeEventListener('keydown', handle);
  }, []);
}
