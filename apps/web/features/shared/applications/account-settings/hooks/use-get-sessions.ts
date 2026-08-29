import { get } from "@/lib/axios";
import { useQuery } from "@tanstack/react-query";

export interface SessionDeviceDetails {
  ip?: string | null;
  ua?: string | null;
  browser?: {
    name?: string | null;
    version?: string | null;
    major?: string | null;
  };
  os?: {
    name?: string | null;
    version?: string | null;
  };
  device?: {
    type?: string | null;
    vendor?: string | null;
    model?: string | null;
  };
  engine?: {
    name?: string | null;
    version?: string | null;
  };
  cpu?: {
    architecture?: string | null;
  };
}

export interface SessionGeo {
  city: string | null;
  region: string | null;
  country: string | null;
}

export interface UserSession {
  sessionId: string;
  isCurrentSession: boolean;
  createdAt: number;
  lastActivityAt: number;
  deviceDetails: SessionDeviceDetails;
  geo: SessionGeo | null;
}

export interface GetSessionsApiResponse extends BaseApiResponse {
  sessions: UserSession[];
}

export const useGetSessions = () => {
  return useQuery({
    queryKey: ["profile", "sessions"],
    queryFn: async () => {
      const response = await get<GetSessionsApiResponse>("/profile/sessions");
      return response.data;
    },
  });
};
