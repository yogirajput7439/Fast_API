
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import API from '../services/api'

function Jobs() {
  const [search, setSearch] = useState('')
  const [location, setLocation] = useState('')
  const [jobType, setJobType] = useState('All')

  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [skip, setSkip] = useState(0)
  const [limit] = useState(10)
  const [hasMore, setHasMore] = useState(false)

  useEffect(() => {
    const fetchJobs = async () => {
      setLoading(true)
      setError('')

      try {
        const params = { skip, limit }

        if (search.trim()) params.title = search.trim()
        if (location.trim()) params.location = location.trim()
        if (jobType !== 'All') params.job_type = jobType

        const response = await API.get('/jobs', { params })
        const result = Array.isArray(response.data) ? response.data : []

        setJobs(result)
        setHasMore(result.length === limit)
      } catch (err) {
        setError(
          err.response?.data?.detail ||
          'Unable to load jobs. Please try again.'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchJobs()
  }, [search, location, jobType, skip, limit])

  const clearFilters = () => {
    setSearch('')
    setLocation('')
    setJobType('All')
    setSkip(0)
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

  const formatSalary = (salary) => {
    if (salary === null || salary === undefined) {
      return 'Salary not disclosed'
    }

    return `₹${Number(salary).toLocaleString('en-IN')}`
  }

  return (
    <main className="jobs-page">

      <section className="jobs-hero">
        <div className="jobs-hero-inner">
          <span className="jobs-eyebrow">
            EXPLORE CAREER OPPORTUNITIES
          </span>

          <h1>
            Find work that
            <span> moves you forward.</span>
          </h1>

          <p>
            Discover relevant opportunities, connect with companies
            and take the next step in your professional journey.
          </p>

          <div className="jobs-hero-points">
            <span>✓ Explore opportunities</span>
            <span>✓ Find relevant roles</span>
            <span>✓ Track applications</span>
          </div>
        </div>
      </section>

      <section className="jobs-content">

        <div className="jobs-filter-panel">
          <div className="jobs-filter-heading">
            <div>
              <span>JOB SEARCH</span>
              <h2>Find your next role</h2>
            </div>

            <button
              type="button"
              className="jobs-clear-btn"
              onClick={clearFilters}
            >
              Clear filters
            </button>
          </div>

          <div className="jobs-toolbar">

            <label className="jobs-input-group">
              <span>Job title or keyword</span>
              <div className="jobs-input-control">
                <span>⌕</span>
                <input
                  type="text"
                  placeholder="e.g. Python Developer"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value)
                    setSkip(0)
                  }}
                />
              </div>
            </label>

            <label className="jobs-input-group">
              <span>Preferred location</span>
              <div className="jobs-input-control">
                <span>⌖</span>
                <input
                  type="text"
                  placeholder="e.g. Pune, Hyderabad"
                  value={location}
                  onChange={(e) => {
                    setLocation(e.target.value)
                    setSkip(0)
                  }}
                />
              </div>
            </label>

            <label className="jobs-input-group">
              <span>Employment type</span>
              <select
                value={jobType}
                onChange={(e) => {
                  setJobType(e.target.value)
                  setSkip(0)
                }}
              >
                <option value="All">All Job Types</option>
                <option value="Full Time">Full Time</option>
                <option value="Internship">Internship</option>
              </select>
            </label>

          </div>
        </div>

        <div className="jobs-results-heading">
          <div>
            <span className="jobs-section-label">OPPORTUNITIES</span>
            <h2>Latest jobs</h2>
            <p>
              {loading
                ? 'Finding relevant opportunities...'
                : `${jobs.length} jobs found on this page`}
            </p>
          </div>

          <span className="jobs-sort-label">
            Recently listed
          </span>
        </div>

        <div className="professional-jobs-list">

          {loading ? (
            <div className="jobs-empty-state">
              <h3>Finding opportunities</h3>
              <p>Please wait while we load available jobs.</p>
            </div>
          ) : error ? (
            <div className="jobs-empty-state">
              <h3>Unable to load jobs</h3>
              <p>{error}</p>
              <button onClick={clearFilters}>Clear filters</button>
            </div>
          ) : jobs.length > 0 ? (
            jobs.map((job) => (
              <article className="professional-job-card" key={job.id}>

                <div className="job-card-top">
                  <div className="company-avatar">
                    {getInitials(job.company)}
                  </div>

                  <div className="job-main-info">
                    <h3>{job.title}</h3>
                    <p>{job.company}</p>
                  </div>

                  <span className="job-type-badge">
                    {job.job_type || 'Not specified'}
                  </span>
                </div>

                <p className="job-description">
                  {job.description}
                </p>

                <div className="job-meta">
                  <span>⌖ {job.location || 'Not specified'}</span>
                  <span>₹ {formatSalary(job.salary).replace('₹', '')}</span>
                  <span className={job.is_active ? 'job-status-active' : 'job-status-inactive'}>
                    {job.is_active ? '● Active' : '● Inactive'}
                  </span>
                </div>

                <div className="job-card-footer">
                  <span>Job ID: #{job.id}</span>

                  <Link
                    to={`/jobs/${job.id}`}
                    className="view-details-btn"
                  >
                    View details →
                  </Link>
                </div>

              </article>
            ))
          ) : (
            <div className="jobs-empty-state">
              <h3>No matching jobs found</h3>
              <p>Try another job title or location.</p>
              <button onClick={clearFilters}>Clear filters</button>
            </div>
          )}

        </div>

        {!loading && !error && (
          <div className="jobs-pagination">
            <button
              disabled={skip === 0}
              onClick={() => setSkip(Math.max(0, skip - limit))}
            >
              ← Previous
            </button>

            <span>Page {Math.floor(skip / limit) + 1}</span>

            <button
              disabled={!hasMore}
              onClick={() => setSkip(skip + limit)}
            >
              Next →
            </button>
          </div>
        )}

      </section>

    </main>
  )
}

export default Jobs
