
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import {
  Activity,
  Cpu,
  MemoryStick,
  RefreshCw,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  Info,
  Zap,
  Clock,
  ArrowUpRight,
} from 'lucide-react'

const API_URL = 'http://127.0.0.1:8000/recommendations'

function Optimization() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchRecommendations = async () => {
    try {
      setError('')
      const response = await fetch(API_URL)

      if (!response.ok) {
        throw new Error('Unable to retrieve optimization analysis.')
      }

      const result = await response.json()
      setData(result)
    } catch (err) {
      setError(err.message || 'Backend connection failed.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchRecommendations()
    const interval = setInterval(fetchRecommendations, 10000)

    return () => clearInterval(interval)
  }, [])

  const getSeverity = (severity) => {
    if (severity === 'high') return 'high'
    if (severity === 'medium') return 'medium'
    return 'low'
  }

  const getIcon = (severity) => {
    if (severity === 'high') return <AlertTriangle size={19} />
    if (severity === 'medium') return <Info size={19} />
    return <CheckCircle2 size={19} />
  }

  return (
    <div className="optimization-page">
      <div className="page-heading">
        <div>
          <div className="eyebrow">INTELLIGENT RESOURCE MANAGEMENT</div>
          <h1>Optimization Center</h1>
          <p>
            Analyze resource utilization and discover actionable optimization
            opportunities.
          </p>
        </div>

        <button
          className="refresh-button"
          onClick={fetchRecommendations}
          disabled={loading}
        >
          <RefreshCw size={16} className={loading ? 'spin' : ''} />
          Refresh Analysis
        </button>
      </div>

      {error && (
        <div className="optimization-error">
          <AlertTriangle size={18} />
          <span>{error} Make sure the FastAPI backend is running.</span>
          <button onClick={fetchRecommendations}>Retry</button>
        </div>
      )}

      {loading && !data ? (
        <div className="optimization-loading">
          <RefreshCw size={24} className="spin" />
          <p>Analyzing system resources...</p>
        </div>
      ) : data ? (
        <>
          <div className="optimization-status">
            <div className="status-icon">
              <ShieldCheck size={23} />
            </div>
            <div>
              <span>OPTIMIZATION ENGINE</span>
              <h3>Resource Analysis Active</h3>
              <p>Latest analysis from your local system metrics</p>
            </div>
            <div className="status-live">
              <span />
              LIVE
            </div>
          </div>

          <div className="optimization-metrics">
            <motion.div
              className="optimization-metric-card"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <div className="metric-card-top">
                <span>CPU UTILIZATION</span>
                <Cpu size={19} />
              </div>
              <h2>{Number(data.cpu_usage).toFixed(1)}<small>%</small></h2>
              <div className="metric-progress">
                <div
                  style={{
                    width: `${Math.min(Number(data.cpu_usage) || 0, 100)}%`,
                  }}
                />
              </div>
              <p>Current processor utilization</p>
            </motion.div>

            <motion.div
              className="optimization-metric-card"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <div className="metric-card-top">
                <span>MEMORY UTILIZATION</span>
                <MemoryStick size={19} />
              </div>
              <h2>{Number(data.memory_usage).toFixed(1)}<small>%</small></h2>
              <div className="metric-progress memory-progress">
                <div
                  style={{
                    width: `${Math.min(Number(data.memory_usage) || 0, 100)}%`,
                  }}
                />
              </div>
              <p>Current system memory utilization</p>
            </motion.div>

            <motion.div
              className="optimization-metric-card"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <div className="metric-card-top">
                <span>OPPORTUNITIES</span>
                <Zap size={19} />
              </div>
              <h2>{data.recommendation_count ?? 0}</h2>
              <p>Recommendations identified by the engine</p>
              <div className="metric-note">
                <Activity size={14} />
                Updated automatically
              </div>
            </motion.div>
          </div>

          <div className="recommendations-section">
            <div className="section-heading">
              <div>
                <div className="eyebrow">AI-ASSISTED ANALYSIS</div>
                <h2>Optimization Recommendations</h2>
                <p>Review the suggestions generated from current utilization.</p>
              </div>
              <span className="recommendation-count">
                {data.recommendations?.length ?? 0} RESULTS
              </span>
            </div>

            <div className="recommendation-list">
              {data.recommendations?.length > 0 ? (
                data.recommendations.map((item, index) => {
                  const severity = getSeverity(item.severity)

                  return (
                    <motion.div
                      className={`recommendation-card severity-${severity}`}
                      key={`${item.title}-${index}`}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.08 }}
                    >
                      <div className="recommendation-icon">
                        {getIcon(severity)}
                      </div>

                      <div className="recommendation-content">
                        <div className="recommendation-title-row">
                          <h3>{item.title}</h3>
                          <span className={`severity-badge ${severity}`}>
                            {severity.toUpperCase()} PRIORITY
                          </span>
                        </div>

                        <p>{item.description}</p>

                        <div className="recommendation-suggestion">
                          <Zap size={15} />
                          <span>{item.recommendation}</span>
                        </div>

                        <div className="recommendation-footer">
                          <span>
                            <Activity size={13} />
                            {item.type || 'SYSTEM'}
                          </span>
                          <span>
                            <ShieldCheck size={13} />
                            Suggestion only · No changes applied
                          </span>
                        </div>
                      </div>

                      <ArrowUpRight className="recommendation-arrow" size={18} />
                    </motion.div>
                  )
                })
              ) : (
                <div className="empty-recommendations">
                  <CheckCircle2 size={28} />
                  <h3>No recommendations available</h3>
                  <p>The engine has not returned any optimization suggestions.</p>
                </div>
              )}
            </div>
          </div>

          <div className="optimization-note">
            <Info size={18} />
            <div>
              <strong>Safe optimization mode</strong>
              <p>
                CloudOpt currently analyzes resource usage and provides
                recommendations only. It does not terminate processes, modify
                system settings, or change cloud infrastructure automatically.
              </p>
            </div>
          </div>
        </>
      ) : null}
    </div>
  )
}

export default Optimization
