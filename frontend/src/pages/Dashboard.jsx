
import { Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import API from '../services/api'

function Dashboard() {
  const [profile, setProfile] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('user')) || {}
    } catch {
      return {}
    }
  })

  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchDashboardData = async () => {
      setLoading(true)
      setError('')

      try {
        const [profileResult, applicationsResult] =
          await Promise.allSettled([
            API.get('/user/me'),
            API.get('/applications/my'),
          ])

        if (profileResult.status === 'fulfilled') {
          setProfile(profileResult.value.data)
        }

        if (applicationsResult.status === 'fulfilled') {
          setApplications(
            Array.isArray(applicationsResult.value.data)
              ? applicationsResult.value.data
              : []
          )
        } else {
          setError('Unable to load your applications. Please try again.')
        }

      } catch {
        setError('Unable to load dashboard data.')
      } finally {
        setLoading(false)
      }
    }

    fetchDashboardData()
  }, [])

  const getStatus = (status) => {
    const normalized = (status || 'pending').toLowerCase()

    return normalized.charAt(0).toUpperCase() + normalized.slice(1)
  }

  const getDate = (date) => {
    if (!date) return '-'

    const parsedDate = new Date(date)

    if (Number.isNaN(parsedDate.getTime())) return '-'

    return parsedDate.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })
  }

  const getInitials = (name) => {
    return (name || 'User')
      .split(' ')
      .filter(Boolean)
      .map((word) => word[0])
      .join('')
      .slice(0, 2)
      .toUpperCase()
  }

  const totalApplications = applications.length

  const pendingApplications = applications.filter(
    (app) => app.status?.toLowerCase() === 'pending'
  ).length

  const reviewedApplications = applications.filter(
    (app) => app.status?.toLowerCase() === 'reviewed'
  ).length

  const acceptedApplications = applications.filter(
    (app) => app.status?.toLowerCase() === 'accepted'
  ).length

  const userName = profile.name || 'User'

  return (
    <main className="dashboard-page">

      {/* Sidebar */}
      <aside className="dashboard-sidebar">
        <div className="dashboard-brand">
          JobSeeker<span>.</span>
        </div>

        <p className="sidebar-label">WORKSPACE</p>

        <Link to="/dashboard" className="sidebar-link active">
          <span>▦</span> Overview
        </Link>

        <a href="#applications" className="sidebar-link">
          <span>▤</span> My Applications
        </a>

        <a href="#profile" className="sidebar-link">
          <span>◉</span> My Profile
        </a>

        <div className="sidebar-bottom">
          <Link to="/jobs" className="sidebar-browse">
            + Browse Jobs
          </Link>
        </div>
      </aside>

      {/* Main Dashboard */}
      <section className="dashboard-main">

        <header className="dashboard-header">
          <div>
            <span className="dashboard-eyebrow">CANDIDATE WORKSPACE</span>
            <h1>Dashboard</h1>
          </div>

          <div className="dashboard-user">
            <div className="dashboard-avatar">
              {getInitials(userName)}
            </div>

            <div>
              <strong>{userName}</strong>
              <span>Job Seeker</span>
            </div>
          </div>
        </header>

        {/* Welcome */}
        <section className="dashboard-welcome">
          <div>
            <span>YOUR CAREER JOURNEY</span>
            <h2>Welcome back, {userName}!</h2>
            <p>
              Keep track of your applications and discover
              opportunities for your next career move.
            </p>
          </div>

          <Link to="/jobs">Explore Jobs →</Link>
        </section>

        {error && (
          <p style={{ color: '#dc2626', margin: '15px 0' }}>
            {error}
          </p>
        )}

        {/* Statistics */}
        <section className="dashboard-stats">

          <article className="stat-card">
            <span>Total Applications</span>
            <h2>{loading ? '...' : String(totalApplications).padStart(2, '0')}</h2>
            <p>Jobs you have applied for</p>
          </article>

          <article className="stat-card">
            <span>Pending Applications</span>
            <h2>{loading ? '...' : String(pendingApplications).padStart(2, '0')}</h2>
            <p>Waiting for a response</p>
          </article>

          <article className="stat-card">
            <span>Reviewed Applications</span>
            <h2>{loading ? '...' : String(reviewedApplications).padStart(2, '0')}</h2>
            <p>Applications reviewed</p>
          </article>

          <article className="stat-card">
            <span>Accepted Applications</span>
            <h2>{loading ? '...' : String(acceptedApplications).padStart(2, '0')}</h2>
            <p>Positive responses received</p>
          </article>

        </section>

        {/* Applications */}
        <section className="dashboard-panel" id="applications">

          <div className="dashboard-panel-heading">
            <div>
              <h2>Recent Applications</h2>
              <p>Track the status of your job applications.</p>
            </div>

            <span>{totalApplications} Applications</span>
          </div>

          <div className="application-table-wrapper">
            <table className="application-table">

              <thead>
                <tr>
                  <th>Job & Company</th>
                  <th>Location</th>
                  <th>Applied Date</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>

                {loading ? (
                  <tr>
                    <td colSpan="5" style={{ textAlign: 'center' }}>
                      Loading applications...
                    </td>
                  </tr>
                ) : applications.length === 0 ? (
                  <tr>
                    <td colSpan="5" style={{ textAlign: 'center' }}>
                      No applications found. Start applying for jobs!
                      <br />
                      <Link to="/jobs">Explore Jobs →</Link>
                    </td>
                  </tr>
                ) : (
                  applications.map((application) => {
                    const status = getStatus(application.status)

                    return (
                      <tr key={application.id}>
                        <td>
                          <strong>{application.job_title}</strong>
                          <span>{application.company}</span>
                        </td>

                        <td>{application.location || '-'}</td>

                        <td>{getDate(application.applied_at)}</td>

                        <td>
                          <span
                            className={`application-status ${status.toLowerCase()}`}
                          >
                            {status}
                          </span>
                        </td>

                        <td>
                          <Link to={`/jobs/${application.job_id}`}>
                            View
                          </Link>
                        </td>
                      </tr>
                    )
                  })
                )}

              </tbody>
            </table>
          </div>
        </section>

        {/* Profile */}
        <section className="dashboard-panel profile-panel" id="profile">

          <div>
            <h2>Profile Overview</h2>
            <p>Your candidate information.</p>
          </div>

          <div className="profile-information">

            <div>
              <span>Full Name</span>
              <strong>{profile.name || 'Not available'}</strong>
            </div>

            <div>
              <span>Email Address</span>
              <strong>{profile.email || 'Not available'}</strong>
            </div>

            <div>
              <span>Account Type</span>
              <strong>
                {profile.role === 'admin' ? 'Admin' : 'Job Seeker'}
              </strong>
            </div>

          </div>
        </section>

      </section>
    </main>
  )
}

export default Dashboard
