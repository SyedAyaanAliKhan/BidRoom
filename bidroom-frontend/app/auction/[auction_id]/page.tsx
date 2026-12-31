
"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState, useRef, Suspense } from "react";

type AuctionState = {
    status: string;
    current_bid: number;
    ends_at: string;
};

type AuctionResult = {
    winner_id: number | null;
    winner_name: string | null;
    final_bid: number;
};

function AuctionRoomContent() {

    const params = useParams();
    const router = useRouter();

    const auction_id = params.auction_id;

    const socketRef = useRef<WebSocket | null>(null);

    const [connectionStatus, setConnectionStatus] = useState("Connecting...");
    const [auctionState, setAuctionState] = useState<AuctionState | null>(null);
    const [auctionError, setAuctionError] = useState("");
    const [auctionResult, setAuctionResult] = useState<AuctionResult | null>(null);

    const [bidAmount, setBidAmount] = useState("");
    const [bidMessage, setBidMessage] = useState("");

    const [timeRemaining, setTimeRemaining] = useState(0);

    useEffect(() => {

        const token = sessionStorage.getItem("access_token");

        if (!token) {
            router.replace("/login");
            return;
        }

        const socket = new WebSocket(
        `${process.env.NEXT_PUBLIC_WS_URL}/websocket/${auction_id}`
        
    );

        socketRef.current = socket;

        socket.onopen = () => {
            console.log("WebSocket connected!");

            socket.send(JSON.stringify({
                token: token
            }));

            setConnectionStatus("Connected");
        };

        socket.onmessage = (event) => {

            const message = JSON.parse(event.data);

            console.log("Server message:", message);

            if (message.type === "auction_state") {

                setAuctionState({
                    status: message.status,
                    current_bid: message.current_bid,
                    ends_at: message.ends_at
                });

            } else if (message.type === "auction_started") {

                setAuctionState((previousState) => ({
                    status: "active",
                    current_bid: previousState?.current_bid ?? 0,
                    ends_at: message.ends_at
                }));

                setBidMessage("");

            } else if (message.type === "auction_error") {

                setAuctionError(message.message);

            } else if (message.type === "bid_accepted") {

                setAuctionState((previousState) => previousState ? ({
                    ...previousState,
                    current_bid: message.amount
                }) : null);

                setBidMessage("Bid accepted!");

            } else if (message.type === "bid_rejected") {

                setBidMessage(message.message);

            } else if (message.type === "auction_finished") {

                setAuctionResult({
                    winner_id: message.winner_id,
                    winner_name: message.winner_name,
                    final_bid: message.final_bid
                });

                setAuctionState((previousState) => previousState ? ({
                    ...previousState,
                    status: "finished",
                    current_bid: message.final_bid
                }) : null);

            }
        };

        socket.onerror = () => {
            console.log("WebSocket connection error");
            setConnectionStatus("Connection error");
        };

        socket.onclose = () => {
            console.log("WebSocket disconnected");
            setConnectionStatus("Disconnected");
        };

        return () => {
            socket.close();
            socketRef.current = null;
        };

    }, [auction_id, router]);

    // Countdown timer

    useEffect(() => {

        if (auctionState?.status !== "active" || !auctionState.ends_at) {
            setTimeRemaining(0);
            return;
        }

        const updateTimer = () => {

            const endTime = new Date(auctionState.ends_at).getTime();
            const currentTime = Date.now();

            const remaining = Math.max(
                0,
                Math.ceil((endTime - currentTime) / 1000)
            );

            setTimeRemaining(remaining);

        };

        updateTimer();

        const timer = setInterval(updateTimer, 1000);

        return () => clearInterval(timer);

    }, [auctionState?.status, auctionState?.ends_at]);

    const placeBid = () => {

        const amount = Number(bidAmount.replace(/,/g, ""));

        if (!bidAmount.trim() || !Number.isSafeInteger(amount) || amount <= 0) {
            setBidMessage("Enter a valid bid amount.");
            return;
        }

        if (socketRef.current?.readyState !== WebSocket.OPEN) {
            setBidMessage("WebSocket is not connected.");
            return;
        }

        socketRef.current.send(JSON.stringify({
            type: "bid",
            amount: amount
        }));

        setBidAmount("");
        setBidMessage("Submitting your bid...");

    };

    const handleBidChange = (value: string) => {

        const numericValue = value.replace(/[^0-9]/g, "");

        if (!numericValue) {
            setBidAmount("");
            return;
        }

        const formattedValue = Number(numericValue).toLocaleString("en-IN");

        setBidAmount(formattedValue);

    };

    const formatTime = (seconds: number) => {

        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;

        return `${String(minutes).padStart(2, "0")}:${String(remainingSeconds).padStart(2, "0")}`;

    };

    return (
        <main className="auction-room-page">

            <nav className="auction-room-navbar">
                <div className="logo">BIDROOM<span>.</span></div>

                <button
                    className="auction-room-back"
                    onClick={() => router.push("/")}
                >
                    ← BACK TO GARAGE
                </button>
            </nav>

            <section className="auction-room-content">

                <p className="auction-room-eyebrow">
                    BIDROOM LIVE AUCTIONS
                </p>

                <h1>Auction Room</h1>

                <p className="auction-room-description">
                    Auction #{auction_id} · Connection: {connectionStatus}
                </p>

                <div className="auction-room-card">

                    {auctionError ? (
                        <div className="auction-room-error">
                            {auctionError}
                        </div>
                    ) : auctionResult ? (
                        <>
                            <p className="auction-room-status">
                                AUCTION FINISHED
                            </p>

                            {auctionResult.winner_id !== null ? (
                                <>
                                    <h2>WE HAVE A WINNER!</h2>

                                    <div className="auction-room-price">
                                        <span>WINNER</span>
                                        <h2>{auctionResult.winner_name ?? "Winner"}</h2>
                                    </div>

                                    <div className="auction-room-price">
                                        <span>WINNING BID</span>
                                        <h2>
                                            ₹{auctionResult.final_bid.toLocaleString("en-IN")}
                                        </h2>
                                    </div>
                                </>
                            ) : (
                                <>
                                    <h2>No bids were placed.</h2>

                                    <div className="auction-room-price">
                                        <span>STARTING PRICE</span>
                                        <h2>
                                            ₹{auctionResult.final_bid.toLocaleString("en-IN")}
                                        </h2>
                                    </div>
                                </>
                            )}

                            <button
                                className="join-button"
                                onClick={() => router.push("/")}
                            >
                                BACK TO GARAGE →
                            </button>
                        </>
                    ) : !auctionState ? (
                        <>
                            <p className="auction-room-status">
                                CONNECTING TO AUCTION
                            </p>

                            <p className="auction-room-description">
                                Preparing your auction room...
                            </p>
                        </>
                    ) : auctionState.status === "waiting" ? (
                        <>
                            <p className="auction-room-status">
                                MATCHMAKING IN PROGRESS
                            </p>

                            <h2>Waiting for player 2</h2>

                            <p className="auction-room-description">
                                Another player needs to join before the auction can begin.
                            </p>

                            <div className="auction-room-loader">
                                <section className="bidroom-dots-container">
                                    <div className="bidroom-dot"></div>
                                    <div className="bidroom-dot"></div>
                                    <div className="bidroom-dot"></div>
                                    <div className="bidroom-dot"></div>
                                    <div className="bidroom-dot"></div>
                                </section>
                            </div>

                            <div className="auction-room-player-slots">

                                <div className="auction-room-player">
                                    <span>PLAYER 01</span>
                                    <strong className="auction-room-player-connected">
                                        YOU · CONNECTED
                                    </strong>
                                </div>

                                <div className="auction-room-player">
                                    <span>PLAYER 02</span>
                                    <strong>WAITING FOR PLAYER...</strong>
                                </div>

                            </div>

                            <div className="auction-room-price">
                                <span>CURRENT BID</span>
                                <h2>
                                    ₹{auctionState.current_bid.toLocaleString("en-IN")}
                                </h2>
                            </div>
                        </>
                    ) : (
                        <>
                            <p className="auction-room-status">
                                AUCTION IN PROGRESS
                            </p>

                            <h2>The bidding has started!</h2>

                            <div className="auction-room-price">
                                <span>CURRENT BID</span>
                                <h2>
                                    ₹{auctionState.current_bid.toLocaleString("en-IN")}
                                </h2>
                            </div>

                            <div className="auction-room-price">
                                <span>TIME REMAINING</span>
                                <h2
                                    style={{
                                        color: timeRemaining <= 10 ? "#e53935" : "inherit",
                                        fontVariantNumeric: "tabular-nums"
                                    }}
                                >
                                    {formatTime(timeRemaining)}
                                </h2>
                            </div>

                            <div style={{ marginTop: "30px", width: "100%" }}>

                                <p style={{ marginBottom: "12px" }}>
                                    PLACE YOUR BID
                                </p>

                                <input
                                    type="text"
                                    inputMode="numeric"
                                    value={bidAmount}
                                    onChange={(e) => handleBidChange(e.target.value)}
                                    placeholder={`Minimum ₹${(auctionState.current_bid + 1).toLocaleString("en-IN")}`}
                                    style={{
                                        width: "100%",
                                        padding: "14px",
                                        fontSize: "16px",
                                        marginBottom: "12px",
                                        border: "1px solid #555",
                                        borderRadius: "6px",
                                        background: "#fff",
                                        color: "#111"
                                    }}
                                />

                                <button
                                    className="join-button"
                                    onClick={placeBid}
                                    disabled={connectionStatus !== "Connected" || timeRemaining === 0}
                                >
                                    PLACE BID →
                                </button>

                                {bidMessage && (
                                    <p style={{ marginTop: "12px" }}>
                                        {bidMessage}
                                    </p>
                                )}

                            </div>
                        </>
                    )}

                </div>

            </section>

        </main>
    );
}

export default function AuctionRoom() {

    return (
        <Suspense fallback={<div>Loading auction room...</div>}>
            <AuctionRoomContent />
        </Suspense>
    );
}
