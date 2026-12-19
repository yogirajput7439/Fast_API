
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

      <aside className="dashboard-sidebar">
        <Link to="/" className="dashboard-brand">
          JobSeeker<span>.</span>
        </Link>

        <p className="sidebar-label">CANDIDATE MENU</p>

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
          <div className="sidebar-help">
            <span>Looking for your next role?</span>
            <p>Explore the latest opportunities.</p>
          </div>

          <Link to="/jobs" className="sidebar-browse">
            + Browse Jobs
          </Link>
        </div>
      </aside>

      <section className="dashboard-main">

        <header className="dashboard-header">
          <div>
            <span className="dashboard-eyebrow">CANDIDATE WORKSPACE</span>
            <h1>My Dashboard</h1>
            <p>Manage your career and applications in one place.</p>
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

        <section className="dashboard-welcome">
          <div className="welcome-content">
            <span>YOUR CAREER JOURNEY</span>
            <h2>Welcome back, {userName}!</h2>
            <p>
              Keep track of your applications and discover
              opportunities for your next career move.
            </p>

            <Link to="/jobs">Explore Jobs →</Link>
          </div>

          <div className="welcome-decoration">
            <div className="welcome-decoration-icon">↗</div>
            <span>Build your next opportunity</span>
          </div>
        </section>

        {error && (
          <div className="dashboard-error">
            {error}
          </div>
        )}

        <section className="dashboard-stats">

          <article className="stat-card stat-total">
            <div className="stat-card-top">
              <span>Total Applications</span>
              <span className="stat-icon">▤</span>
            </div>
            <h2>{loading ? '...' : totalApplications}</h2>
            <p>Jobs you have applied for</p>
          </article>

          <article className="stat-card stat-pending">
            <div className="stat-card-top">
              <span>Pending Applications</span>
              <span className="stat-icon">◷</span>
            </div>
            <h2>{loading ? '...' : pendingApplications}</h2>
            <p>Waiting for a response</p>
          </article>

          <article className="stat-card stat-reviewed">
            <div className="stat-card-top">
              <span>Reviewed Applications</span>
              <span className="stat-icon">✓</span>
            </div>
            <h2>{loading ? '...' : reviewedApplications}</h2>
            <p>Applications reviewed</p>
          </article>

          <article className="stat-card stat-accepted">
            <div className="stat-card-top">
              <span>Accepted Applications</span>
              <span className="stat-icon">★</span>
            </div>
            <h2>{loading ? '...' : acceptedApplications}</h2>
            <p>Positive responses received</p>
          </article>

        </section>

        <section className="dashboard-panel" id="applications">

          <div className="dashboard-panel-heading">
            <div>
              <span className="dashboard-section-label">APPLICATION TRACKER</span>
              <h2>My Applications</h2>
              <p>Monitor the progress of your job applications.</p>
            </div>

            <span className="application-count">
              {totalApplications} Applications
            </span>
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
                    <td colSpan="5" className="dashboard-table-message">
                      Loading your applications...
                    </td>
                  </tr>
                ) : applications.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="dashboard-table-message">
                      <strong>No applications yet</strong>
                      <p>Start exploring jobs to find your next opportunity.</p>
                      <Link to="/jobs">Browse available jobs →</Link>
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
                          <span className={`application-status ${status.toLowerCase()}`}>
                            {status}
                          </span>
                        </td>

                        <td>
                          <Link
                            className="application-view-link"
                            to={`/jobs/${application.job_id}`}
                          >
                            View details →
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

        <section className="dashboard-panel profile-panel" id="profile">

          <div className="dashboard-panel-heading">
            <div>
              <span className="dashboard-section-label">ACCOUNT INFORMATION</span>
              <h2>Profile Overview</h2>
              <p>Your registered candidate information.</p>
            </div>
          </div>

          <div className="profile-information">
            <div className="profile-user-summary">
              <div className="dashboard-avatar profile-large-avatar">
                {getInitials(userName)}
              </div>
              <div>
                <strong>{profile.name || 'Not available'}</strong>
                <span>Candidate Profile</span>
              </div>
            </div>

            <div className="profile-detail-grid">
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
          </div>
        </section>

        <footer className="dashboard-footer">
          <span>JobSeeker Candidate Workspace</span>
          <Link to="/jobs">Find more opportunities →</Link>
        </footer>

      </section>
    </main>
  )
}

export default Dashboard
