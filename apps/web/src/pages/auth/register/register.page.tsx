import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import axios from "axios";
import { Link } from "react-router-dom";
import { useRegisterMutation } from "../../../hooks/use-auth";
import {
    registerSchema,
    type RegisterFormValues,
} from "./register.schema";

import styles from "./register.module.scss";

interface ApiErrorResponse {
    message?: string;
}

export const RegisterPage = () => {
    const registerMutation = useRegisterMutation();

    const [successMessage, setSuccessMessage] = useState<string | null>(null);
    const [serverError, setServerError] = useState<string | null>(null);

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors, isSubmitting },
    } = useForm<RegisterFormValues>({
        resolver: zodResolver(registerSchema),
        defaultValues: {
            username: "",
            email: "",
            password: "",
            displayName: "",
        },
    });

    const onSubmit = async (values: RegisterFormValues) => {
        setSuccessMessage(null);
        setServerError(null);

        try {
            await registerMutation.mutateAsync(values);

            setSuccessMessage(
                "Your account has been created successfully. You can now sign in.",
            );

            reset();
        } catch (error) {
            if (axios.isAxiosError<ApiErrorResponse>(error)) {
                setServerError(
                    error.response?.data?.message ??
                    "Registration failed. Please try again.",
                );
            } else {
                setServerError("An unexpected error occurred.");
            }
        }
    };

    return (
        <main className={styles.page}>
            <section className={styles.card}>
                <header className={styles.header}>
                    <h1>Create an account</h1>
                    <p>Join Connectly and start connecting.</p>
                </header>

                <form
                    className={styles.form}
                    onSubmit={handleSubmit(onSubmit)}
                    noValidate
                >
                    <div className={styles.field}>
                        <label htmlFor="displayName">Display Name</label>
                        <input
                            id="displayName"
                            type="text"
                            placeholder="Enter your display name"
                            autoComplete="name"
                            {...register("displayName")}
                        />
                        {errors.displayName && (
                            <p className={styles.error}>
                                {errors.displayName.message}
                            </p>
                        )}
                    </div>

                    <div className={styles.field}>
                        <label htmlFor="username">Username</label>
                        <input
                            id="username"
                            type="text"
                            placeholder="Enter your username"
                            autoComplete="username"
                            {...register("username")}
                        />
                        {errors.username && (
                            <p className={styles.error}>
                                {errors.username.message}
                            </p>
                        )}
                    </div>

                    <div className={styles.field}>
                        <label htmlFor="email">Email</label>
                        <input
                            id="email"
                            type="email"
                            placeholder="Enter your email"
                            autoComplete="email"
                            {...register("email")}
                        />
                        {errors.email && (
                            <p className={styles.error}>
                                {errors.email.message}
                            </p>
                        )}
                    </div>

                    <div className={styles.field}>
                        <label htmlFor="password">Password</label>
                        <input
                            id="password"
                            type="password"
                            placeholder="Enter your password"
                            autoComplete="new-password"
                            {...register("password")}
                        />
                        {errors.password && (
                            <p className={styles.error}>
                                {errors.password.message}
                            </p>
                        )}
                    </div>

                    {serverError && (
                        <p className={styles.serverError}>{serverError}</p>
                    )}

                    {successMessage && (
                        <p className={styles.success}>{successMessage}</p>
                    )}

                    <button
                        type="submit"
                        className={styles.submitButton}
                        disabled={isSubmitting || registerMutation.isPending}
                    >
                        {registerMutation.isPending
                            ? "Creating account..."
                            : "Create Account"}
                    </button>
                </form>

                <footer className={styles.footer}>
                    Already have an account?{" "}
                    <Link to="/login">Sign in</Link>
                </footer>
            </section>
        </main>
    );
};