import { del } from "@/lib/axios"
import { useMutation, useQueryClient } from "@tanstack/react-query"

export const useDisconnectGoogleDrive = () => {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: () => del('/integrations/google-drive'),
        onSuccess: async () => {
            await queryClient.invalidateQueries({ queryKey: ['drive-status'] })
            queryClient.removeQueries({ queryKey: ['drive-files'] })
        }
    })
}