import { Route } from "next";
import { create } from "zustand";

interface NavigationStack {
  stack: Route[];
  currentIndex: number;
  setCurrentIndex: (index: number) => void;
  pushPath: (url: Route) => void;
}

export const useNavigationStack = create<NavigationStack>((set, get) => {
  return {
    stack: [],
    currentIndex: -1,
    setCurrentIndex: (index) => {
      set((state) => ({
        currentIndex: Math.min(Math.max(index, 0), state.stack.length - 1),
      }));
    },
    pushPath: (url) => {
      const { stack, currentIndex } = get();
      const currentItem = stack[currentIndex];

      if (url === currentItem) {
        return;
      }
      if (url === stack[currentIndex - 1]) {
        set({ currentIndex: currentIndex - 1 });
        return;
      }
      if (url === stack[currentIndex + 1]) {
        set({ currentIndex: currentIndex + 1 });
        return;
      }
      if (currentItem?.split("?")[0] === url.split("?")[0]) {
        const updatedStack = [...stack];
        updatedStack[currentIndex] = url;
        set({ stack: updatedStack });
        return;
      }
      set({
        stack: [...stack.slice(0, currentIndex + 1), url],
        currentIndex: currentIndex + 1,
      });
    },
  };
});
