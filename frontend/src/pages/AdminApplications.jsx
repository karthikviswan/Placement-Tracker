import React, { useState, useEffect } from 'react'
import { motion, LayoutGroup } from 'framer-motion'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const AdminApplications = () => {
  const { token } = useAuth()
  const navigate = useNavigate()
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [filterStatus, setFilterStatus] = useState('')
  const [filterDrive, setFilterDrive] = useState('')
  const [drives, setDrives] = useState([])

  useEffect(() => {
    if (token) {
      fetch('http://localhost:5001/api/drives', {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      .then(res => res.json())
      .then(data => setDrives(data.data || []))
      .catch(err => console.error(err))
    }
  }, [token])

  const handleUpdateStatus = async (id, status) => {
    try {
      const response = await fetch(`http://localhost:5001/api/applications/${id}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status })
      })
      if (!response.ok) throw new Error('Failed to update status')
      setApplications(applications.map(app => app._id === id ? { ...app, status } : app))
    } catch (err) {
      alert(err.message)
    }
  }

  useEffect(() => {
    const fetchApplications = async () => {
      setLoading(true)
      try {
        let url = 'http://localhost:5001/api/applications?'
        if (filterStatus) url += `status=${filterStatus}&`
        if (filterDrive) url += `placementDriveId=${filterDrive}&`

        const response = await fetch(url, {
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
  }, [token, filterStatus, filterDrive])

  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
  }

  return (
    <LayoutGroup>
      <div className='flex'>
        <motion.nav  className='w-72 h-screen flex flex-col text-white bg-indigo-600 shadow-2xl'>
          <motion.div className='mt-15 px-2'>
            <motion.div  onClick={() => navigate('/admin')} className='cursor-pointer'>
              <h2 className='font-bold text-3xl text-center'>Placement</h2>
              <h2 className='font-bold text-3xl text-center'>Tracker</h2>
            </motion.div>
            <motion.div >
              <ul className='flex flex-col gap-8 ml-3 mt-15'>
                <li>
                  <NavLink 
                    to='/admin/students' 
                    className={({ isActive }) => 
                      isActive 
                        ? 'px-3 font-bold transition-all' 
                        : 'hover:px-3 hover:font-bold transition-all'
                    }
                  >
                    Students
                  </NavLink>
                </li>
                <li>
                  <NavLink 
                    to='/admin/companies' 
                    className={({ isActive }) => 
                      isActive 
                        ? 'px-3 font-bold transition-all' 
                        : 'hover:px-3 hover:font-bold transition-all'
                    }
                  >
                    Companies
                  </NavLink>
                </li>
                <li>
                  <NavLink 
                    to='/admin/drives' 
                    className={({ isActive }) => 
                      isActive 
                        ? 'px-3 font-bold transition-all' 
                        : 'hover:px-3 hover:font-bold transition-all'
                    }
                  >
                    Drives
                  </NavLink>
                </li>
                <li>
                  <NavLink 
                    to='/admin/applications' 
                    className={({ isActive }) => 
                      isActive 
                        ? 'px-3 font-bold transition-all' 
                        : 'hover:px-3 hover:font-bold transition-all'
                    }
                  >
                    Applications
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
          <div className='flex justify-between items-center mb-8'>
            <h1 className='text-4xl font-bold text-indigo-700'>All Applications</h1>
            
            <div className='flex gap-4'>
              <select 
                value={filterDrive} 
                onChange={(e) => setFilterDrive(e.target.value)}
                className='border border-gray-300 p-2 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none cursor-pointer'
              >
                <option value=''>All Drives</option>
                {drives.map(d => (
                  <option key={d._id} value={d._id}>{d.company?.name} - {d.jobRole}</option>
                ))}
              </select>

              <select 
                value={filterStatus} 
                onChange={(e) => setFilterStatus(e.target.value)}
                className='border border-gray-300 p-2 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none cursor-pointer'
              >
                <option value=''>All Statuses</option>
                <option value='Applied'>Applied</option>
                <option value='Shortlisted'>Shortlisted</option>
                <option value='Interview Scheduled'>Interview Scheduled</option>
                <option value='Selected'>Selected</option>
                <option value='Rejected'>Rejected</option>
              </select>
            </div>
          </div>

          {loading && (
            <div className='text-gray-500 text-lg'>Loading applications...</div>
          )}

          {error && (
            <div className='bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded'>
              {error}
            </div>
          )}

          {applications.length === 0 && !loading && !error && (
            <div className='text-gray-500 text-lg'>No applications found.</div>
          )}

          <div className='flex flex-col gap-6'>
            {applications.map((app) => (
              <motion.div
                key={app._id}
                className='bg-white rounded-2xl shadow-xl p-6'
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ scale: 1.01 }}
                transition={{ duration: 0.2 }}
              >
                <div className='flex justify-between items-start mb-4'>
                  <div>
                    <h3 className='text-xl font-bold text-indigo-700'>{app.student?.name || 'Unknown Student'}</h3>
                    <p className='text-sm text-gray-500'>{app.student?.department || 'N/A'} • {app.student?.batch || 'N/A'}</p>
                  </div>
                  <select
                    onClick={(e) => e.stopPropagation()}
                    value={app.status || 'Applied'}
                    onChange={(e) => handleUpdateStatus(app._id, e.target.value)}
                    className={`px-3 py-1 rounded-full text-xs font-medium cursor-pointer border-none outline-none ${
                      app.status === 'Applied' ? 'bg-blue-100 text-blue-700' :
                      app.status === 'Shortlisted' ? 'bg-yellow-100 text-yellow-700' :
                      app.status === 'Interview Scheduled' ? 'bg-purple-100 text-purple-700' :
                      app.status === 'Selected' ? 'bg-green-100 text-green-700' :
                      app.status === 'Rejected' ? 'bg-red-100 text-red-700' :
                      'bg-gray-100 text-gray-700'
                    }`}
                  >
                    <option value='Applied'>Applied</option>
                    <option value='Shortlisted'>Shortlisted</option>
                    <option value='Interview Scheduled'>Interview Scheduled</option>
                    <option value='Selected'>Selected</option>
                    <option value='Rejected'>Rejected</option>
                  </select>
                </div>

                <div className='grid grid-cols-4 gap-6 pt-3 border-t border-gray-200'>
                  <div>
                    <p className='text-sm font-semibold text-gray-500'>Company & Role</p>
                    <p className='text-gray-800'>{app.placementDrive?.company?.name || 'N/A'} - {app.placementDrive?.jobRole || 'N/A'}</p>
                  </div>

                  <div>
                    <p className='text-sm font-semibold text-gray-500'>Roll No</p>
                    <p className='text-gray-800'>{app.student?.rollNumber || 'N/A'}</p>
                  </div>

                  <div>
                    <p className='text-sm font-semibold text-gray-500'>CGPA</p>
                    <p className='text-gray-800'>{app.student?.cgpa || 'N/A'}</p>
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

export default AdminApplications
