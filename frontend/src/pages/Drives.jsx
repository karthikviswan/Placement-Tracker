import React, { useState, useEffect } from 'react'
import { motion, LayoutGroup } from 'framer-motion'
import { NavLink, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const Drives = () => {
  const { token } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const isAdmin = location.pathname.startsWith('/admin')
  const [drives, setDrives] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const [isAdding, setIsAdding] = useState(false)
  const [companies, setCompanies] = useState([])
  const [formData, setFormData] = useState({
    company: '', jobRole: '', description: '', jobType: 'Full-Time', packageCTC: '',
    eligibility: { minCgpa: '', allowedDepartments: [], allowedBatches: [] },
    driveDate: '', applicationDeadline: '', status: 'Upcoming'
  })

  useEffect(() => {
    if (isAdmin && token) {
      fetch('http://localhost:5001/api/companies', {
        headers: { 'Authorization': `Bearer ${token}` }
      })
        .then(res => res.json())
        .then(data => setCompanies(data.data || []))
        .catch(err => console.error(err))
    }
  }, [isAdmin, token])

  const handleCreate = async (e) => {
    e.preventDefault()
    try {
      const response = await fetch('http://localhost:5001/api/drives', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.message || 'Failed to create drive')
      setDrives([result.data, ...drives])
      setIsAdding(false)
      setFormData({
        company: '', jobRole: '', description: '', jobType: 'Full-Time', packageCTC: '',
        eligibility: { minCgpa: '', allowedDepartments: [], allowedBatches: [] },
        driveDate: '', applicationDeadline: '', status: 'Upcoming'
      })
    } catch (err) {
      alert(err.message)
    }
  }

  const handleFormChange = (field, value, category = null) => {
    if (category) {
      setFormData({ ...formData, [category]: { ...formData[category], [field]: value } })
    } else {
      setFormData({ ...formData, [field]: value })
    }
  }

  useEffect(() => {
    const fetchDrives = async () => {
      try {
        const response = await fetch('http://localhost:5001/api/drives', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        })
        const result = await response.json()
        if (!response.ok) {
          throw new Error(result.message || 'Failed to fetch drives')
        }
        setDrives(result.data)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    if (token) {
      fetchDrives()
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
            <motion.div  className='cursor-pointer' onClick={() => navigate(isAdmin ? '/admin' : '/home')}>
              <h2 className='font-bold text-3xl text-center'>Placement</h2>
              <h2 className='font-bold text-3xl text-center'>Tracker</h2>
            </motion.div>
            <motion.div >
              <ul className='flex flex-col gap-8 ml-3 mt-15'>
                {isAdmin ? (
                  <>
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
                  </>
                ) : (
                  <>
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
                  </>
                )}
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
            <h1 className='text-4xl font-bold text-indigo-700'>Placement Drives</h1>
            {isAdmin && (
              <button
                onClick={() => setIsAdding(!isAdding)}
                className='bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl font-medium transition-all shadow-md'
              >
                {isAdding ? 'Cancel Adding' : 'Add New Drive'}
              </button>
            )}
          </div>

          {isAdding && isAdmin && (
            <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className='bg-white rounded-2xl shadow-xl p-8 mb-8'>
              <h2 className='text-2xl font-bold text-indigo-700 mb-6'>Create New Placement Drive</h2>
              <form onSubmit={handleCreate} className='grid grid-cols-1 md:grid-cols-2 gap-6'>
                <div>
                  <label className='block text-sm font-semibold text-gray-500 mb-1'>Company *</label>
                  <select required className='w-full border border-gray-300 p-3 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none' value={formData.company} onChange={e => handleFormChange('company', e.target.value)}>
                    <option value=''>Select a Company</option>
                    {companies.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className='block text-sm font-semibold text-gray-500 mb-1'>Job Role *</label>
                  <input required className='w-full border border-gray-300 p-3 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none' value={formData.jobRole} onChange={e => handleFormChange('jobRole', e.target.value)} />
                </div>
                <div>
                  <label className='block text-sm font-semibold text-gray-500 mb-1'>Job Type</label>
                  <select className='w-full border border-gray-300 p-3 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none' value={formData.jobType} onChange={e => handleFormChange('jobType', e.target.value)}>
                    <option value='Full-Time'>Full-Time</option>
                    <option value='Internship'>Internship</option>
                    <option value='Internship + PPO'>Internship + PPO</option>
                  </select>
                </div>
                <div>
                  <label className='block text-sm font-semibold text-gray-500 mb-1'>Package (CTC)</label>
                  <input className='w-full border border-gray-300 p-3 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none' value={formData.packageCTC} onChange={e => handleFormChange('packageCTC', e.target.value)} />
                </div>
                <div>
                  <label className='block text-sm font-semibold text-gray-500 mb-1'>Application Deadline *</label>
                  <input required type='date' className='w-full border border-gray-300 p-3 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none' value={formData.applicationDeadline} onChange={e => handleFormChange('applicationDeadline', e.target.value)} />
                </div>
                <div>
                  <label className='block text-sm font-semibold text-gray-500 mb-1'>Drive Date</label>
                  <input type='date' className='w-full border border-gray-300 p-3 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none' value={formData.driveDate} onChange={e => handleFormChange('driveDate', e.target.value)} />
                </div>
                <div>
                  <label className='block text-sm font-semibold text-gray-500 mb-1'>Minimum CGPA</label>
                  <input type='number' step='0.1' className='w-full border border-gray-300 p-3 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none' value={formData.eligibility.minCgpa} onChange={e => handleFormChange('minCgpa', e.target.value, 'eligibility')} />
                </div>
                <div>
                  <label className='block text-sm font-semibold text-gray-500 mb-1'>Allowed Departments</label>
                  <select 
                    multiple 
                    className='w-full border border-gray-300 p-3 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none h-24 bg-white cursor-pointer'
                    value={formData.eligibility.allowedDepartments} 
                    onChange={e => {
                      const selectedOptions = Array.from(e.target.selectedOptions, option => option.value);
                      handleFormChange('allowedDepartments', selectedOptions, 'eligibility');
                    }}
                  >
                    <option value="Computer Science">Computer Science</option>
                    <option value="Electrical Engineering">Electrical Engineering</option>
                    <option value="Civil Engineering">Civil Engineering</option>
                    <option value="Mechanical Engineering">Mechanical Engineering</option>
                  </select>
                  <p className='text-xs text-gray-400 mt-1'>Cmd/Ctrl + Click to select multiple</p>
                </div>
                <div>
                  <label className='block text-sm font-semibold text-gray-500 mb-1'>Status</label>
                  <select className='w-full border border-gray-300 p-3 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none' value={formData.status} onChange={e => handleFormChange('status', e.target.value)}>
                    <option value='Upcoming'>Upcoming</option>
                    <option value='Ongoing'>Ongoing</option>
                    <option value='Closed'>Closed</option>
                  </select>
                </div>
                <div className='md:col-span-2'>
                  <label className='block text-sm font-semibold text-gray-500 mb-1'>Description</label>
                  <textarea rows='3' className='w-full border border-gray-300 p-3 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none' value={formData.description} onChange={e => handleFormChange('description', e.target.value)} />
                </div>
                <div className='md:col-span-2 flex justify-end gap-4'>
                  <button type='button' onClick={() => setIsAdding(false)} className='px-6 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-xl font-medium transition-all'>Cancel</button>
                  <button type='submit' className='px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-medium transition-all shadow-md'>Create Drive</button>
                </div>
              </form>
            </motion.div>
          )}

          {loading && (
            <div className='text-gray-500 text-lg'>Loading drives...</div>
          )}

          {error && (
            <div className='bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded'>
              {error}
            </div>
          )}

          {drives.length === 0 && !loading && !error && (
            <div className='text-gray-500 text-lg'>No placement drives available</div>
          )}

          <div className='flex flex-col gap-6'>
            {drives.map((drive) => (
              <motion.div
                key={drive._id}
                onClick={() => navigate(isAdmin ? `/admin/drives/${drive._id}` : `/home/drives/${drive._id}`)}
                className='bg-white rounded-2xl shadow-xl p-6 cursor-pointer'
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ scale: 1.02 }}
                transition={{ duration: 0.2 }}
              >
                <div className='flex justify-between items-start mb-4'>
                  <div>
                    <h3 className='text-xl font-bold text-indigo-700'>{drive.company.name}</h3>
                    <p className='text-sm text-gray-500'>{drive.company.industry} • {drive.company.location}</p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${drive.status === 'Upcoming' ? 'bg-green-100 text-green-700' :
                    drive.status === 'Ongoing' ? 'bg-blue-100 text-blue-700' :
                      drive.status === 'Closed' ? 'bg-red-100 text-red-700' :
                        'bg-gray-100 text-gray-700'
                    }`}>
                    {drive.status}
                  </span>
                </div>

                <div className='grid grid-cols-2 md:grid-cols-4 gap-6'>
                  <div>
                    <p className='text-sm font-semibold text-gray-500'>Role</p>
                    <p className='text-gray-800'>{drive.jobRole}</p>
                  </div>

                  <div>
                    <p className='text-sm font-semibold text-gray-500'>Job Type</p>
                    <p className='text-gray-800'>{drive.jobType}</p>
                  </div>

                  <div>
                    <p className='text-sm font-semibold text-gray-500'>Package</p>
                    <p className='text-gray-800'>{drive.packageCTC}</p>
                  </div>

                  <div>
                    <p className='text-sm font-semibold text-gray-500'>Application Deadline</p>
                    <p className='text-gray-800'>{formatDate(drive.applicationDeadline)}</p>
                  </div>
                </div>

                <div className='mt-4 pt-4 border-t border-gray-100'>
                  <p className='text-sm font-semibold text-gray-500 mb-2'>Eligibility</p>
                  <div className='flex flex-wrap gap-4 text-sm'>
                    <p className='text-gray-700 bg-gray-50 px-3 py-1 rounded-full'>Min CGPA: {drive.eligibility.minCgpa || 'N/A'}</p>
                    {drive.eligibility.allowedDepartments.length > 0 && (
                      <p className='text-gray-700 bg-gray-50 px-3 py-1 rounded-full'>
                        Departments: {drive.eligibility.allowedDepartments.join(', ')}
                      </p>
                    )}
                    {drive.eligibility.allowedBatches.length > 0 && (
                      <p className='text-gray-700 bg-gray-50 px-3 py-1 rounded-full'>
                        Batches: {drive.eligibility.allowedBatches.join(', ')}
                      </p>
                    )}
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

export default Drives