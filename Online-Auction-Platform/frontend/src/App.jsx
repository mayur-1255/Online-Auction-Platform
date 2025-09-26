import React, { useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';

// -- Configuration --
// Use same-origin during Vite dev (proxied to backend). For production, use env vars.
const API_BASE_URL = '';

// -- Socket.io Client Instance --
// Connect to same-origin; Vite dev proxy will forward to backend
const socket = io();

// -- Time Formatting Utility --
function formatTimeLeft(endTime) {
    const now = new Date();
    const end = new Date(endTime);
    const difference = end - now;

    if (difference <= 0) {
        return { total: 0, ended: true, display: "Auction Ended" };
    }

    const totalSeconds = Math.floor(difference / 1000);
    const days = Math.floor(totalSeconds / (3600 * 24));
    const hours = Math.floor((totalSeconds % (3600 * 24)) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = Math.floor(totalSeconds % 60);
    
    let display = '';
    if (days > 0) display += `${days}d `;
    if (hours > 0) display += `${hours}h `;
    if (minutes > 0) display += `${minutes}m `;
    display += `${seconds}s`;

    return { total: totalSeconds, ended: false, display: display.trim() };
}

// -- Main App Component (Router) --
export default function App() {
    // Simple routing state: 'list' | 'detail' | 'login' | 'add'
    const [view, setView] = useState('list'); 
    const [selectedProductId, setSelectedProductId] = useState(null);
    const [auth, setAuth] = useState(() => {
        const token = localStorage.getItem('token');
        const userJson = localStorage.getItem('user');
        return token && userJson ? { token, user: JSON.parse(userJson) } : null;
    });

    const navigateToDetail = (productId) => {
        setSelectedProductId(productId);
        setView('detail');
    };

    const navigateToList = () => {
        setSelectedProductId(null);
        setView('list');
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setAuth(null);
        setView('list');
    };

    return (
        <div className="bg-gray-100 min-h-screen font-sans">
            <Header onNavigateHome={navigateToList} auth={auth} onLogout={handleLogout} onLoginClick={() => setView('login')} onAddClick={() => setView('add')} />
            <main className="container mx-auto p-4 md:p-8">
                {view === 'list' && <ProductListPage onProductSelect={navigateToDetail} />}
                {view === 'detail' && selectedProductId && <ProductDetailPage productId={selectedProductId} />}
                {view === 'login' && <LoginPage onSuccess={(payload) => { setAuth(payload); setView('list'); }} />}
                {view === 'add' && auth?.user?.role === 'auctioneer' && <AddProductPage token={auth.token} onDone={() => setView('list')} />}
            </main>
            <Footer />
        </div>
    );
}

// -- Header Component --
function Header({ onNavigateHome, auth, onLogout, onLoginClick, onAddClick }) {
    return (
        <header className="bg-white shadow-md">
            <div className="container mx-auto px-4 py-4 flex justify-between items-center">
                <h1 
                    onClick={onNavigateHome}
                    className="text-2xl md:text-3xl font-bold text-gray-800 cursor-pointer hover:text-indigo-600 transition-colors"
                >
                    ⚡️ Real-Time Auctions
                </h1>
                <div className="flex items-center space-x-3">
                    {auth?.user?.role === 'auctioneer' && (
                        <button onClick={onAddClick} className="bg-indigo-600 text-white px-3 py-2 rounded hover:bg-indigo-700">Add Product</button>
                    )}
                    {auth ? (
                        <>
                            <span className="text-gray-700">{auth.user.name} ({auth.user.role})</span>
                            <button onClick={onLogout} className="bg-gray-200 px-3 py-2 rounded hover:bg-gray-300">Logout</button>
                        </>
                    ) : (
                        <button onClick={onLoginClick} className="bg-gray-800 text-white px-3 py-2 rounded hover:bg-black">Login</button>
                    )}
                </div>
            </div>
        </header>
    );
}

// -- Footer Component --
function Footer() {
    return (
        <footer className="bg-white mt-12">
            <div className="container mx-auto py-4 px-4 text-center text-gray-500">
                <p>&copy; {new Date().getFullYear()} Online Auction Platform. All rights reserved.</p>
            </div>
        </footer>
    );
}

// -- Login Page --
function LoginPage({ onSuccess }) {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            const res = await fetch('/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.message || 'Login failed');
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));
            onSuccess({ token: data.token, user: data.user });
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-md mx-auto bg-white p-6 rounded-lg shadow">
            <h2 className="text-2xl font-bold mb-4">Login</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
                <input type="email" className="w-full border rounded px-3 py-2" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} required />
                <input type="password" className="w-full border rounded px-3 py-2" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} required />
                <button disabled={loading} className="w-full bg-indigo-600 text-white py-2 rounded hover:bg-indigo-700 disabled:bg-gray-400">{loading ? 'Logging in...' : 'Login'}</button>
                {error && <p className="text-red-500 text-sm text-center">{error}</p>}
            </form>
            <p className="text-xs text-gray-500 mt-3">Tip: Register via API: POST /api/auth/register with role "auctioneer" or "bidder".</p>
        </div>
    );
}

// -- Add Product Page (Auctioneer only) --
function AddProductPage({ token, onDone }) {
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [startingPrice, setStartingPrice] = useState('');
    const [durationMinutes, setDurationMinutes] = useState('60');
    const [imageUrl, setImageUrl] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        setLoading(true);
        try {
            const endTime = new Date(Date.now() + Number(durationMinutes) * 60 * 1000).toISOString();
            const res = await fetch('/api/products', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify({ name, description, startingPrice: Number(startingPrice), endTime, imageUrl })
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.message || 'Failed to create product');
            setSuccess('Product created successfully');
            setTimeout(() => onDone(), 800);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-2xl mx-auto bg-white p-6 rounded-lg shadow">
            <h2 className="text-2xl font-bold mb-4">Add Product</h2>
            <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4">
                <input className="border rounded px-3 py-2" placeholder="Name" value={name} onChange={e => setName(e.target.value)} required />
                <textarea className="border rounded px-3 py-2" placeholder="Description" value={description} onChange={e => setDescription(e.target.value)} />
                <input type="number" className="border rounded px-3 py-2" placeholder="Starting Price" value={startingPrice} onChange={e => setStartingPrice(e.target.value)} required />
                <input type="number" className="border rounded px-3 py-2" placeholder="Duration (minutes)" value={durationMinutes} onChange={e => setDurationMinutes(e.target.value)} required />
                <input className="border rounded px-3 py-2" placeholder="Image URL" value={imageUrl} onChange={e => setImageUrl(e.target.value)} />
                <button disabled={loading} className="bg-indigo-600 text-white py-2 rounded hover:bg-indigo-700 disabled:bg-gray-400">{loading ? 'Creating...' : 'Create'}</button>
                {error && <p className="text-red-500 text-sm">{error}</p>}
                {success && <p className="text-green-600 text-sm">{success}</p>}
            </form>
        </div>
    );
}

// -- Product List Page Component --
function ProductListPage({ onProductSelect }) {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const response = await fetch(`/api/products`);
                if (!response.ok) throw new Error('Network response was not ok');
                const data = await response.json();
                setProducts(data);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchProducts();

        // Socket listener for live price updates on the list page
        const handleBidPlaced = ({ productId, currentPrice }) => {
            setProducts(prevProducts =>
                prevProducts.map(p =>
                    p._id === productId ? { ...p, currentPrice } : p
                )
            );
        };
        
        socket.on('bidPlaced', handleBidPlaced);

        // Cleanup on component unmount
        return () => {
            socket.off('bidPlaced', handleBidPlaced);
        };
    }, []);

    if (loading) return <div className="text-center p-10">Loading auctions...</div>;
    if (error) return <div className="text-center p-10 text-red-500">Error: {error}</div>;

    return (
        <div>
            <h2 className="text-3xl font-bold text-gray-700 mb-6">Current Auctions</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {products.map(product => (
                    <ProductCard key={product._id} product={product} onSelect={() => onProductSelect(product._id)} />
                ))}
            </div>
        </div>
    );
}

// -- Product Card Component (for List Page) --
function ProductCard({ product, onSelect }) {
    const [timeLeft, setTimeLeft] = useState(formatTimeLeft(product.endTime));

    useEffect(() => {
        if (timeLeft.ended) return;
        const timer = setInterval(() => {
            setTimeLeft(formatTimeLeft(product.endTime));
        }, 1000);
        return () => clearInterval(timer);
    }, [product.endTime, timeLeft.ended]);
    
    const cardClass = timeLeft.ended 
        ? "bg-gray-300 opacity-70" 
        : "bg-white hover:shadow-2xl transition-shadow duration-300";

    return (
        <div 
            className={`rounded-lg overflow-hidden shadow-lg ${cardClass}`}
            onClick={!timeLeft.ended ? onSelect : undefined}
            style={{ cursor: !timeLeft.ended ? 'pointer' : 'default' }}
        >
            <img className="w-full h-56 object-cover" src={product.imageUrl} alt={product.name} />
            <div className="p-6">
                <h3 className="font-bold text-xl mb-2 text-gray-800">{product.name}</h3>
                <p className="text-gray-700 text-base mb-4 truncate">{product.description}</p>
                <div className="flex justify-between items-center mb-4">
                    <span className="text-sm font-semibold text-gray-600">Current Bid</span>
                    <span className="text-2xl font-bold text-indigo-600">${product.currentPrice.toLocaleString()}</span>
                </div>
                <div className={`text-center font-bold p-2 rounded-lg ${timeLeft.total < 3600 && !timeLeft.ended ? 'bg-red-100 text-red-700 animate-pulse' : 'bg-gray-200 text-gray-700'}`}>
                    {timeLeft.display}
                </div>
            </div>
        </div>
    );
}

// -- Product Detail Page Component --
function ProductDetailPage({ productId }) {
    const [product, setProduct] = useState(null);
    const [bids, setBids] = useState([]);
    const [timeLeft, setTimeLeft] = useState({ ended: false, display: "" });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [bidAmount, setBidAmount] = useState('');
    const [bidError, setBidError] = useState('');
    
    const bidInputRef = useRef(null);

    useEffect(() => {
        const fetchProductDetails = async () => {
            try {
                setLoading(true);
                const [productRes, bidsRes] = await Promise.all([
                    fetch(`/api/products/${productId}`),
                    fetch(`/api/products/${productId}/bids`)
                ]);

                if (!productRes.ok) throw new Error('Product not found');
                
                const productData = await productRes.json();
                const bidsData = await bidsRes.json();
                
                setProduct(productData);
                setBids(bidsData);
                setBidAmount(String(productData.currentPrice + 1));
                
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchProductDetails();
    }, [productId]);

    // Timer effect
    useEffect(() => {
        if (!product || timeLeft.ended) return;
        const timer = setInterval(() => {
            const newTimeLeft = formatTimeLeft(product.endTime);
            setTimeLeft(newTimeLeft);
            if(newTimeLeft.ended){
                 setProduct(p => ({...p, ended: true}));
            }
        }, 1000);
        return () => clearInterval(timer);
    }, [product, timeLeft.ended]);

    // Socket listeners effect
    useEffect(() => {
        const handleBidPlaced = (data) => {
            if (data.productId === productId) {
                setProduct(p => ({ ...p, currentPrice: data.currentPrice }));
                setBids(prevBids => [data.bid, ...prevBids]);
                setBidError(''); // Clear error on successful bid
            }
        };

        const handleAuctionEnded = (data) => {
            if (data.productId === productId) {
                 setTimeLeft({ ended: true, display: "Auction Ended" });
                 setProduct(p => ({...p, ended: true}));
            }
        };
        
        socket.on('bidPlaced', handleBidPlaced);
        socket.on('auctionEnded', handleAuctionEnded);

        return () => {
            socket.off('bidPlaced', handleBidPlaced);
            socket.off('auctionEnded', handleAuctionEnded);
        };
    }, [productId]);

    const handleBidSubmit = async (e) => {
        e.preventDefault();
        setBidError('');
        const amount = parseFloat(bidAmount);

        if (isNaN(amount) || amount <= product.currentPrice) {
            setBidError(`Your bid must be higher than $${product.currentPrice}.`);
            return;
        }

        try {
            const response = await fetch(`/api/products/${productId}/bids`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ bidAmount: amount }),
            });
            const data = await response.json();
            if (!response.ok) {
                throw new Error(data.message || 'Failed to place bid');
            }
            // Bid is updated via socket, no need to manually update state here
             setBidAmount(String(amount + 1)); // Suggest next bid
        } catch (err) {
            setBidError(err.message);
        }
    };

    if (loading) return <div className="text-center p-10">Loading product details...</div>;
    if (error) return <div className="text-center p-10 text-red-500">Error: {error}</div>;
    if (!product) return null;

    return (
        <div className="bg-white rounded-lg shadow-xl p-4 md:p-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Product Image and Details */}
                <div>
                    <img src={product.imageUrl} alt={product.name} className="w-full h-auto object-cover rounded-lg shadow-md mb-6" />
                    <h2 className="text-4xl font-bold text-gray-800 mb-2">{product.name}</h2>
                    <p className="text-gray-600 mb-4">{product.description}</p>
                    <p className="text-gray-500 text-sm">Seller: {product.seller}</p>
                </div>

                {/* Bidding Area */}
                <div className="flex flex-col">
                    <div className="border border-gray-200 rounded-lg p-6 mb-6">
                       <div 
                            className={`text-center font-bold text-2xl p-4 rounded-lg mb-6
                            ${timeLeft.ended ? 'bg-gray-200 text-gray-700' : ''}
                            ${!timeLeft.ended && timeLeft.total < 3600 ? 'bg-red-100 text-red-700 animate-pulse' : ''}
                            ${!timeLeft.ended && timeLeft.total >= 3600 ? 'bg-indigo-100 text-indigo-700' : ''}`}
                        >
                            {timeLeft.display}
                        </div>
                        <div className="text-center">
                            <p className="text-lg text-gray-600 mb-1">Current Bid</p>
                            <p className="text-5xl font-bold text-indigo-600 mb-4">${product.currentPrice.toLocaleString()}</p>
                            <p className="text-sm text-gray-500">Starting Price: ${product.startingPrice.toLocaleString()}</p>
                        </div>
                    </div>
                    
                    {!timeLeft.ended ? (
                        <form onSubmit={handleBidSubmit} className="bg-gray-50 p-6 rounded-lg border">
                            <label htmlFor="bid" className="block text-lg font-medium text-gray-700 mb-2">Place Your Bid</label>
                            <div className="flex items-center space-x-2">
                                <span className="text-2xl text-gray-500">$</span>
                                <input
                                    ref={bidInputRef}
                                    type="number"
                                    id="bid"
                                    value={bidAmount}
                                    onChange={(e) => setBidAmount(e.target.value)}
                                    className="flex-grow w-full px-4 py-3 text-xl border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
                                    placeholder={`> $${product.currentPrice}`}
                                    min={product.currentPrice + 1}
                                    step="1"
                                    required
                                />
                            </div>
                            <button
                                type="submit"
                                className="w-full mt-4 bg-indigo-600 text-white font-bold py-3 px-4 rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors disabled:bg-gray-400"
                            >
                                Place Bid
                            </button>
                             {bidError && <p className="text-red-500 text-sm mt-3 text-center">{bidError}</p>}
                        </form>
                    ) : (
                        <div className="text-center bg-gray-100 p-6 rounded-lg">
                             <h3 className="text-2xl font-bold text-gray-800">Auction Ended</h3>
                             <p className="text-gray-600 mt-2">The final bid was ${product.currentPrice.toLocaleString()}.</p>
                        </div>
                    )}

                    {/* Bid History */}
                    <BidHistory bids={bids} />
                </div>
            </div>
        </div>
    );
}

// -- Bid History Component --
function BidHistory({ bids }) {
    return (
        <div className="mt-8 flex-grow flex flex-col">
            <h3 className="text-2xl font-semibold text-gray-700 mb-4">Bid History</h3>
            <div className="flex-grow border rounded-lg p-4 bg-gray-50 overflow-y-auto h-64">
                {bids.length > 0 ? (
                    <ul className="space-y-3">
                        {bids.map((bid, index) => (
                            <li key={bid._id || index} className={`flex justify-between items-center p-3 rounded-md ${index === 0 ? 'bg-green-100' : 'bg-white'}`}>
                                <div>
                                    <span className="font-semibold text-gray-800">{bid.bidder}</span>
                                    {index === 0 && <span className="text-xs ml-2 bg-green-500 text-white font-bold px-2 py-1 rounded-full">Highest</span>}
                                </div>
                                <div className="text-right">
                                    <p className="font-bold text-lg text-gray-900">${bid.bidAmount.toLocaleString()}</p>
                                    <p className="text-xs text-gray-500">{new Date(bid.timestamp).toLocaleString()}</p>
                                </div>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <div className="text-center py-10 text-gray-500">
                        <p>No bids placed yet. Be the first!</p>
                    </div>
                )}
            </div>
        </div>
    );
}
