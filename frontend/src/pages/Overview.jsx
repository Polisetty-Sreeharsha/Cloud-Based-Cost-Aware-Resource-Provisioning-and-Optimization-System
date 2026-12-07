
import { useEffect, useState } from 'react'

import {
  Activity,
  Cpu,
  MemoryStick,
  Wallet,
  ArrowUpRight,
  ArrowDownRight,
  Server,
  Zap,
  Clock3,
  MoreHorizontal,
  RefreshCw,
  Wifi,
} from 'lucide-react'

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'

import { motion } from 'framer-motion'

const API_URL = 'http://127.0.0.1:8000/metrics'

const costData = [
  { day: 'Mon', actual: 320, predicted: 300 },
  { day: 'Tue', actual: 380, predicted: 350 },
  { day: 'Wed', actual: 340, predicted: 365 },
  { day: 'Thu', actual: 420, predicted: 390 },
  { day: 'Fri', actual: 390, predicted: 410 },
  { day: 'Sat', actual: 460, predicted: 430 },
  { day: 'Sun', actual: 430, predicted: 450 },
]

const activities = [
  {
    title: 'Optimization opportunity detected',
    description: 'An underutilized compute resource was identified.',
    time: 'Demo activity',
    type: 'purple',
  },
  {
    title: 'Cost forecast updated',
    description: 'Your projected monthly spending was recalculated.',
    time: 'Demo activity',
    type: 'blue',
  },
  {
    title: 'Resource monitoring active',
    description: 'Monitoring data is available for analysis.',
    time: 'Demo activity',
    type: 'green',
  },
]

export default function Overview() {
  const [liveData, setLiveData] = useState(null)
  const [apiStatus, setApiStatus] = useState('connecting')
  const [lastUpdated, setLastUpdated] = useState(null)

  useEffect(() => {
    let isMounted = true

    const fetchMetrics = async () => {
      try {
        const response = await fetch(API_URL)

        if (!response.ok) {
          throw new Error('Unable to fetch metrics')
        }

        const data = await response.json()

        if (isMounted) {
          setLiveData(data)
          setApiStatus('connected')
          setLastUpdated(new Date())
        }
      } catch (error) {
        console.error('Metrics API error:', error)

        if (isMounted) {
          setApiStatus('disconnected')
        }
      }
    }

    fetchMetrics()

    const interval = setInterval(fetchMetrics, 5000)

    return () => {
      isMounted = false
      clearInterval(interval)
    }
  }, [])

  const formatCurrency = (value) => {
    const number = Number(value)

    return Number.isFinite(number)
      ? `$${number.toFixed(2)}`
      : '--'
  }

  const formatPercentage = (value) => {
    const number = Number(value)

    return Number.isFinite(number)
      ? `${number.toFixed(1)}%`
      : '--'
  }

  const formatNetwork = (value) => {
    const number = Number(value)

    return Number.isFinite(number)
      ? number.toFixed(2)
      : '--'
  }

  const metrics = [
    {
      title: 'Estimated Monthly Cost',
      value: liveData
        ? formatCurrency(liveData.estimated_monthly_cost)
        : '--',
      description: 'Backend cost estimate',
      icon: Wallet,
      color: 'purple',
    },
    {
      title: 'CPU Utilization',
      value: liveData ? formatPercentage(liveData.cpu_usage) : '--',
      description: 'Live system usage',
      icon: Cpu,
      color: 'blue',
    },
    {
      title: 'Memory Usage',
      value: liveData ? formatPercentage(liveData.memory_usage) : '--',
      description: 'Live system usage',
      icon: MemoryStick,
      color: 'cyan',
    },
    {
      title: 'Network In',
      value: liveData ? formatNetwork(liveData.network_in) : '--',
      description: 'Incoming network activity',
      icon: Wifi,
      color: 'orange',
    },
  ]

  return (
    <div className="overview-page">
      <div className="page-heading">
        <div>
          <div className="eyebrow">
            <span className="eyebrow-dot" />
            CLOUD INTELLIGENCE PLATFORM
          </div>

          <h1>
            Good evening, Administrator <span>✦</span>
          </h1>

          <p>
            Here's what's happening with your cloud infrastructure today.
          </p>
        </div>

        <button className="date-button">
          <Clock3 size={16} />
          Last 7 days
        </button>
      </div>

      <div className="overview-banner">
        <div className="banner-content">
          <div className="banner-tag">
            <Zap size={14} />
            INTELLIGENT OPTIMIZATION
          </div>

          <h2>Make your cloud work smarter.</h2>

          <p>
            Discover opportunities, simulate infrastructure changes,
            and optimize your cloud resources with confidence.
          </p>

          <button className="banner-button">
            Explore Optimization <ArrowUpRight size={16} />
          </button>
        </div>

        <div className="banner-orb">
          <div className="orb-ring ring-one" />
          <div className="orb-ring ring-two" />

          <div className="orb-core">
            <Activity size={43} />
          </div>

          <div className="orb-node node-one" />
          <div className="orb-node node-two" />
          <div className="orb-node node-three" />
        </div>
      </div>

      <div className="section-heading">
        <div>
          <h2>Infrastructure Overview</h2>
          <p>Your live system performance at a glance</p>
        </div>

        <span className="sample-label">
          {apiStatus === 'connected'
            ? 'LIVE LOCAL METRICS'
            : apiStatus === 'connecting'
              ? 'CONNECTING...'
              : 'API OFFLINE'}
        </span>
      </div>

      <div className="metrics-grid">
        {metrics.map((metric, index) => {
          const Icon = metric.icon

          return (
            <motion.div
              className="metric-card"
              key={metric.title}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.08 }}
              whileHover={{ y: -5 }}
            >
              <div className="metric-card-top">
                <div className={`metric-icon ${metric.color}`}>
                  <Icon size={20} />
                </div>

                <button
                  className="icon-more"
                  aria-label="More options"
                >
                  <MoreHorizontal size={19} />
                </button>
              </div>

              <p className="metric-title">{metric.title}</p>

              <h3>{metric.value}</h3>

              <div className="metric-footer">
                <span className="metric-change">
                  {apiStatus === 'connected' ? (
                    <ArrowUpRight size={15} />
                  ) : null}
                  {apiStatus === 'connected' ? 'LIVE' : 'WAITING'}
                </span>

                <span>{metric.description}</span>
              </div>
            </motion.div>
          )
        })}
      </div>

      <div className="dashboard-grid">
        <section className="panel cost-panel">
          <div className="panel-heading">
            <div>
              <h3>Cloud Spending Trends</h3>
              <p>Illustrative actual and predicted spending</p>
            </div>

            <button
              className="icon-more"
              aria-label="Chart options"
            >
              <MoreHorizontal size={20} />
            </button>
          </div>

          <div className="chart-summary">
            <div>
              <span>Estimated monthly cost</span>
              <strong>
                {liveData
                  ? formatCurrency(liveData.estimated_monthly_cost)
                  : '--'}
              </strong>
            </div>

            <div className="chart-legend">
              <span><i className="legend-actual" /> Actual</span>
              <span><i className="legend-predicted" /> Predicted</span>
            </div>
          </div>

          <div className="chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={costData}>
                <defs>
                  <linearGradient
                    id="actualGradient"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                  </linearGradient>

                  <linearGradient
                    id="predictedGradient"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="0%" stopColor="#22d3ee" stopOpacity={0.18} />
                    <stop offset="95%" stopColor="#22d3ee" stopOpacity={0} />
                  </linearGradient>
                </defs>

                <CartesianGrid stroke="#25283a" vertical={false} />

                <XAxis
                  dataKey="day"
                  stroke="#777b91"
                  tickLine={false}
                  axisLine={false}
                />

                <YAxis
                  stroke="#777b91"
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(value) => `$${value}`}
                />

                <Tooltip
                  contentStyle={{
                    background: '#171a2b',
                    border: '1px solid #30334b',
                    borderRadius: '12px',
                    color: '#fff',
                  }}
                  formatter={(value) => [`$${value}`, '']}
                />

                <Area
                  type="monotone"
                  dataKey="actual"
                  stroke="#9b7bff"
                  strokeWidth={2.5}
                  fill="url(#actualGradient)"
                />

                <Area
                  type="monotone"
                  dataKey="predicted"
                  stroke="#22d3ee"
                  strokeWidth={2}
                  strokeDasharray="5 5"
                  fill="url(#predictedGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="panel activity-panel">
          <div className="panel-heading">
            <div>
              <h3>Recent Activity</h3>
              <p>Sample platform activity</p>
            </div>

            <button className="text-button">View all</button>
          </div>

          <div className="activity-list">
            {activities.map((activity) => (
              <div className="activity-item" key={activity.title}>
                <div className={`activity-icon ${activity.type}`}>
                  <Activity size={17} />
                </div>

                <div className="activity-info">
                  <strong>{activity.title}</strong>
                  <p>{activity.description}</p>
                  <span>{activity.time}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      <div className="bottom-status">
        <span>
          <i />
          {apiStatus === 'connected'
            ? 'Backend connected · Live metrics updating'
            : apiStatus === 'connecting'
              ? 'Connecting to backend...'
              : 'Backend disconnected · Check FastAPI server'}
        </span>

        <span>
          {lastUpdated
            ? `Last updated: ${lastUpdated.toLocaleTimeString()}`
            : 'Waiting for first update'}
        </span>
      </div>
    </div>
  )
}
