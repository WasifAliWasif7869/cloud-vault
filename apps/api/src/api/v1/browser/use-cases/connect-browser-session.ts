import { createRbiSession } from "../../../../services/rbi-engine/index.js";
import type { ConnectBrowserParams } from "../browser.schema.js";

export const connectBrowserSession = async (offer: ConnectBrowserParams["sdp"]) => {
  return createRbiSession(offer);
};
