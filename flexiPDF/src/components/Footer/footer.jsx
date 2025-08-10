import React from 'react';
import { Github, Linkedin, Mail } from 'lucide-react';
import './footer.css'

const Footer = () => {
  const currentYear = new Date().getFullYear();
  
  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-brand">
          <div className="logo">
            <div className="logo-icon footer-logo-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                <polyline points="14 2 14 8 20 8"></polyline>
                <path d="M8 13h8"></path>
                <path d="M8 17h5"></path>
              </svg>
            </div>
            <h2 className="app-title">
              flexi<span className="app-title-light">PDF</span>
            </h2>
          </div>
          <p className="footer-tagline">Effortlessly edit and manipulate PDF documents</p>
        </div>
        
        <div className="footer-social-links">
          <a href="https://github.com/flexipdf" className="social-button" aria-label="GitHub">
            <Github size={20} />
          </a>
          <a href="https://linkedin.com/company/flexipdf" className="social-button" aria-label="LinkedIn">
            <Linkedin size={20} />
          </a>
          <a href="mailto:info@flexipdf.com" className="social-button" aria-label="Email">
            <Mail size={20} />
          </a>
        </div>
      </div>
      
      <div className="footer-copyright">
        <p>© {currentYear} FlexiPDF. All rights reserved.</p>
      </div>
    </footer>
  );
};

export default Footer;