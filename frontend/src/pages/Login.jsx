
import { Link, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import API from '../services/api'

function Login() {
  const navigate = useNavigate()

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  })

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    setError('')
    setLoading(true)

    try {
      const response = await API.post('/login', formData)
      const user = response.data

      // Save JWT token and user information
      localStorage.setItem('access_token', user.Token)
      localStorage.setItem('user', JSON.stringify({
        user_id: user.user_id,
        name: user.name,
        email: user.email,
        role: user.role,
      }))

      // Redirect according to user role
      if (user.role === 'admin') {
        navigate('/admin')
      } else {
        navigate('/dashboard')
      }

    } catch (err) {
      const detail = err.response?.data?.detail

      setError(
        Array.isArray(detail)
          ? detail.map((item) => item.msg).join(', ')
          : detail || 'Invalid email or password. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-page">

      <section className="login-banner">
        <div className="brand-logo">
          JobSeeker<span>.</span>
        </div>

        <div className="banner-content">
          <span className="banner-tag">YOUR CAREER STARTS HERE</span>

          <h1>
            Find a job that
            <br />
            <span>fits your life.</span>
          </h1>

          <p>
            Discover opportunities, connect with great companies,
            and take the next step towards your dream career.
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
          Your future begins with one application.
        </p>
      </section>

      <section className="login-form-section">
        <div className="login-form-wrapper">

          <div className="mobile-logo">
            JobSeeker<span>.</span>
          </div>

          <div className="login-heading">
            <span>WELCOME BACK</span>
            <h2>Sign in to your account</h2>
            <p>Enter your details to continue your journey.</p>
          </div>

          <form className="modern-login-form" onSubmit={handleSubmit}>

            <label>Email address</label>
            <input
              type="email"
              name="email"
              placeholder="you@example.com"
              value={formData.email}
              onChange={handleChange}
              required
            />

            <div className="password-label">
              <label>Password</label>
              <a href="#forgot-password">Forgot password?</a>
            </div>

            <input
              type="password"
              name="password"
              placeholder="Enter your password"
              value={formData.password}
              onChange={handleChange}
              required
            />

            {error && (
              <p style={{ color: '#dc2626', fontSize: '13px' }}>
                {error}
              </p>
            )}

            <button type="submit" disabled={loading}>
              {loading ? 'Signing In...' : 'Sign In'}
              <span>→</span>
            </button>

          </form>

          <p className="signup-text">
            Don't have an account?
            <Link to="/register"> Create account</Link>
          </p>

          <p className="login-terms">
            By continuing, you agree to our Terms of Service
            and Privacy Policy.
          </p>

        </div>
      </section>

    </div>
  )
}

export default Login
