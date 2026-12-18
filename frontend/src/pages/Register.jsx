
import { Link } from 'react-router-dom'
import { useState } from 'react'
import API from '../services/api'

function Register() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
  })

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    setError('')
    setSuccess('')
    setLoading(true)

    try {
      const response = await API.post('/register', formData)

      setSuccess(
        `Account created successfully! Welcome, ${response.data.name}.`
      )

      setFormData({
        name: '',
        email: '',
        password: '',
      })
    } catch (err) {
      const detail = err.response?.data?.detail

      setError(
        Array.isArray(detail)
          ? detail.map((item) => item.msg).join(', ')
          : detail || 'Registration failed. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-page">

      {/* Left Branding Section */}
      <section className="login-banner">
        <div className="brand-logo">
          JobSeeker<span>.</span>
        </div>

        <div className="banner-content">
          <span className="banner-tag">START YOUR CAREER JOURNEY</span>

          <h1>
            Your next
            <br />
            <span>opportunity awaits.</span>
          </h1>

          <p>
            Create your account, explore exciting opportunities,
            and connect with companies looking for your talent.
          </p>

          <div className="banner-stats">
            <div>
              <h2>1,200+</h2>
              <span>Job opportunities</span>
            </div>

            <div>
              <h2>500+</h2>
              <span>Companies</span>
            </div>
          </div>
        </div>

        <p className="banner-footer">
          Every great career starts somewhere.
        </p>
      </section>

      {/* Right Register Section */}
      <section className="login-form-section">
        <div className="login-form-wrapper">

          <div className="mobile-logo">
            JobSeeker<span>.</span>
          </div>

          <div className="login-heading">
            <span>CREATE ACCOUNT</span>
            <h2>Join JobSeeker today</h2>
            <p>Create your account to discover new opportunities.</p>
          </div>

          <form className="modern-login-form" onSubmit={handleSubmit}>

            <label>Full name</label>
            <input
              type="text"
              name="name"
              placeholder="Enter your full name"
              value={formData.name}
              onChange={handleChange}
              required
            />

            <label>Email address</label>
            <input
              type="email"
              name="email"
              placeholder="you@example.com"
              value={formData.email}
              onChange={handleChange}
              required
            />

            <label>Password</label>
            <input
              type="password"
              name="password"
              placeholder="Create a password"
              value={formData.password}
              onChange={handleChange}
              required
            />

            {error && (
              <p style={{ color: '#dc2626', fontSize: '13px' }}>
                {error}
              </p>
            )}

            {success && (
              <p style={{ color: '#15803d', fontSize: '13px' }}>
                {success}
              </p>
            )}

            <button type="submit" disabled={loading}>
              {loading ? 'Creating Account...' : 'Create Account'}
              <span>→</span>
            </button>

          </form>

          <p className="signup-text">
            Already have an account?
            <Link to="/login"> Sign in</Link>
          </p>

          <p className="login-terms">
            By creating an account, you agree to our Terms of Service
            and Privacy Policy.
          </p>

        </div>
      </section>

    </div>
  )
}

export default Register
