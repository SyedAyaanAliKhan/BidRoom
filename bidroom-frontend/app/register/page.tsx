
"use client";

import { useState } from "react";
import Link from "next/link";
import api from "@/lib/axios";

export default function RegisterPage() {

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        setError("");
        setSuccess("");

        if (password !== confirmPassword) {
            setError("Passwords do not match");
            return;
        }

        try {
            setLoading(true);

            await api.post("/users/", {
                name,
                email,
                password
            });

            setSuccess("Account created successfully. You can now log in.");

            setName("");
            setEmail("");
            setPassword("");
            setConfirmPassword("");

        } catch (err: any) {

            if (err.response?.status === 409) {
                setError("An account with this email already exists.");
            } else {
                setError(err.response?.data?.detail || "Registration failed. Please try again.");
            }

        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="auth-page">

            <nav className="auth-nav">
                <Link href="/" className="auth-logo">
                    Bid<span>Room</span>
                </Link>

                <Link href="/login" className="auth-nav-link">
                    Sign in
                </Link>
            </nav>

            <section className="auth-container">

                <div className="auth-hero">
                    <p className="auth-eyebrow">YOUR NEXT BIG WIN STARTS HERE</p>

                    <h1>
                        Don't just watch.
                        <br />
                        <span>Get in the room.</span>
                    </h1>

                    <p className="auth-description">
                        Create your account and discover a new way to compete,
                        bid, and win the items you want.
                    </p>
                </div>

                <div className="auth-card">

                    <div className="auth-card-heading">
                        <h2>Create account</h2>
                        <p>Enter your details to get started.</p>
                    </div>

                    <form onSubmit={handleSubmit}>

                        <div className="auth-field">
                            <label>Full name</label>
                            <input
                                type="text"
                                placeholder="Your full name"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                required
                            />
                        </div>

                        <div className="auth-field">
                            <label>Email address</label>
                            <input
                                type="email"
                                placeholder="you@example.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>

                        <div className="auth-field">
                            <label>Password</label>
                            <input
                                type={showPassword ? "text" : "password"}
                                placeholder="Create a password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                        </div>

                        <div className="auth-field">
                            <label>Confirm password</label>
                            <input
                                type={showPassword ? "text" : "password"}
                                placeholder="Re-enter your password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                required
                            />
                        </div>

                        <label className="register-password-toggle">
                            <input
                                type="checkbox"
                                checked={showPassword}
                                onChange={(e) => setShowPassword(e.target.checked)}
                            />
                            Show passwords
                        </label>

                        {error && (
                            <p className="auth-error">{error}</p>
                        )}

                        {success && (
                            <p className="auth-success">{success}</p>
                        )}

                        <button
                            type="submit"
                            className="auth-submit"
                            disabled={loading}
                        >
                            {loading ? "Creating account..." : "Create account"}
                        </button>

                    </form>

                    <div className="register-prompt">
                        Already have an account?
                        <Link href="/login">Sign in</Link>
                    </div>

                </div>

            </section>

        </main>
    );
}
