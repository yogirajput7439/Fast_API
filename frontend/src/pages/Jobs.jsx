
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
        const params = {
          skip,
          limit,
        }

        if (search.trim()) {
          params.title = search.trim()
        }

        if (location.trim()) {
          params.location = location.trim()
        }

        if (jobType !== 'All') {
          params.job_type = jobType
        }

        const response = await API.get('/jobs', { params })

        const result = Array.isArray(response.data)
          ? response.data
          : []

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

      {/* Page Heading */}
      <section className="jobs-hero">
        <span>CAREER OPPORTUNITIES</span>
        <h1>Find your next opportunity.</h1>
        <p>
          Explore jobs, discover great companies, and take the
          next step in your career.
        </p>
      </section>

      {/* Search and Filters */}
      <section className="jobs-content">

        <div className="jobs-toolbar">

          <div className="jobs-search-field">
            <span>⌕</span>
            <input
              type="text"
              placeholder="Search job title..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value)
                setSkip(0)
              }}
            />
          </div>

          <div className="jobs-location-field">
            <span>⌖</span>
            <input
              type="text"
              placeholder="Location"
              value={location}
              onChange={(e) => {
                setLocation(e.target.value)
                setSkip(0)
              }}
            />
          </div>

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

        </div>

        {/* Results Heading */}
        <div className="jobs-results-heading">
          <div>
            <h2>Available Jobs</h2>
            <p>
              {loading
                ? 'Loading opportunities...'
                : `Showing ${jobs.length} opportunities`}
            </p>
          </div>

          <span>Latest opportunities</span>
        </div>

        {/* Job Cards */}
        <div className="professional-jobs-list">

          {loading ? (
            <div className="jobs-empty-state">
              <h3>Loading jobs...</h3>
              <p>Please wait while we find opportunities for you.</p>
            </div>
          ) : error ? (
            <div className="jobs-empty-state">
              <h3>Something went wrong</h3>
              <p>{error}</p>
              <button onClick={clearFilters}>
                Clear Filters
              </button>
            </div>
          ) : jobs.length > 0 ? (
            jobs.map((job) => (
              <article
                className="professional-job-card"
                key={job.id}
              >

                <div className="job-card-top">

                  <div className="company-avatar">
                    {getInitials(job.company)}
                  </div>

                  <div className="job-main-info">
                    <h3>{job.title}</h3>
                    <p>{job.company}</p>
                  </div>

                  <span className="job-type-badge">
                    {job.job_type}
                  </span>

                </div>

                <p className="job-description">
                  {job.description}
                </p>

                <div className="job-meta">
                  <span>⌖ {job.location || 'Not specified'}</span>
                  <span>{formatSalary(job.salary)}</span>
                  <span>
                    {job.is_active ? 'Active' : 'Inactive'}
                  </span>
                </div>

                <div className="job-card-footer">
                  <span>Opportunity #{job.id}</span>

                  <Link
                    to={`/jobs/${job.id}`}
                    className="view-details-btn"
                  >
                    View Details →
                  </Link>
                </div>

              </article>
            ))
          ) : (
            <div className="jobs-empty-state">
              <h3>No jobs found</h3>
              <p>Try changing your search or filters.</p>

              <button onClick={clearFilters}>
                Clear Filters
              </button>
            </div>
          )}

        </div>

        {/* Pagination */}
        {!loading && !error && (
          <div className="jobs-pagination">

            <button
              disabled={skip === 0}
              onClick={() => setSkip(Math.max(0, skip - limit))}
            >
              ← Previous
            </button>

            <span>
              Page {Math.floor(skip / limit) + 1}
            </span>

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
