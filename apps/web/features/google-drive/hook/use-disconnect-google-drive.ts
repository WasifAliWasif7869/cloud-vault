import { del } from "@/lib/axios"
import { useMutation } from "@tanstack/react-query"

export const useDisconnectGoogleDrive = () => {
    return useMutation({
        mutationFn: () => del('/integrations/google-drive'),

    })
}