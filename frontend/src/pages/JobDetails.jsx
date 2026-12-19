
import { Link, useParams, useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import API from '../services/api'

function JobDetails() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [job, setJob] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [applying, setApplying] = useState(false)
  const [message, setMessage] = useState('')
  const [applicationError, setApplicationError] = useState('')

  useEffect(() => {
    const fetchJob = async () => {
      setLoading(true)
      setError('')
      setJob(null)

      try {
        const response = await API.get(`/jobs/${id}`)
        setJob(response.data)
      } catch (err) {
        setError(
          err.response?.data?.detail || 'Unable to load job details.'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchJob()
  }, [id])

  const handleApply = async () => {
    const token = localStorage.getItem('access_token')

    if (!token) {
      navigate('/login')
      return
    }

    setApplying(true)
    setMessage('')
    setApplicationError('')

    try {
      const response = await API.post(`/jobs/${id}/apply`)
      setMessage(
        response.data?.message || 'Application submitted successfully!'
      )
    } catch (err) {
      const detail = err.response?.data?.detail

      setApplicationError(
        Array.isArray(detail)
          ? detail.map((item) => item.msg).join(', ')
          : detail || 'Unable to submit your application.'
      )
    } finally {
      setApplying(false)
    }
  }

  const formatSalary = (salary) => {
    if (salary === null || salary === undefined) {
      return 'Not disclosed'
    }

    return `₹${Number(salary).toLocaleString('en-IN')}`
  }

  const getInitials = (company) => {
    return (company || 'Company')
      .split(' ')
      .filter(Boolean)
      .map((word) => word[0])
      .join('')
      .slice(0, 2)
      .toUpperCase()
  }

  if (loading) {
    return (
      <main className="job-details-state">
        <div className="job-state-card">
          <div className="job-loading-indicator"></div>
          <h2>Loading job details...</h2>
          <p>Please wait while we retrieve this opportunity.</p>
        </div>
      </main>
    )
  }

  if (error || !job) {
    return (
      <main className="job-details-state">
        <div className="job-state-card">
          <h2>{error || 'Job not found'}</h2>
          <p>This opportunity may no longer be available.</p>
          <Link to="/jobs" className="job-back-btn">
            ← Back to Jobs
          </Link>
        </div>
      </main>
    )
  }

  return (
    <main className="job-details-page">

      <section className="job-details-hero">
        <div className="job-details-hero-inner">
          <Link to="/jobs" className="back-to-jobs">
            ← Back to Jobs
          </Link>

          <div className="job-details-heading">
            <div className="company-avatar details-avatar">
              {getInitials(job.company)}
            </div>

            <div className="job-details-title">
              <span className="details-company">{job.company}</span>
              <h1>{job.title}</h1>

              <div className="details-meta">
                <span>⌖ {job.location || 'Location not specified'}</span>
                <span>{job.job_type || 'Employment type not specified'}</span>
                <span className={job.is_active ? 'details-active' : 'details-inactive'}>
                  {job.is_active ? '● Currently active' : '● Applications closed'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="job-details-layout">

        <div className="job-description-content">

          <article className="details-section">
            <span className="details-section-label">JOB OVERVIEW</span>
            <h2>About this role</h2>
            <p>{job.description || 'No description available.'}</p>
          </article>

          <article className="details-section">
            <span className="details-section-label">ROLE INFORMATION</span>
            <h2>Job information</h2>

            <div className="job-information-grid">
              <div className="job-information-item">
                <span>Company</span>
                <strong>{job.company}</strong>
              </div>

              <div className="job-information-item">
                <span>Location</span>
                <strong>{job.location || 'Not specified'}</strong>
              </div>

              <div className="job-information-item">
                <span>Employment type</span>
                <strong>{job.job_type || 'Not specified'}</strong>
              </div>

              <div className="job-information-item">
                <span>Salary</span>
                <strong>{formatSalary(job.salary)}</strong>
              </div>

              <div className="job-information-item">
                <span>Job status</span>
                <strong className={job.is_active ? 'details-active' : 'details-inactive'}>
                  {job.is_active ? 'Active' : 'Inactive'}
                </strong>
              </div>

              <div className="job-information-item">
                <span>Job reference</span>
                <strong>#{job.id}</strong>
              </div>
            </div>
          </article>

          <article className="details-section opportunity-note">
            <span className="details-section-label">NEXT STEP</span>
            <h2>Interested in this opportunity?</h2>
            <p>
              Review the job information and submit your application.
              You can track its progress from your candidate dashboard.
            </p>
            <Link to="/dashboard" className="details-dashboard-link">
              Go to my dashboard →
            </Link>
          </article>

        </div>

        <aside className="job-apply-card">
          <div className="apply-card-top">
            <span>COMPENSATION</span>
            <div className="apply-salary">
              {formatSalary(job.salary)}
            </div>
            <p>Salary information provided by the employer.</p>
          </div>

          <div className="apply-card-divider"></div>

          <div className="apply-card-detail">
            <span>Employment type</span>
            <strong>{job.job_type || 'Not specified'}</strong>
          </div>

          <div className="apply-card-detail">
            <span>Job location</span>
            <strong>{job.location || 'Not specified'}</strong>
          </div>

          <div className="apply-card-detail">
            <span>Company</span>
            <strong>{job.company}</strong>
          </div>

          {message && (
            <div className="application-feedback success">
              ✓ {message}
            </div>
          )}

          {applicationError && (
            <div className="application-feedback failure">
              {applicationError}
            </div>
          )}

          <button
            type="button"
            className="apply-now-btn"
            onClick={handleApply}
            disabled={applying || !job.is_active}
          >
            {applying
              ? 'Submitting application...'
              : !job.is_active
                ? 'Applications Closed'
                : 'Apply for this Job →'}
          </button>

          <p className="apply-card-note">
            Your application will be submitted to the company.
          </p>
        </aside>

      </section>
    </main>
  )
}

export default JobDetails
