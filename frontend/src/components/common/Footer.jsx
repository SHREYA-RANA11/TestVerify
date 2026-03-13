import React from 'react';
import { Github, Twitter, Mail } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-content">
        <p>© 2024 Organic Authenticity Tester. All rights reserved.</p>
        <div className="footer-links">
          <a href="#"><Github size={18} /></a>
          <a href="#"><Twitter size={18} /></a>
          <a href="#"><Mail size={18} /></a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;