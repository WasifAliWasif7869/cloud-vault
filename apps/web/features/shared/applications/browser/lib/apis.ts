import { post } from "@/lib/axios";

interface ConnectBrowserApiResponse extends BaseApiResponse {
  sdp: RTCSessionDescriptionInit;
}

export const connectBrowserSession = async (sdp: RTCSessionDescriptionInit) => {
  return (await post<ConnectBrowserApiResponse>("/browser/connect", { sdp }))
    .data.sdp;
};
