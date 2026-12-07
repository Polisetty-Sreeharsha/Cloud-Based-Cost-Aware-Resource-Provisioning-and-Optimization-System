
import { useEffect, useState } from 'react'

import {
  Cpu,
  MemoryStick,
  ArrowDownToLine,
  ArrowUpFromLine,
  Activity,
  Wifi,
  Server,
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
  Clock3,
} from 'lucide-react'

import {
  AreaChart,
  Area,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'

import { motion } from 'framer-motion'

const API_URL = 'http://127.0.0.1:8000'

export default function Resources() {
  const [metrics, setMetrics] = useState(null)
  const [history, setHistory] = useState([])
  const [status, setStatus] = useState('connecting')
  const [lastUpdated, setLastUpdated] = useState(null)

  useEffect(() => {
    let isMounted = true

    const fetchMetrics = async () => {
      try {
        // Fetch current resource metrics
        const metricsResponse = await fetch(`${API_URL}/metrics`)

        if (!metricsResponse.ok) {
          throw new Error('Metrics API request failed')
        }

        const metricsData = await metricsResponse.json()

        // Fetch persistent historical readings
        const historyResponse = await fetch(`${API_URL}/history?limit=100`)

        if (!historyResponse.ok) {
          throw new Error('History API request failed')
        }

        const historyData = await historyResponse.json()

        if (!isMounted) return

        setMetrics(metricsData)
        setHistory(
          historyData.metrics.map((item) => ({
            time: new Date(item.timestamp.replace(' ', 'T') + 'Z')
              .toLocaleTimeString(),
            cpu: Number(item.cpu_usage) || 0,
            memory: Number(item.memory_usage) || 0,
            networkIn: Number(item.network_in) || 0,
            networkOut: Number(item.network_out) || 0,
          }))
        )

        setStatus('connected')
        setLastUpdated(new Date())
      } catch (error) {
        console.error('Resource monitoring error:', error)

        if (isMounted) {
          setStatus('disconnected')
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

  const formatNumber = (value) => {
    const number = Number(value)
    return Number.isFinite(number) ? number.toFixed(1) : '--'
  }

  const resourceCards = [
    {
      title: 'CPU Utilization',
      value: metrics ? `${formatNumber(metrics.cpu_usage)}%` : '--',
      description: 'Processor usage',
      icon: Cpu,
      color: 'blue',
      health: Number(metrics?.cpu_usage) >= 85 ? 'High usage' : 'Normal',
    },
    {
      title: 'Memory Usage',
      value: metrics ? `${formatNumber(metrics.memory_usage)}%` : '--',
      description: 'System memory consumption',
      icon: MemoryStick,
      color: 'cyan',
      health: Number(metrics?.memory_usage) >= 85 ? 'High usage' : 'Normal',
    },
    {
      title: 'Network In',
      value: metrics ? formatNumber(metrics.network_in) : '--',
      description: 'Incoming transfer rate · MB/s',
      icon: ArrowDownToLine,
      color: 'purple',
      health: 'Monitoring',
    },
    {
      title: 'Network Out',
      value: metrics ? formatNumber(metrics.network_out) : '--',
      description: 'Outgoing transfer rate · MB/s',
      icon: ArrowUpFromLine,
      color: 'orange',
      health: 'Monitoring',
    },
  ]

  const getHealth = (value) => {
    if (!Number.isFinite(Number(value))) return 'Waiting for data'
    if (Number(value) >= 85) return 'High utilization'
    if (Number(value) >= 70) return 'Elevated utilization'
    return 'Healthy'
  }

  const healthItems = [
    { name: 'CPU', value: metrics?.cpu_usage },
    { name: 'Memory', value: metrics?.memory_usage },
  ]

  return (
    <div className="overview-page monitoring-page">
      <div className="page-heading">
        <div>
          <div className="eyebrow">
            <span className="eyebrow-dot" />
            INFRASTRUCTURE INTELLIGENCE
          </div>

          <h1>Resource Monitoring <span>✦</span></h1>

          <p>
            Monitor your system performance and resource utilization in real time.
          </p>
        </div>

        <div className="monitoring-live-status">
          <span className={`connection-dot ${status}`} />
          {status === 'connected'
            ? 'Live monitoring'
            : status === 'connecting'
              ? 'Connecting...'
              : 'Backend offline'}
        </div>
      </div>

      <div className="monitoring-summary panel">
        <div className="monitoring-summary-icon">
          <Activity size={24} />
        </div>

        <div className="monitoring-summary-text">
          <h3>Live Infrastructure Overview</h3>
          <p>
            Resource metrics are collected from your connected monitoring backend.
          </p>
        </div>

        <div className="monitoring-refresh">
          <RefreshCw size={15} />
          <span>Auto-refresh · 5 seconds</span>
        </div>
      </div>

      <div className="section-heading">
        <div>
          <h2>Resource Utilization</h2>
          <p>Current system performance</p>
        </div>
        <span className="sample-label">
          {status === 'connected' ? 'LIVE DATA' : 'WAITING FOR DATA'}
        </span>
      </div>

      <div className="metrics-grid">
        {resourceCards.map((item, index) => {
          const Icon = item.icon

          return (
            <motion.div
              className="metric-card"
              key={item.title}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.08 }}
              whileHover={{ y: -5 }}
            >
              <div className="metric-card-top">
                <div className={`metric-icon ${item.color}`}>
                  <Icon size={20} />
                </div>
                <span className="resource-live-dot" />
              </div>

              <p className="metric-title">{item.title}</p>
              <h3>{item.value}</h3>

              <div className="metric-footer">
                <span>{item.description}</span>
              </div>
            </motion.div>
          )
        })}
      </div>

      <div className="monitoring-charts-grid">
        <section className="panel monitoring-chart-panel">
          <div className="panel-heading">
            <div>
              <h3>CPU & Memory Performance</h3>
              <p>Persistent utilization history · Last 100 readings</p>
            </div>
            <Activity size={19} />
          </div>

          <div className="monitoring-legend">
            <span><i className="cpu-legend" /> CPU</span>
            <span><i className="memory-legend" /> Memory</span>
          </div>

          <div className="monitoring-chart">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={history}>
                <defs>
                  <linearGradient id="cpuFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="memoryFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#22d3ee" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#22d3ee" stopOpacity={0} />
                  </linearGradient>
                </defs>

                <CartesianGrid stroke="#25283a" vertical={false} />

                <XAxis
                  dataKey="time"
                  stroke="#777b91"
                  tickLine={false}
                  axisLine={false}
                  minTickGap={25}
                />

                <YAxis
                  domain={[0, 100]}
                  stroke="#777b91"
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(value) => `${value}%`}
                />

                <Tooltip
                  contentStyle={{
                    background: '#171a2b',
                    border: '1px solid #30334b',
                    borderRadius: '12px',
                    color: '#fff',
                  }}
                  formatter={(value) => [`${Number(value).toFixed(1)}%`]}
                />

                <Area
                  type="monotone"
                  dataKey="cpu"
                  name="CPU"
                  stroke="#9b7bff"
                  strokeWidth={2.5}
                  fill="url(#cpuFill)"
                  isAnimationActive={false}
                />

                <Area
                  type="monotone"
                  dataKey="memory"
                  name="Memory"
                  stroke="#22d3ee"
                  strokeWidth={2.5}
                  fill="url(#memoryFill)"
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="panel monitoring-chart-panel">
          <div className="panel-heading">
            <div>
              <h3>Network Traffic</h3>
              <p>Network transfer rate · MB/s</p>
            </div>
            <Wifi size={19} />
          </div>

          <div className="monitoring-legend">
            <span><i className="network-in-legend" /> Network In</span>
            <span><i className="network-out-legend" /> Network Out</span>
          </div>

          <div className="monitoring-chart">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={history}>
                <CartesianGrid stroke="#25283a" vertical={false} />

                <XAxis
                  dataKey="time"
                  stroke="#777b91"
                  tickLine={false}
                  axisLine={false}
                  minTickGap={25}
                />

                <YAxis
                  stroke="#777b91"
                  tickLine={false}
                  axisLine={false}
                />

                <Tooltip
                  contentStyle={{
                    background: '#171a2b',
                    border: '1px solid #30334b',
                    borderRadius: '12px',
                    color: '#fff',
                  }}
                />

                <Line
                  type="monotone"
                  dataKey="networkIn"
                  name="Network In"
                  stroke="#9b7bff"
                  strokeWidth={2.5}
                  dot={false}
                  isAnimationActive={false}
                />

                <Line
                  type="monotone"
                  dataKey="networkOut"
                  name="Network Out"
                  stroke="#f59e0b"
                  strokeWidth={2.5}
                  dot={false}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      <section className="panel resource-health-panel">
        <div className="panel-heading">
          <div>
            <h3>Resource Health</h3>
            <p>Utilization-based status indicators</p>
          </div>
          <Server size={19} />
        </div>

        <div className="resource-health-list">
          {healthItems.map((item) => {
            const value = Number(item.value)
            const valid = Number.isFinite(value)
            const high = valid && value >= 85
            const elevated = valid && value >= 70 && value < 85

            return (
              <div className="resource-health-item" key={item.name}>
                <div className="health-item-name">
                  <span>{item.name}</span>
                  <strong>{valid ? `${formatNumber(value)}%` : '--'}</strong>
                </div>

                <div className="health-progress-track">
                  <div
                    className={`health-progress-fill ${high ? 'high' : elevated ? 'elevated' : ''}`}
                    style={{ width: `${valid ? Math.min(Math.max(value, 0), 100) : 0}%` }}
                  />
                </div>

                <div className="health-item-status">
                  {high ? (
                    <AlertTriangle size={15} />
                  ) : (
                    <CheckCircle2 size={15} />
                  )}
                  {getHealth(item.value)}
                </div>
              </div>
            )
          })}
        </div>
      </section>

      <div className="bottom-status">
        <span>
          <i />
          {status === 'connected'
            ? 'Resource monitoring active'
            : status === 'connecting'
              ? 'Connecting to monitoring backend'
              : 'Backend disconnected'}
        </span>

        <span>
          <Clock3 size={13} />
          {lastUpdated
            ? `Last updated: ${lastUpdated.toLocaleTimeString()}`
            : 'Waiting for first reading'}
        </span>
      </div>
    </div>
  )
}
