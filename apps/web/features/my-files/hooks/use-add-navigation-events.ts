import { useRef } from "react";

export const useGetColumnCount = () => {
  const ref = useRef<HTMLElement>(null);

  const getCount = () => {
    if (!ref.current) return 1;
    return getComputedStyle(ref.current).gridTemplateColumns.split(" ").length;
  };

  return { ref, getCount };
};
