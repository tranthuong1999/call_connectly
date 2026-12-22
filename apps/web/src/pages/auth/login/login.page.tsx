
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";

import { useLoginMutation } from "../../../hooks/use-auth";
import {
    loginSchema,
    type LoginFormValues,
} from "./login.schema";

import styles from "./login.module.scss";

interface ApiErrorResponse {
    success: boolean;
    message: string;
}

export const LoginPage = () => {
    const navigate = useNavigate();
    const loginMutation = useLoginMutation();

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm<LoginFormValues>({
        resolver: zodResolver(loginSchema),
        defaultValues: {
            identifier: "",
            password: "",
        },
    });

    const onSubmit = async (values: LoginFormValues) => {
        try {
            await loginMutation.mutateAsync(values);
            navigate("/", { replace: true });
        } catch (error) {
            if (axios.isAxiosError<ApiErrorResponse>(error)) {
                return;
            }
        }
    };

    const apiError = loginMutation.error;
    const errorMessage = axios.isAxiosError<ApiErrorResponse>(apiError)
        ? apiError.response?.data?.message ?? "Unable to sign in. Please try again."
        : apiError
            ? "Unable to sign in. Please try again."
            : null;

    return (
        <main className={styles.page}>
            <section className={styles.card}>
                <header className={styles.header}>
                    <h1>Welcome back</h1>
                    <p>Sign in to continue to Connectly</p>
                </header>

                <form className={styles.form} onSubmit={handleSubmit(onSubmit)}>
                    <div className={styles.field}>
                        <label htmlFor="identifier">Email or Username</label>
                        <input
                            id="identifier"
                            type="text"
                            placeholder="Enter your email or username"
                            autoComplete="username"
                            {...register("identifier")}
                        />
                        {errors.identifier && (
                            <span className={styles.error}>
                                {errors.identifier.message}
                            </span>
                        )}
                    </div>

                    <div className={styles.field}>
                        <label htmlFor="password">Password</label>
                        <input
                            id="password"
                            type="password"
                            placeholder="Enter your password"
                            autoComplete="current-password"
                            {...register("password")}
                        />
                        {errors.password && (
                            <span className={styles.error}>
                                {errors.password.message}
                            </span>
                        )}
                    </div>

                    {errorMessage && (
                        <p className={styles.apiError}>{errorMessage}</p>
                    )}

                    <button
                        type="submit"
                        disabled={isSubmitting || loginMutation.isPending}
                    >
                        {loginMutation.isPending ? "Signing in..." : "Sign in"}
                    </button>
                </form>

                <footer className={styles.footer}>
                    <span>Don't have an account?</span>
                    <Link to="/register">Create account</Link>
                </footer>
            </section>
        </main>
    );
};
