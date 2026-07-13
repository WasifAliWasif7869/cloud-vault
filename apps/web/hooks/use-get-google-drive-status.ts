import { get } from "@/lib/axios"
import { keepPreviousData, useQuery } from "@tanstack/react-query"

export const useGetGoogleDriveStatus = () => {
    return useQuery({
        queryKey: ['drive-status'],
        queryFn: () => get<BaseApiResponse & { driveStatus: boolean; driveId: string | null }>('/integrations/google-drive-status'),
        placeholderData: keepPreviousData
    })
}