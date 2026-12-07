
import { Menu, Search, Bell, ChevronDown } from 'lucide-react'
import { useLocation } from 'react-router-dom'

const pageNames = {
  '/': 'Overview',
  '/resources': 'Resource Monitoring',
  '/cost-analytics': 'Cost Analytics',
  '/predictive': 'Predictive Intelligence',
  '/simulator': 'What-if Simulator',
  '/optimization': 'Optimization Engine',
  '/root-cause': 'Root Cause Analysis',
  '/autonomous': 'Autonomous Optimization',
  '/verification': 'Verification & Rollback',
  '/learning': 'Optimization Learning',
  '/alerts': 'Alerts & Notifications',
  '/settings': 'Settings',
}

export default function Topbar({ onMenuClick }) {
  const location = useLocation()
  const pageTitle = pageNames[location.pathname] || 'CloudOpt'

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button className="menu-button" onClick={onMenuClick}>
          <Menu size={21} />
        </button>

        <div className="breadcrumb">
          <span>Workspace</span>
          <span className="breadcrumb-divider">/</span>
          <strong>{pageTitle}</strong>
        </div>
      </div>

      <div className="topbar-right">
        <div className="topbar-search">
          <Search size={17} />
          <input placeholder="Search anything..." />
          <kbd>⌘ K</kbd>
        </div>

        <button className="notification-button" aria-label="Notifications">
          <Bell size={19} />
          <span className="notification-dot" />
        </button>

        <div className="profile-menu">
          <div className="profile-avatar">A</div>
          <div className="profile-details">
            <strong>Administrator</strong>
            <span>Cloud Engineer</span>
          </div>
          <ChevronDown size={16} />
        </div>
      </div>
    </header>
  )
}
