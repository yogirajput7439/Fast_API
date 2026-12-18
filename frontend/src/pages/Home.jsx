
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import API from '../services/api'

function Home() {
  const [jobs, setJobs] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const response = await API.get('/jobs')
        setJobs(Array.isArray(response.data) ? response.data : [])
      } catch (error) {
        console.error('Unable to load jobs:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchJobs()
  }, [])

  const handleSearch = (e) => {
    e.preventDefault()
    navigate('/jobs')
  }

  const categories = [
    { icon: '💻', name: 'Technology', desc: 'Software & IT careers' },
    { icon: '📊', name: 'Data & Analytics', desc: 'Data-driven careers' },
    { icon: '🎨', name: 'Design', desc: 'Creative opportunities' },
    { icon: '📈', name: 'Marketing', desc: 'Growth & marketing roles' },
    { icon: '🏢', name: 'Business', desc: 'Business & management' },
    { icon: '🤝', name: 'Human Resources', desc: 'People & culture' },
    { icon: '⚙️', name: 'Engineering', desc: 'Build and innovate' },
    { icon: '🎓', name: 'Internships', desc: 'Start your career' }
  ]

  const featuredJobs = jobs.slice(0, 3)

  return (
    <main className="home-page">

      {/* Hero Section */}
      <section className="home-hero">
        <div className="home-hero-content">
          <span className="home-eyebrow">
            YOUR NEXT CAREER STARTS HERE
          </span>

          <h1>
            Find a job that
            <br />
            <span>moves you forward.</span>
          </h1>

          <p>
            Discover opportunities that match your skills,
            explore leading companies and take the next
            step towards a career you love.
          </p>

          <form className="home-search" onSubmit={handleSearch}>
            <div className="search-field">
              <span>⌕</span>
              <input
                type="text"
                placeholder="Job title, skills or company"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <button type="submit" className="home-search-btn">
              Search Jobs →
            </button>
          </form>

          <div className="home-popular">
            <span>Popular:</span>
            <Link to="/jobs">Python Developer</Link>
            <Link to="/jobs">Frontend Developer</Link>
            <Link to="/jobs">Data Analyst</Link>
          </div>
        </div>

        {/* Hero Visual */}
        <div className="home-hero-visual">
          <div className="hero-visual-card">
            <div className="visual-top">
              <span className="visual-dot"></span>
              CAREER OPPORTUNITIES
            </div>

            <div className="visual-icon">✦</div>

            <h3>Your talent deserves the right opportunity.</h3>

            <p>
              Explore jobs, connect with employers and
              build a career around your potential.
            </p>

            <div className="visual-bottom">
              <span>Discover opportunities</span>
              <span>→</span>
            </div>
          </div>

          <div className="floating-note">
            <span>✓</span>
            Your next opportunity awaits
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="home-section">
        <div className="section-heading">
          <div>
            <span className="section-eyebrow">EXPLORE CAREERS</span>
            <h2>Browse by category</h2>
            <p>Find opportunities in the fields that interest you.</p>
          </div>

          <Link to="/jobs" className="section-link">
            Explore all jobs →
          </Link>
        </div>

        <div className="category-grid">
          {categories.map((category) => (
            <Link
              to="/jobs"
              className="category-card"
              key={category.name}
            >
              <div className="category-icon">{category.icon}</div>
              <span className="category-arrow">↗</span>
              <h3>{category.name}</h3>
              <p>{category.desc}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Jobs */}
      <section className="home-section featured-section">
        <div className="section-heading">
          <div>
            <span className="section-eyebrow">LATEST OPPORTUNITIES</span>
            <h2>Featured jobs</h2>
            <p>Explore some of the latest opportunities available.</p>
          </div>

          <Link to="/jobs" className="section-link">
            View all jobs →
          </Link>
        </div>

        {loading ? (
          <p>Loading available jobs...</p>
        ) : featuredJobs.length > 0 ? (
          <div className="professional-jobs-list">
            {featuredJobs.map((job) => (
              <article className="professional-job-card" key={job.id}>
                <div className="job-card-top">
                  <div className="company-avatar">
                    {job.company?.slice(0, 2).toUpperCase() || 'CO'}
                  </div>

                  <div className="job-main-info">
                    <h3>{job.title}</h3>
                    <p>{job.company}</p>
                  </div>

                  <span className="job-type-badge">
                    {job.job_type || 'Full-time'}
                  </span>
                </div>

                <p className="job-description">
                  {job.description?.slice(0, 160)}
                </p>

                <div className="job-meta">
                  <span>📍 {job.location || 'Not specified'}</span>
                  <span>💰 {job.salary || 'Salary not disclosed'}</span>
                </div>

                <div className="job-card-footer">
                  <span>Explore this opportunity</span>
                  <Link
                    to={`/jobs/${job.id}`}
                    className="view-details-btn"
                  >
                    View Details →
                  </Link>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="jobs-empty-state">
            <h3>No jobs available right now</h3>
            <p>New opportunities will appear here when employers post jobs.</p>
            <Link to="/jobs" className="section-link">
              Browse jobs →
            </Link>
          </div>
        )}
      </section>

      {/* How It Works */}
      <section className="home-how-section">
        <div className="section-heading">
          <div>
            <span className="section-eyebrow">SIMPLE PROCESS</span>
            <h2>Your journey starts here</h2>
            <p>Three simple steps to move your career forward.</p>
          </div>
        </div>

        <div className="feature-grid">
          <div className="feature-card">
            <span>01</span>
            <h3>Create your account</h3>
            <p>
              Register and build your professional profile
              to get started.
            </p>
          </div>

          <div className="feature-card">
            <span>02</span>
            <h3>Discover opportunities</h3>
            <p>
              Explore available jobs and find roles
              that match your interests.
            </p>
          </div>

          <div className="feature-card">
            <span>03</span>
            <h3>Apply and track</h3>
            <p>
              Submit applications and track their
              progress from your dashboard.
            </p>
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="home-cta">
        <div>
          <span>TAKE THE NEXT STEP</span>
          <h2>Ready to find your next opportunity?</h2>
          <p>Create your account and start exploring available jobs.</p>
        </div>

        <Link to="/register">Get Started →</Link>
      </section>

      {/* Footer */}
      <footer className="home-footer">
        <div className="footer-brand">
          <h2>Job<span>Seeker</span></h2>
          <p>Connecting talent with opportunity.</p>
        </div>

        <div className="footer-links">
          <Link to="/">Home</Link>
          <Link to="/jobs">Find Jobs</Link>
          <Link to="/login">Login</Link>
          <Link to="/register">Register</Link>
        </div>

        <p className="footer-copy">
          © {new Date().getFullYear()} JobSeeker. All rights reserved.
        </p>
      </footer>

    </main>
  )
}

export default Home
