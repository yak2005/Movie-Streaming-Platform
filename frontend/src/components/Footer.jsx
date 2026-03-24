import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-logo">🎬 CineStream</div>
      <p className="footer-tagline">Your premium movie streaming experience</p>
      <div className="footer-links">
        <Link to="/">Home</Link>
        <Link to="/register">Sign Up</Link>
        <Link to="/login">Sign In</Link>
      </div>
      <p className="footer-copy">© {new Date().getFullYear()} CineStream. All rights reserved.</p>
    </footer>
  );
}
