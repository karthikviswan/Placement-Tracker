import React, { useState, useEffect } from 'react'
import { motion, LayoutGroup } from 'framer-motion'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const Status = () => {
  const { token } = useAuth()
  const navigate = useNavigate()
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const handleWithdraw = async (id) => {
    if (!window.confirm('Are you sure you want to withdraw your application?')) return;
    try {
      const response = await fetch(`http://localhost:5001/api/applications/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
      if (!response.ok) throw new Error('Failed to withdraw application')
      setApplications(applications.filter(app => app._id !== id))
    } catch (err) {
      alert(err.message)
    }
  }

  useEffect(() => {
    const fetchApplications = async () => {
      try {
        const response = await fetch('http://localhost:5001/api/applications/me', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        })
        const result = await response.json()
        if (!response.ok) {
          throw new Error(result.message || 'Failed to fetch applications')
        }
        setApplications(result.data)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    if (token) {
      fetchApplications()
    }
  }, [token])

  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
  }

  return (
    <LayoutGroup>
      <div className='flex'>
        <motion.nav  className='w-72 h-screen flex flex-col text-white bg-indigo-600 shadow-2xl'>
          <motion.div className='mt-15 px-2'>
            <motion.div  className='cursor-pointer' onClick={() => navigate('/home')}>
              <h2 className='font-bold text-3xl text-center'>Placement</h2>
              <h2 className='font-bold text-3xl text-center'>Tracker</h2>
            </motion.div>
            <motion.div >
              <ul className='flex flex-col gap-8 ml-3 mt-15'>
                <li>
                  <NavLink
                    to='/home/drives'
                    className={({ isActive }) =>
                      isActive
                        ? 'px-3 font-bold transition-all'
                        : 'hover:px-3 hover:font-bold transition-all'
                    }
                  >
                    Placement Drives
                  </NavLink>
                </li>
                <li>
                  <NavLink
                    to='/home/status'
                    className={({ isActive }) =>
                      isActive
                        ? 'px-3 font-bold transition-all'
                        : 'hover:px-3 hover:font-bold transition-all'
                    }
                  >
                    Application Status
                  </NavLink>
                </li>
                <li>
                  <NavLink
                    to='/home/profile'
                    className={({ isActive }) =>
                      isActive
                        ? 'px-3 font-bold transition-all'
                        : 'hover:px-3 hover:font-bold transition-all'
                    }
                  >
                    My Profile
                  </NavLink>
                </li>
                <li>
                  <NavLink to='/' className='mt-auto hover:px-3 hover:font-bold text-red-900 transition-all'>Logout</NavLink>
                </li>
              </ul>
            </motion.div>
          </motion.div>
        </motion.nav>

        <motion.div
          className='flex-1 p-10 bg-gray-100 overflow-y-auto h-screen'
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <h1 className='text-4xl font-bold text-indigo-700 mb-8'>My Applications</h1>

          {loading && (
            <div className='text-gray-500 text-lg'>Loading applications...</div>
          )}

          {error && (
            <div className='bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded'>
              {error}
            </div>
          )}

          {applications.length === 0 && !loading && !error && (
            <div className='text-gray-500 text-lg'>You haven't applied to any drives yet.</div>
          )}

          <div className='flex flex-col gap-6'>
            {applications.map((app) => (
              <motion.div
                key={app._id}
                className='bg-white rounded-2xl shadow-xl p-6'
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ scale: 1.02 }}
                transition={{ duration: 0.2 }}
              >
                <div className='flex justify-between items-start mb-4'>
                  <div>
                    <h3 className='text-xl font-bold text-indigo-700'>{app.placementDrive?.company?.name || 'Company Name'}</h3>
                    <p className='text-sm text-gray-500'>{app.placementDrive?.company?.industry || 'Industry'}</p>
                  </div>
                  <div className='flex items-center gap-4'>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${app.status === 'Applied' ? 'bg-blue-100 text-blue-700' :
                      app.status === 'Shortlisted' ? 'bg-yellow-100 text-yellow-700' :
                        app.status === 'Selected' ? 'bg-green-100 text-green-700' :
                          app.status === 'Rejected' ? 'bg-red-100 text-red-700' :
                            'bg-gray-100 text-gray-700'
                      }`}>
                      {app.status || 'Applied'}
                    </span>
                    {app.status === 'Applied' && (
                      <button
                        onClick={() => handleWithdraw(app._id)}
                        className='text-sm text-red-600 hover:text-red-800 font-semibold'
                      >
                        Withdraw
                      </button>
                    )}
                  </div>
                </div>

                <div className='grid grid-cols-3 gap-6 pt-2'>
                  <div>
                    <p className='text-sm font-semibold text-gray-500'>Role</p>
                    <p className='text-gray-800'>{app.placementDrive?.jobRole || 'N/A'}</p>
                  </div>

                  <div>
                    <p className='text-sm font-semibold text-gray-500'>Package</p>
                    <p className='text-gray-800'>{app.placementDrive?.packageCTC || 'N/A'}</p>
                  </div>

                  <div>
                    <p className='text-sm font-semibold text-gray-500'>Applied On</p>
                    <p className='text-gray-800'>{formatDate(app.createdAt)}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </LayoutGroup>
  )
}

export default Status