import React, { useState, useEffect } from 'react'
import { motion, LayoutGroup } from 'framer-motion'
import { NavLink, useParams, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const DriveDetail = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const isAdmin = location.pathname.startsWith('/admin')
  const { token } = useAuth()
  const [drive, setDrive] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [isEditing, setIsEditing] = useState(false)
  const [editData, setEditData] = useState(null)
  const [isApplying, setIsApplying] = useState(false)
  const [applySuccess, setApplySuccess] = useState(false)

  const handleEditChange = (field, value, category = null) => {
    if (category) {
      setEditData({
        ...editData,
        [category]: { ...editData[category], [field]: value }
      })
    } else {
      setEditData({ ...editData, [field]: value })
    }
  }

  const handleSave = async () => {
    try {
      const response = await fetch(`http://localhost:5001/api/drives/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(editData)
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.message || 'Failed to update')
      setDrive(result.data)
      setIsEditing(false)
    } catch (err) {
      alert(err.message)
    }
  }

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this placement drive?')) return
    try {
      const response = await fetch(`http://localhost:5001/api/drives/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.message || 'Failed to delete')
      navigate('/admin/drives')
    } catch (err) {
      alert(err.message)
    }
  }

  const handleApply = async () => {
    setIsApplying(true)
    setError(null)
    setApplySuccess(false)
    try {
      const response = await fetch(`http://localhost:5001/api/applications`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ placementDriveId: drive._id })
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.message || 'Failed to apply')
      setApplySuccess(true)
      alert('Application submitted successfully!')
    } catch (err) {
      alert(err.message)
    } finally {
      setIsApplying(false)
    }
  }

  useEffect(() => {
    const fetchDrive = async () => {
      try {
        const response = await fetch(`http://localhost:5001/api/drives/${id}`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        })
        const result = await response.json()
        if (!response.ok) {
          throw new Error(result.message || 'Failed to fetch drive')
        }
        setDrive(result.data)
        setEditData(result.data)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    if (token && id) {
      fetchDrive()
    }
  }, [token, id])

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
          className='flex-1 p-10 bg-gray-100'
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <button
            onClick={() => navigate(isAdmin ? '/admin/drives' : '/home/drives')}
            className='mb-6 text-indigo-600 hover:text-indigo-800 font-medium flex items-center gap-2'
          >
            <svg className='w-5 h-5' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
              <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M15 19l-7-7 7-7' />
            </svg>
            Back to Drives
          </button>

          {loading && (
            <div className='text-gray-500 text-lg'>Loading drive details...</div>
          )}

          {error && (
            <div className='bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded'>
              {error}
            </div>
          )}

          {drive && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              {isEditing ? (
                <div className='bg-white rounded-2xl shadow-xl p-8 mb-6'>
                  <div className='flex items-center justify-between mb-6'>
                    <h2 className='text-2xl font-bold text-indigo-700'>Edit Drive Details</h2>
                    <button onClick={() => { setIsEditing(false); setEditData(drive); }} className='p-2 hover:bg-indigo-100 rounded-full transition-colors' title='Cancel Edit'>
                      <svg className='w-5 h-5 text-indigo-600' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
                        <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M6 18L18 6M6 6l12 12' />
                      </svg>
                    </button>
                  </div>
                  <form className='space-y-4'>
                    <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                      <div>
                        <label className='block text-sm font-semibold text-gray-500 mb-1'>Company Name</label>
                        <input className='w-full border border-gray-300 p-3 rounded-2xl text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500' value={editData.company.name} onChange={e => handleEditChange('name', e.target.value, 'company')} />
                      </div>
                      <div>
                        <label className='block text-sm font-semibold text-gray-500 mb-1'>Industry</label>
                        <input className='w-full border border-gray-300 p-3 rounded-2xl text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500' value={editData.company.industry} onChange={e => handleEditChange('industry', e.target.value, 'company')} />
                      </div>
                      <div>
                        <label className='block text-sm font-semibold text-gray-500 mb-1'>Location</label>
                        <input className='w-full border border-gray-300 p-3 rounded-2xl text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500' value={editData.company.location} onChange={e => handleEditChange('location', e.target.value, 'company')} />
                      </div>
                      <div>
                        <label className='block text-sm font-semibold text-gray-500 mb-1'>Status</label>
                        <select className='w-full border border-gray-300 p-3 rounded-2xl text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500' value={editData.status} onChange={e => handleEditChange('status', e.target.value)}>
                          <option value='Upcoming'>Upcoming</option>
                          <option value='Ongoing'>Ongoing</option>
                          <option value='Closed'>Closed</option>
                        </select>
                      </div>
                      <div>
                        <label className='block text-sm font-semibold text-gray-500 mb-1'>Job Role</label>
                        <input className='w-full border border-gray-300 p-3 rounded-2xl text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500' value={editData.jobRole} onChange={e => handleEditChange('jobRole', e.target.value)} />
                      </div>
                      <div>
                        <label className='block text-sm font-semibold text-gray-500 mb-1'>Job Type</label>
                        <select className='w-full border border-gray-300 p-3 rounded-2xl text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500' value={editData.jobType} onChange={e => handleEditChange('jobType', e.target.value)}>
                          <option value='Full-Time'>Full-Time</option>
                          <option value='Internship'>Internship</option>
                          <option value='Internship + PPO'>Internship + PPO</option>
                        </select>
                      </div>
                      <div>
                        <label className='block text-sm font-semibold text-gray-500 mb-1'>Package (CTC)</label>
                        <input className='w-full border border-gray-300 p-3 rounded-2xl text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500' value={editData.packageCTC} onChange={e => handleEditChange('packageCTC', e.target.value)} />
                      </div>
                      <div>
                        <label className='block text-sm font-semibold text-gray-500 mb-1'>Application Deadline</label>
                        <input type='date' className='w-full border border-gray-300 p-3 rounded-2xl text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500' value={editData.applicationDeadline ? editData.applicationDeadline.split('T')[0] : ''} onChange={e => handleEditChange('applicationDeadline', e.target.value)} />
                      </div>
                      <div>
                        <label className='block text-sm font-semibold text-gray-500 mb-1'>Minimum CGPA</label>
                        <input type='number' step='0.1' className='w-full border border-gray-300 p-3 rounded-2xl text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500' value={editData.eligibility.minCgpa || ''} onChange={e => handleEditChange('minCgpa', e.target.value, 'eligibility')} />
                      </div>
                      <div>
                        <label className='block text-sm font-semibold text-gray-500 mb-1'>Allowed Departments</label>
                        <select 
                          multiple 
                          className='w-full border border-gray-300 p-3 rounded-2xl text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 h-24 bg-white cursor-pointer'
                          value={editData.eligibility.allowedDepartments || []} 
                          onChange={e => {
                            const selectedOptions = Array.from(e.target.selectedOptions, option => option.value);
                            handleEditChange('allowedDepartments', selectedOptions, 'eligibility');
                          }}
                        >
                          <option value="Computer Science">Computer Science</option>
                          <option value="Electrical Engineering">Electrical Engineering</option>
                          <option value="Civil Engineering">Civil Engineering</option>
                          <option value="Mechanical Engineering">Mechanical Engineering</option>
                        </select>
                        <p className='text-xs text-gray-400 mt-1'>Cmd/Ctrl + Click to select multiple</p>
                      </div>
                      <div className='md:col-span-2'>
                        <label className='block text-sm font-semibold text-gray-500 mb-1'>Allowed Batches</label>
                        <input className='w-full border border-gray-300 p-3 rounded-2xl text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500' value={editData.eligibility.allowedBatches.join(', ')} onChange={e => handleEditChange('allowedBatches', e.target.value.split(',').map(s => s.trim()), 'eligibility')} placeholder='Comma separated' />
                      </div>
                    </div>
                    <div className='flex gap-3 pt-4'>
                      <button type='button' onClick={handleSave} className='flex-1 bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-2xl transition-all font-semibold'>Save Changes</button>
                      <button type='button' onClick={() => { setIsEditing(false); setEditData(drive); }} className='flex-1 bg-gray-200 hover:bg-gray-300 text-gray-700 py-3 rounded-2xl transition-all font-semibold'>Cancel</button>
                    </div>
                  </form>
                </div>
              ) : (
                <>
                  <div className='bg-white rounded-2xl shadow-xl p-8 mb-6'>
                    <div className='flex justify-between items-start mb-6'>
                      <div>
                        <h1 className='text-4xl font-bold text-indigo-700 mb-2'>{drive.company.name}</h1>
                        <p className='text-lg text-gray-500'>{drive.company.industry} • {drive.company.location}</p>
                      </div>
                      <div className='flex items-center gap-4'>
                        {isAdmin && (
                          <div className='flex gap-2'>
                            <button onClick={() => setIsEditing(true)} className='p-2 hover:bg-indigo-100 rounded-full transition-colors' title='Edit Drive'>
                              <svg className='w-5 h-5 text-indigo-600' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
                                <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z' />
                              </svg>
                            </button>
                            <button onClick={handleDelete} className='p-2 hover:bg-red-100 rounded-full transition-colors' title='Delete Drive'>
                              <svg className='w-5 h-5 text-red-600' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
                                <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16' />
                              </svg>
                            </button>
                          </div>
                        )}
                        <span className={`px-4 py-2 rounded-full text-sm font-medium ${drive.status === 'Upcoming' ? 'bg-green-100 text-green-700' :
                            drive.status === 'Ongoing' ? 'bg-blue-100 text-blue-700' :
                              drive.status === 'Closed' ? 'bg-red-100 text-red-700' :
                                'bg-gray-100 text-gray-700'
                          }`}>
                          {drive.status}
                        </span>
                      </div>
                    </div>

                    {drive.company.website && (
                      <a
                        href={drive.company.website}
                        target='_blank'
                        rel='noopener noreferrer'
                        className='inline-flex items-center gap-2 text-indigo-600 hover:text-indigo-800 font-medium mb-6'
                      >
                        Visit Company Website
                        <svg className='w-4 h-4' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
                          <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14' />
                        </svg>
                      </a>
                    )}
                  </div>

                  <div className='grid grid-cols-1 md:grid-cols-2 gap-6 mb-6'>
                    <div className='bg-white rounded-2xl shadow-xl p-6'>
                      <h2 className='text-2xl font-bold text-indigo-700 mb-4'>Job Details</h2>
                      <div className='space-y-4'>
                        <div>
                          <p className='text-sm font-semibold text-gray-500'>Role</p>
                          <p className='text-lg text-gray-800'>{drive.jobRole}</p>
                        </div>
                        <div>
                          <p className='text-sm font-semibold text-gray-500'>Job Type</p>
                          <p className='text-lg text-gray-800'>{drive.jobType}</p>
                        </div>
                        <div>
                          <p className='text-sm font-semibold text-gray-500'>Package (CTC)</p>
                          <p className='text-lg text-gray-800'>{drive.packageCTC}</p>
                        </div>
                        <div>
                          <p className='text-sm font-semibold text-gray-500'>Application Deadline</p>
                          <p className='text-lg text-gray-800'>{formatDate(drive.applicationDeadline)}</p>
                        </div>
                      </div>
                    </div>

                    <div className='bg-white rounded-2xl shadow-xl p-6'>
                      <h2 className='text-2xl font-bold text-indigo-700 mb-4'>Eligibility Criteria</h2>
                      <div className='space-y-4'>
                        <div>
                          <p className='text-sm font-semibold text-gray-500'>Minimum CGPA</p>
                          <p className='text-lg text-gray-800'>{drive.eligibility.minCgpa || 'N/A'}</p>
                        </div>
                        <div>
                          <p className='text-sm font-semibold text-gray-500'>Allowed Departments</p>
                          {drive.eligibility.allowedDepartments.length > 0 ? (
                            <div className='flex flex-wrap gap-2 mt-1'>
                              {drive.eligibility.allowedDepartments.map((dept, index) => (
                                <span
                                  key={index}
                                  className='px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full text-sm'
                                >
                                  {dept}
                                </span>
                              ))}
                            </div>
                          ) : (
                            <p className='text-lg text-gray-800'>All Departments</p>
                          )}
                        </div>
                        <div>
                          <p className='text-sm font-semibold text-gray-500'>Allowed Batches</p>
                          {drive.eligibility.allowedBatches.length > 0 ? (
                            <div className='flex flex-wrap gap-2 mt-1'>
                              {drive.eligibility.allowedBatches.map((batch, index) => (
                                <span
                                  key={index}
                                  className='px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full text-sm'
                                >
                                  {batch}
                                </span>
                              ))}
                            </div>
                          ) : (
                            <p className='text-lg text-gray-800'>All Batches</p>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {!isAdmin && (
                    <div className='mt-8 flex justify-center'>
                      <button
                        onClick={handleApply}
                        disabled={isApplying || drive.status === 'Closed' || (drive.applicationDeadline && new Date() > new Date(drive.applicationDeadline))}
                        className='px-10 py-4 bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-400 text-white rounded-2xl font-bold text-lg shadow-lg hover:shadow-xl transition-all w-full md:w-auto'
                      >
                        {isApplying ? 'Applying...' : 'Apply Now'}
                      </button>
                    </div>
                  )}
                </>
              )}
            </motion.div>
          )}
        </motion.div>
      </div>
    </LayoutGroup>
  )
}

export default DriveDetail
