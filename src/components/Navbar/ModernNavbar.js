import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import './ModernNavbar.css';

const ModernNavbar = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  // --- Safe auth check ---
  const checkAuth = () => {
    const token = localStorage.getItem('token');
    const userStr = localStorage.getItem('user');
    if (token && userStr) {
      try {
        const userData = JSON.parse(userStr);
        setIsAuthenticated(true);
        setUser(userData);
      } catch (err) {
        console.error('Failed to parse user JSON:', err);
        localStorage.removeItem('user');
        setIsAuthenticated(false);
        setUser(null);
      }
    } else {
      setIsAuthenticated(false);
      setUser(null);
    }
  };

  // --- Initial load and authChange listener ---
  useEffect(() => {
    checkAuth();

    const handleAuthChange = () => checkAuth();
    window.addEventListener('authChange', handleAuthChange);

    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);

    const handleClickOutside = (e) => {
      if (showProfileMenu && !e.target.closest('.profile-wrapper')) {
        setShowProfileMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);

    return () => {
      window.removeEventListener('authChange', handleAuthChange);
      window.removeEventListener('scroll', handleScroll);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showProfileMenu]);

  const handleLogout = () => {
    localStorage.clear();
    setIsAuthenticated(false);
    setUser(null);
    setShowProfileMenu(false);
    window.dispatchEvent(new Event('authChange'));
    navigate('/');
  };

  const getDashboardLink = () => {
    if (!user) return '/';
    if (user.role === 'freelance' || user.role === 'candidat') return '/dashboard-freelance';
    if (user.role === 'client') return '/dashboard-client';
    if (user.role === 'admin') return '/admin-workspace';
    return '/';
  };

  const navLinks = isAuthenticated
    ? [
        { path: '/', label: 'Accueil' },
        { path: getDashboardLink(), label: 'Mon Espace' },
        { path: '/formations', label: 'Formations' },
      ]
    : [
        { path: '/', label: 'Accueil' },
        { path: '/categories', label: 'Catégories' },
        { path: '/comment-ca-marche', label: 'Comment ça marche' },
      ];

  return (
    <nav className={`modern-navbar ${isScrolled ? 'navbar-scrolled' : ''}`}>
      <div className="navbar-container">
        <Link to="/" className="navbar-logo">
          <div className="logo-wrapper">
            <div className="logo-icon"></div>
            <span className="logo-text">Tunisians Freelancers</span>
          </div>
        </Link>

        <div className="navbar-links desktop-only">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className={`nav-link ${location.pathname === link.path ? 'nav-link-active' : ''}`}
            >
              {link.label}
            </Link>
          ))}
        </div>

        <div className="navbar-actions desktop-only">
          {isAuthenticated ? (
            <div className="profile-wrapper">
              <button
                className="profile-button"
                onClick={() => setShowProfileMenu(!showProfileMenu)}
              >
                <div className="profile-avatar">
                  {user?.photo ? <img src={user.photo} alt="Avatar" /> : <span>{user?.nom?.[0] || user?.email?.[0] || 'U'}</span>}
                </div>
                <span className="profile-name">{user?.nom || user?.prenom || 'Utilisateur'}</span>
                <svg className="profile-arrow" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              <AnimatePresence>
                {showProfileMenu && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                    className="profile-menu"
                  >
                    <Link to="/profil" className="profile-menu-item" onClick={() => setShowProfileMenu(false)}>Mon Profil</Link>
                    <Link to={getDashboardLink()} className="profile-menu-item" onClick={() => setShowProfileMenu(false)}>Tableau de bord</Link>
                    <div className="profile-menu-divider"></div>
                    <button className="profile-menu-item logout-item" onClick={handleLogout}>Déconnexion</button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <>
              <Link to="/connexion" className="nav-button nav-button-secondary">Connexion</Link>
              <Link to="/inscription" className="nav-button nav-button-primary">Inscription</Link>
            </>
          )}
        </div>

        {/* Mobile Menu */}
        <button
          className="mobile-menu-button mobile-only"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        >
          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
            {isMobileMenuOpen ? (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>
      </div>
    </nav>
  );
};

export default ModernNavbar;
