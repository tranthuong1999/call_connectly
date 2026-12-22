import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { queryKeys } from "../lib/query-keys";
import {
    getUserProfile,
    updateUserProfile,
} from "../services/user.service";
import type { UpdateProfilePayload } from "../types/user.types";

export const useUserProfileQuery = () => {
    return useQuery({
        queryKey: queryKeys.users.profile,
        queryFn: getUserProfile,
        staleTime: 5 * 60 * 1000,
    });
};

export const useUpdateUserProfileMutation = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (payload: UpdateProfilePayload) =>
            updateUserProfile(payload),

        onSuccess: (profile) => {
            queryClient.setQueryData(queryKeys.users.profile, profile);
            queryClient.setQueryData(queryKeys.auth.me, profile);
        },
    });
};
/*
3. Hiểu luồng hoạt động
- useUserProfileQuery: lấy thông tin profile và lưu vào Query Cache.
- useUpdateUserProfileMutation: gửi yêu cầu cập nhật profile.
- setQueryData: cập nhật đồng thời hai cache để dữ liệu người dùng không bị lệch giữa Auth và Profile.
*/ 