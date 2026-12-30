
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/axios";


type Auction = {
    id: number;
    item_id: number;
    status: string;
    current_bid: number;
    starting_price: number;
};

type AuctionItem = {
    item_id: number;
    auction_id: number;
    name: string;
    category: string;
    starting_price: number;
    image_url: string;
    description: string;
    owner_id: number | null;
    owner_name: string | null;
    status: string;
};

export default function Home() {

    const router = useRouter();

    const [authenticated, setAuthenticated] = useState(false);
    const [auctionItems, setAuctionItems] = useState<AuctionItem[]>([]);
    const [selectedItem, setSelectedItem] = useState<AuctionItem | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {

        const fetchItems = async () => {

            const token = sessionStorage.getItem("access_token");

            if (!token) {
                router.replace("/login");
                return;
            }

            setAuthenticated(true);

            try {

                const [itemsResponse, auctionsResponse] = await Promise.all([
                    api.get("/items/"),
                    api.get("/auctions/")
                ]);

                const items = itemsResponse.data;
                const auctions: Auction[] = auctionsResponse.data;

                const combinedItems: AuctionItem[] = items.map((item: any) => {

                    const auction = auctions.find(
                        (auction) => auction.item_id === item.item_id
                    );

                    return {
                        ...item,
                        auction_id: auction?.id ?? null,
                        status: auction?.status ?? ""
                    };

                }).filter((item: AuctionItem) => item.auction_id !== null);

                setAuctionItems(combinedItems);

            } catch (err: any) {

                if (err.response?.status === 401 || err.response?.status === 403) {
                    sessionStorage.removeItem("access_token");
                    router.replace("/login");
                } else {
                    setError("Unable to load auction items. Please try again.");
                }

            } finally {
                setLoading(false);
            }
        };

        fetchItems();

    }, [router]);

    if (!authenticated) {
        return null;
    }

    return (
        <main className="page">

            <nav className="navbar">
                <div className="logo">BIDROOM<span>.</span></div>

                <div className="nav-right">
                    <span className="garage-status">
                        <span className="status-dot"></span>
                        GARAGE OPEN
                    </span>

                    <button
                        className="sign-in"
                        onClick={() => {
                            sessionStorage.removeItem("access_token");
                            router.replace("/login");
                        }}
                    >
                        Sign out
                    </button>
                </div>
            </nav>

            <section className="hero">
                <p className="eyebrow">THE AUCTION GARAGE</p>
                <h1>Find something<br />worth fighting for.</h1>
                <p className="hero-description">
                    Discover unique finds. Make your move. Win the auction.
                </p>
            </section>

            <section className="garage-section">

                <div className="garage-header">
                    <div>
                        <p className="eyebrow">CURRENT COLLECTION</p>
                        <h2>Inside the garage</h2>
                    </div>

                    <span className="item-count">
                        {String(auctionItems.length).padStart(2, "0")} ITEMS AVAILABLE
                    </span>
                </div>

                <div className="garage">
                    <div className="garage-wall">
                        <div className="garage-light"></div>

                        <div className="garage-items">

                            {loading && (
                                <p>Loading auction items...</p>
                            )}

                            {error && (
                                <p>{error}</p>
                            )}

                            {!loading && !error && auctionItems.length === 0 && (
                                <p>No auction items available right now.</p>
                            )}

                            {!loading && !error && auctionItems.map((item) => (
                                <button
                                    className="item-card"
                                    key={item.item_id}
                                    onClick={() => setSelectedItem(item)}
                                >
                                    <div className="item-image-wrapper">
                                        <img
                                            src={item.image_url}
                                            alt={item.name}
                                        />

                                        <span className="item-view">
                                            VIEW ITEM ↗
                                        </span>
                                    </div>

                                    <div className="item-info">
                                        <span>
                                            {item.category} · {item.status === "finished" ? "READY FOR NEXT ROUND" : item.status.toUpperCase()}
                                        </span>

                                        <h3>{item.name}</h3>

                                        <p>
                                            Starting at ₹{item.starting_price.toLocaleString("en-IN")}
                                        </p>

                                        {item.owner_name && (
                                            <p>
                                                Previous winner: {item.owner_name}
                                            </p>
                                        )}
                                    </div>
                                </button>
                            ))}

                        </div>

                        <div className="garage-floor"></div>
                    </div>

                    <div className="garage-door">
                        <div className="door-lines"></div>
                        <span>BIDROOM GARAGE</span>
                    </div>
                </div>

                <p className="garage-hint">
                    SELECT AN ITEM TO EXPLORE ITS AUCTION
                </p>

            </section>

            {selectedItem && (
                <div
                    className="modal-overlay"
                    onClick={() => setSelectedItem(null)}
                >
                    <div
                        className="details-panel"
                        onClick={(e) => e.stopPropagation()}
                    >

                        <button
                            className="close-button"
                            onClick={() => setSelectedItem(null)}
                        >
                            ×
                        </button>

                        <img
                            className="details-image"
                            src={selectedItem.image_url}
                            alt={selectedItem.name}
                        />

                        <div className="details-content">
                            <p className="eyebrow">{selectedItem.category}</p>

                            <h2>{selectedItem.name}</h2>

                            <p className="details-description">
                                {selectedItem.description}
                            </p>

                            <div className="price-section">
                                <span>STARTING PRICE</span>
                                <h3>
                                    ₹{selectedItem.starting_price.toLocaleString("en-IN")}
                                </h3>
                            </div>

                            <p>
                                Auction status: {selectedItem.status === "finished" ? "READY FOR NEXT ROUND" : selectedItem.status.toUpperCase()}
                            </p>

                            {selectedItem.owner_name && (
                                <p>
                                    Previous winner: {selectedItem.owner_name}
                                </p>
                            )}

                            <button
                                className="join-button"
                                onClick={() => router.push(`/auction/${selectedItem.auction_id}`)}
                            >
                                {selectedItem.status === "finished" ? "START NEXT ROUND →" : "JOIN BIDDING ROOM →"}
                            </button>

                        </div>

                    </div>
                </div>
            )}

            <footer>
                <span>BIDROOM © 2026</span>
                <span>EVERY ITEM HAS A STORY.</span>
            </footer>

        </main>
    );
}
