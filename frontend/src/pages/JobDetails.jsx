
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

  if (loading) {
    return (
      <main className="job-not-found">
        <h2>Loading job details...</h2>
      </main>
    )
  }

  if (error || !job) {
    return (
      <main className="job-not-found">
        <h2>{error || 'Job not found'}</h2>
        <Link to="/jobs">Back to Jobs</Link>
      </main>
    )
  }

  return (
    <main className="job-details-page">

      <section className="job-details-hero">
        <Link to="/jobs" className="back-to-jobs">
          ← Back to Jobs
        </Link>

        <div className="job-details-heading">

          <div className="company-avatar details-avatar">
            {(job.company || 'Company').slice(0, 2).toUpperCase()}
          </div>

          <div>
            <span className="details-company">{job.company}</span>
            <h1>{job.title}</h1>

            <div className="details-meta">
              <span>⌖ {job.location || 'Not specified'}</span>
              <span>{job.job_type}</span>
              <span>{job.is_active ? 'Active' : 'Inactive'}</span>
            </div>
          </div>

        </div>
      </section>

      <section className="job-details-layout">

        <div className="job-description-content">

          <article className="details-section">
            <h2>About this role</h2>
            <p>{job.description || 'No description available.'}</p>
          </article>

          <article className="details-section">
            <h2>Job Information</h2>

            <ul>
              <li>Company: {job.company}</li>
              <li>Location: {job.location || 'Not specified'}</li>
              <li>Employment Type: {job.job_type}</li>
              <li>Salary: {formatSalary(job.salary)}</li>
              <li>Job Status: {job.is_active ? 'Active' : 'Inactive'}</li>
            </ul>
          </article>

          <article className="details-section">
            <h2>About the opportunity</h2>
            <p>
              Apply for this opportunity to connect with the company
              and take the next step in your career.
            </p>
          </article>

        </div>

        <aside className="job-apply-card">

          <span>MONTHLY SALARY</span>
          <h2>{formatSalary(job.salary)}</h2>

          <div className="apply-card-divider"></div>

          <p>Employment Type</p>
          <strong>{job.job_type}</strong>

          <p>Location</p>
          <strong>{job.location || 'Not specified'}</strong>

          {message && (
            <p style={{ color: '#15803d', marginTop: '15px' }}>
              {message}
            </p>
          )}

          {applicationError && (
            <p style={{ color: '#dc2626', marginTop: '15px' }}>
              {applicationError}
            </p>
          )}

          <button
            type="button"
            className="apply-now-btn"
            onClick={handleApply}
            disabled={applying || !job.is_active}
          >
            {applying
              ? 'Submitting...'
              : !job.is_active
                ? 'Applications Closed'
                : 'Apply for this Job →'}
          </button>

          <small>
            Your application will be submitted to the company.
          </small>

        </aside>

      </section>

    </main>
  )
}

export default JobDetails
