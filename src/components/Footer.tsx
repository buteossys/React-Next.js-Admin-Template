'use client';

import React from 'react';

interface FooterProps {
  isVisible: boolean;
}

const Footer: React.FC<FooterProps> = ({ isVisible }) => {
  const currentYear = new Date().getFullYear();
  
  return (
    <footer className={`fixed bottom-0 left-0 right-0 z-50 backdrop-blur-sm border-t transition-transform duration-300 ${
      isVisible ? 'translate-y-0' : 'translate-y-full'
    }`} style={{ 
      backgroundColor: 'var(--card-bg)', 
      borderColor: 'var(--text-light)',
      opacity: 0.95
    }}>
      <div className="flex flex-col sm:flex-row items-center justify-center px-3 sm:px-4 py-2 sm:py-3 gap-2 sm:gap-0">
        <div className="text-xs sm:text-sm text-center" style={{ color: 'var(--text-light)' }}>
          © {currentYear} Powered by{' '}
          <a 
            href="https://soar-commerce.com" 
            target="_blank" 
            rel="noopener noreferrer"
            className="transition-colors"
            style={{ color: 'var(--primary)' }}
            onMouseEnter={(e) => e.currentTarget.style.color = 'var(--primary-light)'}
            onMouseLeave={(e) => e.currentTarget.style.color = 'var(--primary)'}
          >
            Soar Commerce
          </a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

