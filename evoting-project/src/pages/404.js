import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import './404.css';

const NotFoundPage = () => {
  const [isDark, setIsDark] = useState(true);
  const [language, setLanguage] = useState('en');
  const [searchQuery, setSearchQuery] = useState('');
  const [showEasterEgg, setShowEasterEgg] = useState(false);

  // Language translations
  const messages = {
    en: {
      title: "Page Not Found",
      description: "Oops! The page you're looking for seems to have wandered off into the digital void. It might have been moved, deleted, or never existed in the first place.",
      backHome: "Back to Home",
      goBack: "Go Back",
      searchPlaceholder: "Search...",
      orSearch: "Or try searching for what you need:",
      errorCode: "Error Code",
      possibilities: "Possibilities",
      solution: "Solution",
      needHelp: "Need help?",
      contactSupport: "Contact Support"
    },
    es: {
      title: "Página No Encontrada",
      description: "¡Ups! La página que buscas parece haberse perdido en el vacío digital. Puede que haya sido movida, eliminada o nunca haya existido.",
      backHome: "Volver al Inicio",
      goBack: "Regresar",
      searchPlaceholder: "Buscar...",
      orSearch: "O intenta buscar lo que necesitas:",
      errorCode: "Código de Error",
      possibilities: "Posibilidades",
      solution: "Solución",
      needHelp: "¿Necesitas ayuda?",
      contactSupport: "Contactar Soporte"
    },
    fr: {
      title: "Page Non Trouvée",
      description: "Oups ! La page que vous recherchez semble s'être égarée dans le vide numérique. Elle a peut-être été déplacée, supprimée ou n'a jamais existé.",
      backHome: "Retour à l'Accueil",
      goBack: "Retour",
      searchPlaceholder: "Rechercher...",
      orSearch: "Ou essayez de rechercher ce dont vous avez besoin :",
      errorCode: "Code d'Erreur",
      possibilities: "Possibilités",
      solution: "Solution",
      needHelp: "Besoin d'aide ?",
      contactSupport: "Contacter le Support"
    }
  };

  // Easter egg - click 5 times on the orb
  const handleOrbClick = () => {
    let clickCount = parseInt(localStorage.getItem('orbClicks') || '0');
    clickCount++;
    localStorage.setItem('orbClicks', clickCount.toString());
    
    if (clickCount >= 5) {
      setShowEasterEgg(true);
      setTimeout(() => setShowEasterEgg(false), 3000);
      localStorage.setItem('orbClicks', '0');
    }
  };

  const handleSearch = () => {
    if (searchQuery.trim()) {
      // Implement actual search functionality here
      console.log('Searching for:', searchQuery);
      alert(`Search functionality would search for: "${searchQuery}"`);
    }
  };

  const t = messages[language];

  return (
    <div className={`not-found-container ${isDark ? 'dark-theme' : 'light-theme'}`}>
      {/* Particle Background */}
      <div className="particles">
        {[...Array(30)].map((_, i) => (
          <div 
            key={i} 
            className="particle"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 5}s`,
              size: `${Math.random() * 4 + 2}px`
            }}
          />
        ))}
      </div>

      {/* Theme Toggle */}
      <button 
        className="theme-toggle"
        onClick={() => setIsDark(!isDark)}
        title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
      >
        {isDark ? '☀️' : '🌙'}
      </button>

      {/* Language Selector */}
      <div className="language-selector">
        <select 
          value={language} 
          onChange={(e) => setLanguage(e.target.value)}
          className="language-dropdown"
        >
          <option value="en">🌐 English</option>
          <option value="es">🌐 Español</option>
          <option value="fr">🌐 Français</option>
        </select>
      </div>

      <div className="not-found-content">
        {/* Company Logo Area */}
        <div className="logo-area">
          <div className="company-logo">🚀 E-voting</div>
        </div>

        {/* Error Animation */}
        <div className="error-animation">
          <div className="error-number">4</div>
          <div className="error-center">
            <div 
              className="error-orb" 
              onClick={handleOrbClick}
              title="Click me 5 times for a surprise!"
            >
              {showEasterEgg && <div className="easter-egg">🎉</div>}
            </div>
          </div>
          <div className="error-number">4</div>
        </div>
        
        <h1 className="error-title">{t.title}</h1>
        
        <p className="error-description">
          {t.description}
        </p>
        
        {/* Action Buttons */}
        <div className="error-actions">
          <Link to="/" className="home-button">
            <span className="button-icon">←</span>
            {t.backHome}
          </Link>
          
          <button 
            className="contact-button"
            onClick={() => window.history.back()}
          >
            <span className="button-icon">↶</span>
            {t.goBack}
          </button>
        </div>
        
        {/* Search Section */}
        <div className="error-search">
          <p>{t.orSearch}</p>
          <div className="search-box">
            <input 
              type="text" 
              placeholder={t.searchPlaceholder}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="search-input"
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  handleSearch();
                }
              }}
            />
            <button className="search-button" onClick={handleSearch}>
              🔍
            </button>
          </div>
        </div>
        
        {/* Statistics */}
        <div className="error-stats">
          <div className="stat-item">
            <span className="stat-number">404</span>
            <span className="stat-label">{t.errorCode}</span>
          </div>
          <div className="stat-item">
            <span className="stat-number">∞</span>
            <span className="stat-label">{t.possibilities}</span>
          </div>
          <div className="stat-item">
            <span className="stat-number">1</span>
            <span className="stat-label">{t.solution}</span>
          </div>
        </div>

        {/* Social Links */}
        <div className="social-links">
          <p>Follow us:</p>
          <div className="social-icons">
            <a href="#" className="social-icon" title="Twitter">🐦</a>
            <a href="#" className="social-icon" title="Facebook">📘</a>
            <a href="#" className="social-icon" title="LinkedIn">💼</a>
            <a href="#" className="social-icon" title="GitHub">💻</a>
          </div>
        </div>
      </div>
      
      {/* Footer */}
      <div className="error-footer">
        <p>{t.needHelp} <a href="/contact" className="support-link">{t.contactSupport}</a></p>
      </div>

      {/* Easter Egg Modal */}
      {showEasterEgg && (
        <div className="easter-egg-modal">
          <div className="easter-egg-content">
            <h3>🎉 Congratulations! 🎉</h3>
            <p>You found the secret Easter egg! You're awesome! 🚀</p>
            <button onClick={() => setShowEasterEgg(false)}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default NotFoundPage;