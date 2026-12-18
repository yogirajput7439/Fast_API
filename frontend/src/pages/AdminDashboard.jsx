
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import API from '../services/api'

function AdminDashboard() {
  const [admin, setAdmin] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [stats, setStats] = useState({
    total_jobs: 0,
    total_applications: 0,
    total_candidates: 0,
    pending_reviews: 0,
  })

  const [applications, setApplications] = useState([])
  const [applicationsLoading, setApplicationsLoading] = useState(false)
  const [applicationsError, setApplicationsError] = useState('')

const fetchApplicants = async (jobId) => {
  try {
    setApplicationsLoading(true)
    setApplicationsError('')

    const response = await API.get(
      `/admin/jobs/${jobId}/applicants`
    )

    setApplications(response.data)

  } catch (err) {
    setApplicationsError(
      err.response?.data?.detail || 'Failed to fetch applicants'
    )
  } finally {
    setApplicationsLoading(false)
  }
}

  useEffect(() => {
    const fetchAdminDashboard = async () => {
      try {
        const response = await API.get('/admin/dashboard')
        console.log('Admin API Response:', response.data)
        console.log('Logged-in User:', localStorage.getItem('user'))
        setAdmin(response.data)
        setStats({
          total_jobs: response.data.total_jobs,
          total_applications: response.data.total_applications,
          total_candidates: response.data.total_candidates,
          pending_reviews: response.data.pending_reviews,
        })
      } catch (err) {
        setError(
          err.response?.data?.detail ||
          'Failed to load admin dashboard'
        )
      } finally {
        setLoading(false)
      }

    }

    fetchAdminDashboard()
  }, [])

  if (loading) {
    return <p>Loading admin dashboard...</p>
  }

  if (error) {
    return <p className="error-message">{error}</p>
  }

  return (
    <main className="admin-dashboard">

      <aside className="admin-sidebar">
        <div className="admin-brand">
          JobSeeker<span>.</span>
        </div>

        <p className="admin-sidebar-label">ADMIN PANEL</p>

        <Link to="/admin" className="admin-nav-link active">
          <span>▦</span> Overview
        </Link>

        <a href="#jobs" className="admin-nav-link">
          <span>▤</span> Manage Jobs
        </a>

        <a href="#applications" className="admin-nav-link">
          <span>◉</span> Applications
        </a>

        <a href="#candidates" className="admin-nav-link">
          <span>♙</span> Candidates
        </a>

        <div className="admin-sidebar-bottom">
          <Link to="/jobs" className="admin-view-site">
            View Website →
          </Link>
        </div>
      </aside>

      <section className="admin-main">

        <header className="admin-header">
          <div>
            <span className="admin-eyebrow">
              MANAGEMENT WORKSPACE
            </span>
            <h1>Admin Dashboard</h1>
          </div>

          <div className="admin-profile">
            <div className="admin-avatar">
              {admin?.['Admin Name']?.charAt(0) || 'A'}
            </div>

            <div>
              <strong>{admin?.['Admin Name'] || 'Administrator'}</strong>
              <span>{admin?.Role || 'System Admin'}</span>
            </div>
          </div>
        </header>

        <section className="admin-welcome">
          <div>
            <span>JOBSEEKER MANAGEMENT</span>
            <h2>
              Welcome, {admin?.['Admin Name'] || 'Administrator'}.
            </h2>
            <p>
              Monitor job postings, review applications and
              manage your recruitment platform.
            </p>
          </div>

          <Link to="/jobs">View Job Portal →</Link>
        </section>

        <section className="admin-stats">
          <article className="admin-stat-card">
            <span>Total Jobs</span>
            <h2>{stats.total_jobs}</h2>
            <p>Published opportunities</p>
          </article>

          <article className="admin-stat-card">
            <span>Total Applications</span>
            <h2>{stats.total_applications}</h2>
            <p>Received applications</p>
          </article>

          <article className="admin-stat-card">
            <span>Total Candidates</span>
            <h2>{stats.total_candidates}</h2>
            <p>Registered job seekers</p>
          </article>

          <article className="admin-stat-card">
            <span>Pending Reviews</span>
            <h2>{stats.pending_reviews}</h2>
            <p>Awaiting admin action</p>
          </article>
        </section>

        <section className="admin-panel" id="jobs">
          <div className="admin-panel-heading">
            <div>
              <h2>Job Management</h2>
              <p>Manage opportunities published on the platform.</p>
            </div>

            <Link to="/jobs" className="admin-primary-btn">
              + Manage Jobs
            </Link>
          </div>

          <div className="admin-job-summary">
            <div>
              <span className="admin-summary-icon">▤</span>
              <div>
                <strong>Published Jobs</strong>
                <p>Currently active job listings</p>
              </div>
            </div>
            <strong>{stats.total_jobs}</strong>
          </div>

          <div className="admin-job-summary">
            <div>
              <span className="admin-summary-icon">◷</span>
              <div>
                <strong>Recent Applications</strong>
                <p>Applications received by employers</p>
              </div>
            </div>
            <strong>{stats.total_applications}</strong>
          </div>
        </section>

        <section className="admin-panel" id="applications">
          <div className="admin-panel-heading">
            <div>
              <h2>Recent Applications</h2>
              <p>Review candidate applications and their status.</p>
            </div>
            <span className="admin-count">4 Recent</span>
          </div>

          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Candidate</th>
                  <th>Position</th>
                  <th>Company</th>
                  <th>Applied Date</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {applications.map((application) => (
                  <tr key={application.id}>
                    <td><strong>{application.name}</strong></td>
                    <td>{application.position}</td>
                    <td>{application.company}</td>
                    <td>{application.date}</td>
                    <td>
                      <span className={`admin-status ${application.status.toLowerCase()}`}>
                        {application.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="admin-panel" id="candidates">
          <div className="admin-panel-heading">
            <div>
              <h2>Candidate Overview</h2>
              <p>Monitor registered candidates on JobSeeker.</p>
            </div>
          </div>

          <div className="admin-candidate-card">
            <div className="candidate-avatar">98</div>
            <div>
              <strong>Registered Candidates</strong>
              <p>Job seekers using the platform</p>
            </div>
            <span>98 Users</span>
          </div>
        </section>

      </section>
    </main>
  )
}

export default AdminDashboard
