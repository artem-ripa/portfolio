import { contacts } from '../../data/content'
import './Footer.css'

export default function Footer() {
  return (
    <footer className="footer">
      <span>© 2026 — {contacts.location}</span>
      <span className="footer-coords">{contacts.coords}</span>
      <span>designed & built by Artem Ripa</span>
    </footer>
  )
}
