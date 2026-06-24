import { Route } from "next";
import { create } from "zustand";

interface NavigationStack {
  stack: Route[];
  currentIndex: number;
  goForward: () => void;
  goBack: () => void;
  pushPath: (path: Route, searchParams?: string) => void;
}

let isNavigationViaButtons = false;

export const useNavigationStack = create<NavigationStack>((set, get) => {
  return {
    stack: [],
    currentIndex: -1,
    isNavigationViaButton: false,
    pushPath: (route, searchParams) => {
      const { stack, currentIndex, goBack, goForward } = get();
      if (isNavigationViaButtons) {
        return (isNavigationViaButtons = false);
      }
      const newPath = (
        searchParams ? `${route}?${searchParams}` : route
      ) as Route;
      const prevItem = stack[currentIndex - 1];
      const currentItemPath = stack[currentIndex]?.split?.("?")?.[0];
      const nextItem = stack[currentIndex + 1];
      debugger;
      if (newPath === currentItemPath) {
        return;
      } else if (newPath === prevItem) {
        return goBack();
      } else if (newPath === nextItem) {
        return goForward();
      } else if (currentItemPath === route) {
        set(() => {
          const updatedStack = [...stack];
          updatedStack[currentIndex] = newPath;
          return { stack: updatedStack };
        });
        return;
      }
      const newStack = stack.slice(0, currentIndex + 1);
      set(() => ({
        stack: [...newStack, newPath],
        currentIndex: currentIndex + 1,
      }));
    },
    goForward: () => {
      isNavigationViaButtons = true;
      set((state) => ({
        currentIndex: Math.min(state.stack.length - 1, state.currentIndex + 1),
      }));
    },
    goBack: () => {
      isNavigationViaButtons = true;
      set((state) => ({ currentIndex: Math.max(0, state.currentIndex - 1) }));
    },
  };
});
