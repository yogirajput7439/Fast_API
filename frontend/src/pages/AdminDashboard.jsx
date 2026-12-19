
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
  const [jobs, setJobs] = useState([])
  const [jobsLoading, setJobsLoading] = useState(false)
  const [jobsError, setJobsError] = useState('')
          
  const [showJobForm, setShowJobForm] = useState(false)
  const [editingJobId, setEditingJobId] = useState(null)
        
  const [jobForm, setJobForm] = useState({
    title: '',
    company: '',
    description: '',
    location: '',
    salary: '',
    job_type: '',
    is_active: true,
  })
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
  const fetchJobs = async () => {
    try {
      setJobsLoading(true)
      setJobsError('')

      const response = await API.get('/jobs', {
        params: {
          skip: 0,
          limit: 100,
        },
      })

      setJobs(response.data)

      setStats((previous) => ({
        ...previous,
        total_jobs: response.data.length,
      }))
    } catch (err) {
      setJobsError(
        err.response?.data?.detail || 'Failed to load jobs'
      )
    } finally {
      setJobsLoading(false)
    }
  }
  // Open Create Job Form
  const openCreateJobForm = () => {
    setEditingJobId(null)

    setJobForm({
      title: '',
      company: '',
      description: '',
      location: '',
      salary: '',
      job_type: '',
      is_active: true,
    })

    setShowJobForm(true)
  }

  // Open Edit Job Form
  const openEditJobForm = (job) => {
    setEditingJobId(job.id)

    setJobForm({
      title: job.title,
      company: job.company,
      description: job.description,
      location: job.location,
      salary: job.salary,
      job_type: job.job_type,
      is_active: job.is_active,
    })

    setShowJobForm(true)
  }

  // Handle Input Changes
  const handleJobInputChange = (e) => {
    const { name, value, type, checked } = e.target

    setJobForm((previous) => ({
      ...previous,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  // Submit Job Form
  const handleJobSubmit = async (e) => {
    e.preventDefault()

    try {
      const payload = {
        title: jobForm.title,
        company: jobForm.company,
        description: jobForm.description,
        location: jobForm.location,
        salary: Number(jobForm.salary),
        job_type: jobForm.job_type,
      }

      if (editingJobId) {
        await API.put(`/jobs/${editingJobId}`, {
          ...payload,
          is_active: jobForm.is_active,
        })

        alert('Job updated successfully!')
      } else {
        await API.post('/jobs', payload)

        alert('Job created successfully!')
      }

      setShowJobForm(false)
      setEditingJobId(null)

      await fetchJobs()
    } catch (err) {
      alert(
        err.response?.data?.detail || 'Failed to save job'
      )
    }
  }
  const handleDeleteJob = async (jobId) => {
    const confirmDelete = window.confirm(
      'Are you sure you want to delete this job?'
    )

    if (!confirmDelete) return

    try {
      await API.delete(`/jobs/${jobId}`)

      alert('Job deleted successfully!')

      await fetchJobs()
    } catch (err) {
      alert(
        err.response?.data?.detail || 'Failed to delete job'
      )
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

  useEffect(() => {
    const fetchApplications = async () => {
      setApplicationsLoading(true)
      setApplicationsError('')

      try {
        // Step 1: Fetch all jobs
        const jobsResponse = await API.get('/jobs', {
          params: {
            skip: 0,
            limit: 100,
          },
        })

        const jobs = jobsResponse.data

        // Step 2: Fetch applicants for each job
        const results = await Promise.allSettled(
          jobs.map(async (job) => {
            const response = await API.get(
              `/admin/jobs/${job.id}/applicants`
            )

            return response.data.map((applicant) => ({
              ...applicant,
              position: job.title,
              company: job.company,
            }))
          })
        )

        // Step 3: Combine successful responses
        const allApplications = results
          .filter((result) => result.status === 'fulfilled')
          .flatMap((result) => result.value)

        // Step 4: Sort newest applications first
        allApplications.sort(
          (a, b) =>
            new Date(b.applied_at) - new Date(a.applied_at)
        )

        setApplications(allApplications)
      } catch (err) {
        setApplicationsError(
          err.response?.data?.detail ||
          'Failed to load applications'
        )
      } finally {
        setApplicationsLoading(false)
      }
    }

    fetchApplications()
  }, [])
  useEffect(() => {
    fetchJobs()
  }, [])


  if (loading) {
    return <p>Loading admin dashboard...</p>
  }

  if (error) {
    return <p className="error-message">{error}</p>
  }

  const updateApplicationStatus = async (applicationId, newStatus) => {
    try {
      await API.patch(
        `/applications/${applicationId}/status`,
        { status: newStatus }
      )

      setApplications((previousApplications) =>
        previousApplications.map((application) =>
          application.application_id === applicationId
            ? { ...application, status: newStatus }
            : application
        )
      )
    } catch (err) {
      alert(
        err.response?.data?.detail ||
        'Failed to update application status'
      )
    }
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

        <section className="admin-panel" id="applications">
          <div className="admin-panel-heading">
            <div>
              <h2>Recent Applications</h2>
              <p>Review candidate applications and their status.</p>
            </div>
            <span className="admin-count">
              {applications.length} Total
            </span>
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
                {applicationsLoading ? (
                  <tr>
                    <td colSpan="5">Loading applications...</td>
                  </tr>
                ) : applicationsError ? (
                  <tr>
                    <td colSpan="5">{applicationsError}</td>
                  </tr>
                ) : applications.length === 0 ? (
                  <tr>
                    <td colSpan="5">No applications found.</td>
                  </tr>
                ) : (
                  applications.slice(0, 10).map((application) => (
                    <tr key={application.application_id}>
                      <td>
                        <strong>{application.name}</strong>
                      </td>

                      <td>{application.position}</td>

                      <td>{application.company}</td>

                      <td>
                        {new Date(application.applied_at).toLocaleDateString(
                          'en-IN',
                          {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric',
                          }
                        )}
                      </td>

                      
                      <td>
                        <select
                          className={`admin-status ${application.status.toLowerCase()}`}
                          value={application.status}
                          onChange={(e) =>
                            updateApplicationStatus(
                              application.application_id,
                              e.target.value
                            )
                          }
                        >
                          <option value="pending">Pending</option>
                          <option value="reviewed">Reviewed</option>
                          <option value="shortlisted">Shortlisted</option>
                          <option value="accepted">Accepted</option>
                          <option value="rejected">Rejected</option>
                        </select>
                      </td>

                    </tr>
                  ))
                )}
              </tbody>

            </table>
          </div>
        </section>

        <section className="admin-panel" id="jobs">
          <div className="admin-panel-heading">
            <div>
              <h2>Job Management</h2>
              <p>Manage opportunities published on the platform.</p>
            </div>

            <button
              className="admin-primary-btn"
              onClick={openCreateJobForm}
            >
              + Add New Job
            </button>
          </div>

          {showJobForm && (
            <form className="admin-job-form" onSubmit={handleJobSubmit}>
              <h3>{editingJobId ? 'Edit Job' : 'Create New Job'}</h3>

              <div className="admin-job-form-grid">
                <input
                  name="title"
                  placeholder="Job Title"
                  value={jobForm.title}
                  onChange={handleJobInputChange}
                  required
                />

                <input
                  name="company"
                  placeholder="Company Name"
                  value={jobForm.company}
                  onChange={handleJobInputChange}
                  required
                />

                <input
                  name="location"
                  placeholder="Location"
                  value={jobForm.location}
                  onChange={handleJobInputChange}
                  required
                />

                <input
                  name="salary"
                  type="number"
                  placeholder="Salary"
                  value={jobForm.salary}
                  onChange={handleJobInputChange}
                  required
                  min="0"
                />

                <input
                  name="job_type"
                  placeholder="Job Type (Full-time, Internship)"
                  value={jobForm.job_type}
                  onChange={handleJobInputChange}
                  required
                />
              </div>

              <textarea
                name="description"
                placeholder="Job Description"
                value={jobForm.description}
                onChange={handleJobInputChange}
                required
                rows="5"
              />

              {editingJobId && (
                <label>
                  <input
                    type="checkbox"
                    name="is_active"
                    checked={jobForm.is_active}
                    onChange={handleJobInputChange}
                  />
                  Job is Active
                </label>
              )}

              <div className="admin-job-actions">
                <button type="submit" className="admin-primary-btn">
                  {editingJobId ? 'Update Job' : 'Create Job'}
                </button>

                <button
                  type="button"
                  className="admin-cancel-btn"
                  onClick={() => setShowJobForm(false)}
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {jobsLoading ? (
            <p>Loading jobs...</p>
          ) : jobsError ? (
            <p className="error-message">{jobsError}</p>
          ) : jobs.length === 0 ? (
            <p>No jobs available.</p>
          ) : (
            <div className="admin-table-wrapper">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Job Title</th>
                    <th>Company</th>
                    <th>Location</th>
                    <th>Salary</th>
                    <th>Type</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {jobs.map((job) => (
                    <tr key={job.id}>
                      <td>{job.title}</td>
                      <td>{job.company}</td>
                      <td>{job.location}</td>
                      <td>₹{job.salary}</td>
                      <td>{job.job_type}</td>
                      <td>{job.is_active ? 'Active' : 'Inactive'}</td>
                      <td>
                        <div className="admin-job-actions">
                        <button
                          type="button"
                          onClick={() => openEditJobForm(job)}
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDeleteJob(job.id)}
                        >
                          Delete
                        </button>
                      </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>


      </section>
    </main>
  )
}

export default AdminDashboard
