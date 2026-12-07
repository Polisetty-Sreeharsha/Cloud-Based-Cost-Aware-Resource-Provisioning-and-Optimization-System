
import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  Server,
  Wallet,
  BrainCircuit,
  SlidersHorizontal,
  Zap,
  Search,
  ShieldCheck,
  RotateCcw,
  GraduationCap,
  Bell,
  Settings,
  Cloud,
  X,
} from 'lucide-react'

const navigation = [
  {
    title: 'MAIN',
    items: [
      { name: 'Overview', path: '/', icon: LayoutDashboard },
      { name: 'Resources', path: '/resources', icon: Server },
      { name: 'Cost Analytics', path: '/cost-analytics', icon: Wallet },
    ],
  },
  {
    title: 'INTELLIGENCE',
    items: [
      { name: 'Predictive Intelligence', path: '/predictive', icon: BrainCircuit },
      { name: 'What-if Simulator', path: '/simulator', icon: SlidersHorizontal },
      { name: 'Optimization Engine', path: '/optimization', icon: Zap },
      { name: 'Root Cause Analysis', path: '/root-cause', icon: Search },
    ],
  },
  {
    title: 'AUTOMATION',
    items: [
      { name: 'Autonomous Optimization', path: '/autonomous', icon: Cloud },
      { name: 'Verification & Rollback', path: '/verification', icon: ShieldCheck },
      { name: 'Optimization Learning', path: '/learning', icon: GraduationCap },
    ],
  },
  {
    title: 'SYSTEM',
    items: [
      { name: 'Alerts', path: '/alerts', icon: Bell },
      { name: 'Settings', path: '/settings', icon: Settings },
    ],
  },
]

export default function Sidebar({ isOpen, onClose }) {
  return (
    <>
      {isOpen && <div className="sidebar-overlay" onClick={onClose} />}

      <aside className={`sidebar ${isOpen ? 'sidebar-open' : ''}`}>
        <div className="sidebar-brand">
          <div className="brand-icon">
            <Cloud size={23} />
          </div>

          <div className="brand-text">
            <h2>CloudOpt</h2>
            <span>INTELLIGENT FINOPS</span>
          </div>

          <button className="mobile-close" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div className="sidebar-workspace">
          <div className="workspace-avatar">C</div>
          <div className="workspace-info">
            <strong>Cloud Workspace</strong>
            <span>Development Environment</span>
          </div>
        </div>

        <nav className="sidebar-navigation">
          {navigation.map((section) => (
            <div className="nav-section" key={section.title}>
              <p className="nav-section-title">{section.title}</p>

              {section.items.map((item) => {
                const Icon = item.icon

                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    end={item.path === '/'}
                    onClick={onClose}
                    className={({ isActive }) =>
                      `nav-link ${isActive ? 'active' : ''}`
                    }
                  >
                    <Icon size={18} strokeWidth={1.8} />
                    <span>{item.name}</span>
                  </NavLink>
                )
              })}
            </div>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="connection-card">
            <div className="connection-indicator">
              <span />
              System Ready
            </div>
            <p>CloudOpt platform is running</p>
          </div>

          <div className="sidebar-version">
            <span>CloudOpt</span>
            <span>v2.0 · Development</span>
          </div>
        </div>
      </aside>
    </>
  )
}
