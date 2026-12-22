import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import axios from "axios";

import {
    profileSchema,
    type ProfileFormValues,
} from "./profile.schema";

import {
    useUpdateUserProfileMutation,
    useUserProfileQuery,
} from "../../hooks/use-user";

import styles from "./profile.module.scss";

export const ProfilePage = () => {
    const {
        data: profile,
        isLoading,
        isError,
        refetch,
    } = useUserProfileQuery();

    const updateProfileMutation = useUpdateUserProfileMutation();

    const [successMessage, setSuccessMessage] = useState("");

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors, isDirty },
    } = useForm<
        ProfileFormValues,
        unknown,
        ProfileFormValues
    >({
        resolver: zodResolver(profileSchema),
        defaultValues: {
            displayName: "",
            avatar: "",
        },
    });

    useEffect(() => {
        if (profile) {
            reset({
                displayName: profile.displayName,
                avatar: profile.avatar ?? "",
            });
        }
    }, [profile, reset]);

    const onSubmit = async (values: ProfileFormValues) => {
        setSuccessMessage("");

        try {
            await updateProfileMutation.mutateAsync({
                displayName: values.displayName,
                avatar: values.avatar || null,
            });

            setSuccessMessage("Profile updated successfully.");
        } catch {
            // API error is displayed below.
        }
    };

    const getErrorMessage = () => {
        const error = updateProfileMutation.error;

        if (axios.isAxiosError(error)) {
            return (
                error.response?.data?.message ??
                "Unable to update profile. Please try again."
            );
        }

        return "Something went wrong. Please try again.";
    };

    if (isLoading) {
        return (
            <div className={styles.page}>
                <p className={styles.status}>Loading profile...</p>
            </div>
        );
    }

    if (isError || !profile) {
        return (
            <div className={styles.page}>
                <div className={styles.status}>
                    <p>Unable to load your profile.</p>
                    <button type="button" onClick={() => refetch()}>
                        Try again
                    </button>
                </div>
            </div>
        );
    }

    return (
        <main className={styles.page}>
            <section className={styles.card}>
                <div className={styles.header}>
                    <h1>My Profile</h1>
                    <p>Manage your personal information.</p>
                </div>

                <div className={styles.avatarSection}>
                    {profile.avatar ? (
                        <img
                            src={profile.avatar}
                            alt="Profile avatar"
                            className={styles.avatar}
                        />
                    ) : (
                        <div className={styles.avatarPlaceholder}>
                            {profile.displayName.charAt(0).toUpperCase()}
                        </div>
                    )}

                    <div className={styles.avatarInfo}>
                        <strong>{profile.displayName}</strong>
                        <span>@{profile.username}</span>
                    </div>
                </div>

                <form
                    className={styles.form}
                    onSubmit={handleSubmit(onSubmit)}
                >
                    <div className={styles.field}>
                        <label htmlFor="displayName">Display name</label>

                        <input
                            id="displayName"
                            type="text"
                            placeholder="Enter your display name"
                            {...register("displayName")}
                        />

                        {errors.displayName && (
                            <span className={styles.fieldError}>
                                {errors.displayName.message}
                            </span>
                        )}
                    </div>

                    <div className={styles.field}>
                        <label htmlFor="username">Username</label>

                        <input
                            id="username"
                            type="text"
                            value={profile.username}
                            disabled
                        />

                        <span className={styles.helperText}>
                            Username cannot be changed.
                        </span>
                    </div>

                    <div className={styles.field}>
                        <label htmlFor="email">Email</label>

                        <input
                            id="email"
                            type="email"
                            value={profile.email}
                            disabled
                        />
                    </div>

                    <div className={styles.field}>
                        <label htmlFor="avatar">Avatar URL</label>

                        <input
                            id="avatar"
                            type="url"
                            placeholder="https://example.com/avatar.png"
                            {...register("avatar")}
                        />

                        {errors.avatar && (
                            <span className={styles.fieldError}>
                                {errors.avatar.message}
                            </span>
                        )}

                        <span className={styles.helperText}>
                            Leave empty to remove your avatar.
                        </span>
                    </div>

                    {updateProfileMutation.isError && (
                        <p className={styles.errorMessage}>
                            {getErrorMessage()}
                        </p>
                    )}

                    {successMessage && (
                        <p className={styles.successMessage}>
                            {successMessage}
                        </p>
                    )}

                    <div className={styles.actions}>
                        <button
                            type="button"
                            className={styles.cancelButton}
                            disabled={!isDirty || updateProfileMutation.isPending}
                            onClick={() =>
                                reset({
                                    displayName: profile.displayName,
                                    avatar: profile.avatar ?? "",
                                })
                            }
                        >
                            Reset
                        </button>

                        <button
                            type="submit"
                            className={styles.saveButton}
                            disabled={!isDirty || updateProfileMutation.isPending}
                        >
                            {updateProfileMutation.isPending
                                ? "Saving..."
                                : "Save changes"}
                        </button>
                    </div>
                </form>
            </section>
        </main>
    );
};