/**
 * Footer Component
 * 
 * Minimal footer with gradient top border and subtle styling.
 */

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer__inner container">
        <div className="footer__brand">
          <span className="footer__logo">✦ Blog<span className="gradient-text">Verse</span></span>
          <p className="footer__tagline">Share your stories with the world</p>
        </div>
        <div className="footer__meta">
          <p>© {new Date().getFullYear()} BlogVerse. Built with ❤️</p>
        </div>
      </div>
    </footer>
  );
}
