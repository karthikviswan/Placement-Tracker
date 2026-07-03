import React, { useEffect, useState } from 'react'
import { motion, LayoutGroup } from 'framer-motion'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const Home = () => {
  const { token, role } = useAuth()
  const navigate = useNavigate()

  const [profile, setProfile] = useState(null)
  const [recentApplications, setRecentApplications] = useState([])
  const [recentDrives, setRecentDrives] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (role === 'admin') {
      navigate('/admin', { replace: true })
    }
  }, [role, navigate])

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true)
        const [profileRes, appsRes, drivesRes] = await Promise.all([
          fetch('http://localhost:5001/api/students/me', { headers: { 'Authorization': `Bearer ${token}` } }),
          fetch('http://localhost:5001/api/applications/me', { headers: { 'Authorization': `Bearer ${token}` } }),
          fetch('http://localhost:5001/api/drives', { headers: { 'Authorization': `Bearer ${token}` } })
        ])

        if (profileRes.ok) {
          const p = await profileRes.json()
          setProfile(p.data)
        }
        if (appsRes.ok) {
          const a = await appsRes.json()
          setRecentApplications(a.data.slice(0, 3)) // top 3
        }
        if (drivesRes.ok) {
          const d = await drivesRes.json()
          setRecentDrives(d.data.slice(0, 3)) // top 3
        }
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }

    if (token && role === 'student') {
      fetchDashboardData()
    }
  }, [token, role])

  if (role === 'admin') {
    return null
  }

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A'
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  }

  return (
    <LayoutGroup>
      <div className='flex'>
        <motion.nav  className='w-72 h-screen flex flex-col text-white bg-indigo-600 shadow-[4px_0px_8px_-1px_rgba(0,0,0,0.4)]' >
          <motion.div
            className='mt-15 px-2'
          >
            <motion.div
              
              onClick={() => { navigate('/home') }}
              className='cursor-pointer'
            >
              <h2 className='font-bold text-3xl text-center'>Placement</h2>
              <h2 className='font-bold text-3xl text-center'>Tracker</h2>
            </motion.div>
            <motion.div
              
            >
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
                  <NavLink to='/' className='hover:px-3 hover:font-bold  text-red-900 transition-all'>Logout</NavLink>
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
          {loading ? (
            <div className='text-gray-500 text-lg'>Loading dashboard...</div>
          ) : (
            <div className='max-w-5xl mx-auto'>
              <h1 className='text-4xl font-bold text-indigo-700 mb-12'>
                Welcome back, {profile?.name || 'Student'}!
              </h1>
              <div className='grid grid-cols-1 lg:grid-cols-2 gap-8'>
                {/* Recent Applications Mini View */}
                <div
                  onClick={() => navigate('/home/status')}
                  className='bg-white p-6 rounded-3xl shadow-xl hover:shadow-2xl transition-all cursor-pointer group border border-transparent hover:border-indigo-100'
                >
                  <div className='flex justify-between items-center mb-6'>
                    <h2 className='text-2xl font-bold text-indigo-700 group-hover:text-indigo-500 transition-colors'>Applications</h2>
                    <svg className='w-6 h-6 text-indigo-400 group-hover:translate-x-1 transition-transform' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
                      <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M9 5l7 7-7 7' />
                    </svg>
                  </div>
                  {recentApplications.length > 0 ? (
                    <div className='space-y-4'>
                      {recentApplications.map(app => (
                        <div key={app._id} className='flex justify-between items-center border-b border-gray-100 pb-4 last:border-0 last:pb-0'>
                          <div>
                            <p className='font-bold text-gray-800 text-lg'>{app.placementDrive?.company?.name || 'Unknown Company'}</p>
                            <p className='text-sm text-gray-500 font-medium'>{app.placementDrive?.jobRole}</p>
                          </div>
                          <span className={`px-4 py-1.5 rounded-full text-xs font-bold ${app.status === 'Applied' ? 'bg-blue-100 text-blue-700' :
                            app.status === 'Shortlisted' ? 'bg-yellow-100 text-yellow-700' :
                              app.status === 'Selected' ? 'bg-green-100 text-green-700' :
                                app.status === 'Rejected' ? 'bg-red-100 text-red-700' :
                                  'bg-gray-100 text-gray-700'
                            }`}>
                            {app.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className='text-gray-500 italic'>No recent applications.</p>
                  )}
                </div>

                {/* Upcoming Drives Mini View */}
                <div
                  onClick={() => navigate('/home/drives')}
                  className='bg-white p-6 rounded-3xl shadow-xl hover:shadow-2xl transition-all cursor-pointer group border border-transparent hover:border-indigo-100'
                >
                  <div className='flex justify-between items-center mb-6'>
                    <h2 className='text-2xl font-bold text-indigo-700 group-hover:text-indigo-500 transition-colors'>Drives</h2>
                    <svg className='w-6 h-6 text-indigo-400 group-hover:translate-x-1 transition-transform' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
                      <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M9 5l7 7-7 7' />
                    </svg>
                  </div>
                  {recentDrives.length > 0 ? (
                    <div className='space-y-4'>
                      {recentDrives.map(drive => (
                        <div key={drive._id} className='border-b border-gray-100 pb-4 last:border-0 last:pb-0'>
                          <div className='flex justify-between items-start'>
                            <div>
                              <p className='font-bold text-gray-800 text-lg'>{drive.company?.name || 'Unknown Company'}</p>
                              <p className='text-sm text-gray-500 font-medium'>{drive.jobRole}</p>
                            </div>
                            <span className={`px-3 py-1 rounded-lg text-xs font-bold shadow-sm ${drive.status === 'Upcoming' ? 'bg-green-100 text-green-700 border border-green-200' :
                              drive.status === 'Ongoing' ? 'bg-blue-100 text-blue-700 border border-blue-200' :
                                'bg-gray-100 text-gray-700 border border-gray-200'
                              }`}>
                              {drive.status}
                            </span>
                          </div>
                          <div className='mt-3 flex gap-4 text-xs text-gray-500 font-semibold bg-gray-50 p-2 rounded-xl'>
                            <p>CTC: <span className='text-gray-700'>{drive.packageCTC || 'N/A'}</span></p>
                            <p>Deadline: <span className='text-gray-700'>{formatDate(drive.applicationDeadline)}</span></p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className='text-gray-500 italic'>No upcoming drives.</p>
                  )}
                </div>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </LayoutGroup>
  )
}

export default Home