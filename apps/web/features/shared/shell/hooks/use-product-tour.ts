import { useGetProfile } from "@/hooks/use-get-profile";
import { useFeatureFlags } from "@/hooks/use-public-settings";
import { useActivitiesOverlay } from "@/stores/use-activities-overlay";
import { useWindowsStore } from "@/stores/use-windows-store";
import { driver, type DriveStep } from "driver.js";
import { SHELL_APPS } from "../lib/apps";
import { getTourSteps, type TourStepData } from "../lib/tour-steps";
import { applyTourTheme, hideTourArrow, TOUR_OVERLAY } from "../lib/tour-theme";
import { useCompleteTour } from "./use-complete-tour";

const launchStepApp = (step: DriveStep | undefined) => {
  const appId = (step?.data as TourStepData | undefined)?.app;
  const app = SHELL_APPS.find(({ id }) => id === appId);
  if (!app) return;
  useWindowsStore.getState().openWindow({
    id: app.id,
    meta: { title: app.label, color: app.color },
    rect: app.rect,
  });
};

export const useProductTour = () => {
  const { data } = useGetProfile();
  const { mutate: completeTour } = useCompleteTour();
  const features = useFeatureFlags();
  const completed = Boolean(data?.user.tourCompletedAt);

  const start = () => {
    const openBefore = new Set(Object.keys(useWindowsStore.getState().byId));
    useActivitiesOverlay.getState().close();

    const tour = driver({
      steps: getTourSteps(features),
      ...TOUR_OVERLAY,
      showProgress: true,
      progressText: "{{current}} of {{total}}",
      nextBtnText: "Next",
      prevBtnText: "Back",
      doneBtnText: "Finish",
      overlayClickBehavior: "none",
      disableActiveInteraction: true,
      onPopoverRender: applyTourTheme,
      onPopoverPositioned: hideTourArrow,
      onNextClick: () => {
        launchStepApp(tour.getNextStep());
        tour.moveNext();
      },
      onPrevClick: () => {
        launchStepApp(tour.getPreviousStep());
        tour.movePrevious();
      },
      onDestroyed: () => {
        const { byId, closeWindow } = useWindowsStore.getState();
        Object.keys(byId)
          .filter((id) => !openBefore.has(id))
          .forEach(closeWindow);
        if (!completed) completeTour();
      },
    });

    tour.drive();
  };

  return { start, completed };
};
