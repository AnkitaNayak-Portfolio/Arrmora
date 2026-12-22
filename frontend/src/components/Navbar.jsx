import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { Search, ShoppingBag, Heart, User, Menu, X, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { setCartOpen } from '../store/cartSlice';

export default function Navbar({ announcement }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collectionsOpen, setCollectionsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();

  const { user } = useSelector((s) => s.auth);
  const { items } = useSelector((s) => s.cart);
  const { products: wishlist } = useSelector((s) => s.wishlist);

  const cartCount = items.reduce((sum, i) => sum + i.quantity, 0);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
    }
  };

  const collectionLinks = [
    { label: 'All Formulations', to: '/shop' },
    { label: 'Botanical Skincare', to: '/shop?category=botanical-skincare' },
    { label: 'Organic Hair Rituals', to: '/shop?category=organic-hair-rituals' },
    { label: 'Artisanal Fragrances', to: '/shop?category=artisanal-fragrances' },
    { label: 'Wellness & Tea', to: '/shop?category=wellness-tea' },
  ];

  const navLinks = [
    { label: 'Shop', to: '/shop' },
    { label: 'New Arrivals', to: '/shop?sort=newest' },
    { label: 'About', to: '/about' },
    { label: 'Contact', to: '/contact' },
  ];

  return (
    <header className="sticky top-0 z-40 w-full">
      <div className="bg-[#1B3022] text-[#FAF8F5] text-[10px] sm:text-[11px] tracking-[0.16em] uppercase py-2 px-4 text-center truncate">
        {announcement ||
          'Complimentary Express Shipping Above ₹1,499 · 10% Off First Order: ARRMORA10 · 100% Certified Organic'}
      </div>

      <nav
        className={`w-full transition-all duration-300 border-b ${
          scrolled
            ? 'bg-[#FAF8F5]/95 backdrop-blur-md border-[#1B3022]/15 shadow-md'
            : 'bg-[#FAF8F5] border-[#1B3022]/10'
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-3">
          {/* LEFT: Mobile Menu + Logo */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="lg:hidden p-2 -ml-2 text-[#1B3022]"
            >
              <Menu className="w-5 h-5" />
            </button>
            <Link to="/" className="flex items-center gap-2.5">
              <img
                src="/images/arrmora-logo.jpg"
                alt="ARRMORA Organic"
                className="h-11 xl:h-12 w-auto object-contain"
              />
              <div className="hidden xl:flex flex-col leading-none">
                <span className="font-editorial text-lg tracking-[0.16em] text-[#1B3022] font-semibold">
                  ARRMORA
                </span>
                <span className="text-[8px] uppercase tracking-[0.26em] text-[#C5A880] mt-0.5">
                  Pure Organic Luxury
                </span>
              </div>
            </Link>
          </div>

          {/* CENTER: Navigation Links */}
          <div className="hidden lg:flex items-center gap-5 xl:gap-7">
            <Link
              to="/"
              className={`relative text-[11px] uppercase tracking-[0.14em] whitespace-nowrap transition-colors pb-1 ${
                location.pathname === '/'
                  ? 'text-[#1B3022] font-medium'
                  : 'text-[#1B3022]/75 hover:text-[#1B3022]'
              }`}
            >
              Home
              {location.pathname === '/' && (
                <motion.span
                  layoutId="nav-active-underline"
                  className="absolute left-0 right-0 -bottom-0.5 h-[2px] bg-[#C5A880]"
                  transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                />
              )}
            </Link>

            <div
              className="relative"
              onMouseEnter={() => setCollectionsOpen(true)}
              onMouseLeave={() => setCollectionsOpen(false)}
            >
              <Link
                to="/categories"
                className={`relative flex items-center gap-1 text-[11px] uppercase tracking-[0.14em] whitespace-nowrap transition-colors pb-1 ${
                  location.pathname === '/categories'
                    ? 'text-[#1B3022] font-medium'
                    : 'text-[#1B3022]/75 hover:text-[#1B3022]'
                }`}
              >
                <span>Collections</span>
                <ChevronDown className="w-3 h-3" />
                {location.pathname === '/categories' && (
                  <motion.span
                    layoutId="nav-active-underline"
                    className="absolute left-0 right-0 -bottom-0.5 h-[2px] bg-[#C5A880]"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}
              </Link>

              <AnimatePresence>
                {collectionsOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    transition={{ duration: 0.2 }}
                    className="absolute left-0 top-full pt-3 w-56 z-50"
                  >
                    <div className="bg-[#FAF8F5] border border-[#1B3022]/15 shadow-xl py-2">
                      {collectionLinks.map((c) => (
                        <Link
                          key={c.to}
                          to={c.to}
                          onClick={() => setCollectionsOpen(false)}
                          className="block px-4 py-2 text-[11px] uppercase tracking-wider text-[#1B3022]/85 hover:bg-[#1B3022] hover:text-[#FAF8F5] transition-colors"
                        >
                          {c.label}
                        </Link>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {navLinks.map((l) => {
              const active =
                l.to === '/shop?sort=newest'
                  ? location.pathname === '/shop' && location.search.includes('sort=newest')
                  : l.to === '/shop'
                    ? location.pathname === '/shop' && !location.search.includes('sort=newest')
                    : location.pathname === l.to;
              return (
                <Link
                  key={l.label}
                  to={l.to}
                  className={`relative text-[11px] uppercase tracking-[0.14em] whitespace-nowrap transition-colors pb-1 ${
                    active
                      ? 'text-[#1B3022] font-medium'
                      : 'text-[#1B3022]/75 hover:text-[#1B3022]'
                  }`}
                >
                  {l.label}
                  {active && (
                    <motion.span
                      layoutId="nav-active-underline"
                      className="absolute left-0 right-0 -bottom-0.5 h-[2px] bg-[#C5A880]"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    />
                  )}
                </Link>
              );
            })}
          </div>

          {/* RIGHT: Search + Account + Wishlist + Bag */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <form
              onSubmit={handleSearch}
              className="hidden md:flex items-center bg-[#EFECE6]/80 border border-[#1B3022]/15 rounded-full px-3 py-1.5 focus-within:border-[#1B3022] transition-colors"
            >
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search..."
                className="bg-transparent outline-none text-xs w-24 xl:w-36 text-[#1B3022] placeholder:text-[#5C665E]"
              />
              <button type="submit" aria-label="Search" className="text-[#1B3022]/75 hover:text-[#1B3022]">
                <Search className="w-3.5 h-3.5" />
              </button>
            </form>

            <Link
              to={user ? '/account' : '/login'}
              aria-label="Account"
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full border border-[#1B3022]/15 text-[11px] uppercase tracking-wider text-[#1B3022] hover:bg-[#1B3022] hover:text-[#FAF8F5] transition-colors whitespace-nowrap"
            >
              <User className="w-4 h-4 stroke-[1.5]" />
              <span className="hidden xl:inline">{user ? user.name.split(' ')[0] : 'Sign In'}</span>
            </Link>

            <Link
              to="/wishlist"
              aria-label="Wishlist"
              className="relative p-1.5 text-[#1B3022]/85 hover:text-[#1B3022] transition-colors"
            >
              <Heart className="w-5 h-5 stroke-[1.5]" />
              {wishlist.length > 0 && (
                <span className="absolute top-0 right-0 bg-[#1B3022] text-[#FAF8F5] text-[10px] w-4 h-4 rounded-full flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
            </Link>

            <button
              onClick={() => dispatch(setCartOpen(true))}
              aria-label="Shopping Bag"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#1B3022] text-[#FAF8F5] text-[11px] uppercase tracking-wider hover:bg-[#2C4735] transition-colors whitespace-nowrap"
            >
              <ShoppingBag className="w-4 h-4 stroke-[1.5]" />
              <span className="hidden sm:inline">Bag</span>
              <span className="bg-[#C5A880] text-[#1B3022] font-semibold text-[10px] px-1.5 py-0.5 rounded-full">
                {cartCount}
              </span>
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'tween', duration: 0.3 }}
            className="fixed inset-0 z-50 bg-[#FAF8F5] flex flex-col p-6 overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-[#1B3022]/10 pb-4">
              <img src="/images/arrmora-logo.jpg" alt="ARRMORA" className="h-12 w-auto" />
              <button onClick={() => setMobileOpen(false)} aria-label="Close menu">
                <X className="w-6 h-6" />
              </button>
            </div>
            <form onSubmit={handleSearch} className="mt-6 flex gap-2">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search botanicals..."
                className="flex-1 border border-[#1B3022]/20 px-3 py-2 text-sm outline-none"
              />
              <button type="submit" className="px-4 py-2 bg-[#1B3022] text-white text-xs uppercase">
                Go
              </button>
            </form>
            <div className="flex flex-col gap-5 mt-8">
              <Link to="/" onClick={() => setMobileOpen(false)} className="font-editorial text-2xl text-[#1B3022]">
                Home
              </Link>
              <Link to="/categories" onClick={() => setMobileOpen(false)} className="font-editorial text-2xl text-[#1B3022]">
                Collections
              </Link>
              {navLinks.map((l) => (
                <Link
                  key={l.label}
                  to={l.to}
                  onClick={() => setMobileOpen(false)}
                  className="font-editorial text-2xl text-[#1B3022]"
                >
                  {l.label}
                </Link>
              ))}
              <Link
                to={user ? '/account' : '/login'}
                onClick={() => setMobileOpen(false)}
                className="font-editorial text-2xl text-[#1B3022]"
              >
                {user ? 'My Account' : 'Sign In'}
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
