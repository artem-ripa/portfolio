import Magnetic from './ui/Magnetic'
import './Header.css'

type Props = {
  onNavigate: (target: string) => void
}

const links = [
  { label: 'Work', target: '#work' },
  { label: 'Services', target: '#services' },
  { label: 'Contact', target: '#contact' },
]

export default function Header({ onNavigate }: Props) {
  return (
    <header className="header">
      <button
        className="header-brand"
        onClick={() => onNavigate('#hero')}
        aria-label="Back to top"
      >
        AR<span className="header-brand-accent">●</span>
      </button>
      <nav className="header-nav" aria-label="Main navigation">
        {links.map((link) => (
          <Magnetic key={link.target} strength={0.25}>
            <button className="header-link" onClick={() => onNavigate(link.target)}>
              {link.label}
            </button>
          </Magnetic>
        ))}
      </nav>
    </header>
  )
}
