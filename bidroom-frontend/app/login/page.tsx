
"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/axios";

export default function LoginPage() {

    const router = useRouter();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        setError("");
        setLoading(true);

        const formData = new URLSearchParams();

        formData.append("username", email);
        formData.append("password", password);

        try {

            const response = await api.post("/login/", formData);

            const token = response.data.access_token;

            sessionStorage.setItem("access_token", token);

            router.push("/");

        } catch (error) {

            setError("Invalid email or password. Please try again.");

        } finally {

            setLoading(false);

        }
    };

    return (
        <main className="login-page">

            <nav className="login-navbar">
                <div className="login-logo">
                    BID<span>ROOM</span>
                </div>

                <div className="login-nav-label">
                    PRIVATE AUCTION PLATFORM
                </div>
            </nav>

            <section className="login-container">

                <div className="login-intro">

                    <span className="login-eyebrow">
                        YOUR NEXT GREAT FIND STARTS HERE
                    </span>

                    <h1>
                        The room is
                        <br />
                        <span>waiting for you.</span>
                    </h1>

                    <p>
                        Enter the room. Discover exclusive items.
                        Compete for what you want.
                    </p>

                    <div className="login-decoration">
                        <div className="decoration-line"></div>
                        <span>DISCOVER · COMPETE · WIN</span>
                    </div>

                </div>

                <div className="login-card">

                    <div className="login-card-header">
                        <span className="login-card-eyebrow">
                            MEMBER ACCESS
                        </span>

                        <h2>Welcome back.</h2>

                        <p>Sign in to continue to BidRoom.</p>
                    </div>

                    <form onSubmit={handleSubmit}>

                        <div className="login-field">

                            <label htmlFor="email">
                                EMAIL ADDRESS
                            </label>

                            <input
                                id="email"
                                type="email"
                                placeholder="you@example.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />

                        </div>

                        <div className="login-field">

                            <label htmlFor="password">
                                PASSWORD
                            </label>

                            <div className="password-wrapper">

                                <input
                                    id="password"
                                    type={showPassword ? "text" : "password"}
                                    placeholder="Enter your password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                />

                                <button
                                    type="button"
                                    className="password-toggle"
                                    onClick={() => setShowPassword(!showPassword)}
                                >
                                    {showPassword ? "HIDE" : "SHOW"}
                                </button>

                            </div>

                        </div>

                        {error && (
                            <p className="login-error">
                                {error}
                            </p>
                        )}

                        <button
                            type="submit"
                            className="login-submit"
                            disabled={loading}
                        >
                            {loading ? "SIGNING IN..." : "ENTER BIDROOM"}
                            <span>→</span>
                        </button>

                    </form>

                    <div className="register-prompt">
                    Don't have an account?
                    <a href="/register">Create account</a>
                    </div>

                    <div className="login-card-footer">
                        <span>SECURE MEMBER AUTHENTICATION</span>
                        <span>JWT PROTECTED</span>
                    </div>

                </div>

            </section>

            <footer className="login-footer">
                <span>© 2026 BIDROOM</span>
                <span>THE ART OF THE AUCTION.</span>
            </footer>

        </main>
    );
}
