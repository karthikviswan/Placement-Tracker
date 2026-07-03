import { motion, LayoutGroup } from 'framer-motion'
import { NavLink } from 'react-router-dom'
import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useForm } from 'react-hook-form'

const Profile = () => {
  const navigate = useNavigate()
  const { token } = useAuth()
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState(null)
  const [file, setFile] = useState(null)
  const [isEditing, setIsEditing] = useState(false)
  const [isEditingResume, setIsEditingResume] = useState(false)
  const [updating, setUpdating] = useState(false)
  const { register, handleSubmit, reset, setValue } = useForm()

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await fetch('http://localhost:5001/api/students/me', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        })
        const result = await response.json()
        if (!response.ok) {
          throw new Error(result.message || 'Failed to fetch profile')
        }
        setProfile(result.data)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    if (token) {
      fetchProfile()
    }
  }, [token])

  const handleEditToggle = () => {
    if (isEditing) {
      reset()
    } else {
      // Pre-fill form with current profile data
      if (profile) {
        setValue('name', profile.name || '')
        setValue('department', profile.department || '')
        setValue('batch', profile.batch || '')
        setValue('cgpa', profile.cgpa || '')
        setValue('phone', profile.phone || '')
        setValue('skills', profile.skills || [])
      }
    }
    setIsEditing(!isEditing)
  }

  const handleUpdate = async (data) => {
    setUpdating(true)
    try {
      // Convert comma-separated skills to array
      const updateData = {
        ...data,
        skills: typeof data.skills === 'string' ? data.skills.split(',').map(s => s.trim()).filter(s => s) : data.skills
      }

      const response = await fetch('http://localhost:5001/api/students/me', {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(updateData)
      })

      const result = await response.json()
      if (!response.ok) {
        throw new Error(result.message || 'Failed to update profile')
      }

      // Refresh profile
      const profileResponse = await fetch('http://localhost:5001/api/students/me', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
      const profileResult = await profileResponse.json()
      if (profileResponse.ok) {
        setProfile(profileResult.data)
      }
      setIsEditing(false)
    } catch (err) {
      setError(err.message)
    } finally {
      setUpdating(false)
    }
  }

  const handleFileChange = (e) => {
    setFile(e.target.files[0])
    setUploadError(null)
  }

  const handleUpload = async (e) => {
    e.preventDefault()
    if (!file) {
      setUploadError('Please select a file')
      return
    }

    if (file.type !== 'application/pdf') {
      setUploadError('Please upload a PDF file')
      return
    }

    setUploading(true)
    setUploadError(null)

    const formData = new FormData()
    formData.append('resume', file)

    try {
      const response = await fetch('http://localhost:5001/api/students/resume', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      })

      const result = await response.json()
      if (!response.ok) {
        throw new Error(result.message || 'Failed to upload resume')
      }

      // Refresh profile to get updated resume URL
      const profileResponse = await fetch('http://localhost:5001/api/students/me', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
      const profileResult = await profileResponse.json()
      if (profileResponse.ok) {
        setProfile(profileResult.data)
      }
      setFile(null)
      setIsEditingResume(false)
    } catch (err) {
      setUploadError(err.message)
    } finally {
      setUploading(false)
    }
  }

  return (
  <LayoutGroup>
    <div className = 'flex'>
        <motion.nav  className = 'w-72 h-screen flex flex-col text-white  bg-indigo-600 shadow-2xl' >
            <motion.div 
            className='mt-15 px-2'
            >
              <motion.div
              
              onClick={() => navigate('/home')}
              className = 'cursor-pointer'
              >
                  <h2 className = 'font-bold text-3xl text-center'>Placement</h2>
                  <h2 className = 'font-bold text-3xl text-center'>Tracker</h2>
              </motion.div>
              <motion.div
              
              >
                <ul className= 'flex flex-col gap-8 ml-3 mt-15'>
                  <li>
                      <NavLink 
                        to = '/home/drives' 
                        className = {({ isActive }) => 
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
                        to = '/home/status' 
                        className = {({ isActive }) => 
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
                        to = '/home/profile' 
                        className = {({ isActive }) => 
                          isActive 
                            ? 'px-3 font-bold transition-all' 
                            : 'hover:px-3 hover:font-bold transition-all'
                        }
                      >
                        My Profile
                      </NavLink>
                  </li>
                  <li>
                      <NavLink to = '/' className = 'mt-auto hover:px-3 hover:font-bold text-red-900 transition-all'>Logout</NavLink>
                  </li>
                </ul>
              </motion.div>
            </motion.div>
        </motion.nav>
        
        <motion.div 
          className='flex-1 flex p-10 bg-gray-100 gap-6'
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <div className='w-1/2 flex flex-col'>
            <div className='flex items-center justify-between mb-8'>
              <h1 className='text-2xl font-bold text-indigo-700'>My Profile</h1>
              <button
                onClick={handleEditToggle}
                className='p-2 hover:bg-indigo-100 rounded-full transition-colors'
                title={isEditing ? 'Cancel Edit' : 'Edit Profile'}
              >
                <svg className='w-5 h-5 text-indigo-600' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
                  {isEditing ? (
                    <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M6 18L18 6M6 6l12 12' />
                  ) : (
                    <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z' />
                  )}
                </svg>
              </button>
            </div>
            
            {loading && (
              <div className='text-gray-500 text-lg'>Loading profile...</div>
            )}
            
            {error && (
              <div className='bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded'>
                {error}
              </div>
            )}
            
            {profile && (
              <motion.div 
                className='bg-white rounded-2xl shadow-xl p-8 flex-1'
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
              >
                {isEditing ? (
                  <form onSubmit={handleSubmit(handleUpdate)} className='space-y-4'>
                    <div>
                      <label className='block text-sm font-semibold text-gray-500 mb-1'>Email</label>
                      <input
                        {...register('email')}
                        defaultValue={profile.email}
                        disabled
                        className='w-full border border-gray-300 p-3 rounded-2xl text-gray-400 bg-gray-100 cursor-not-allowed'
                      />
                    </div>
                    <div>
                      <label className='block text-sm font-semibold text-gray-500 mb-1'>Roll Number</label>
                      <input
                        {...register('rollNumber')}
                        defaultValue={profile.rollNumber}
                        disabled
                        className='w-full border border-gray-300 p-3 rounded-2xl text-gray-400 bg-gray-100 cursor-not-allowed'
                      />
                    </div>
                    <div>
                      <label className='block text-sm font-semibold text-gray-500 mb-1'>Name</label>
                      <input
                        {...register('name')}
                        defaultValue={profile.name}
                        className='w-full border border-gray-300 p-3 rounded-2xl text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500'
                      />
                    </div>
                    <div>
                      <label className='block text-sm font-semibold text-gray-500 mb-1'>Department</label>
                      <select
                        {...register('department')}
                        defaultValue={profile.department}
                        className='w-full border border-gray-300 p-3 rounded-2xl text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white cursor-pointer'
                      >
                        <option value="">Select Department</option>
                        <option value="Computer Science">Computer Science</option>
                        <option value="Electrical Engineering">Electrical Engineering</option>
                        <option value="Civil Engineering">Civil Engineering</option>
                        <option value="Mechanical Engineering">Mechanical Engineering</option>
                      </select>
                    </div>
                    <div>
                      <label className='block text-sm font-semibold text-gray-500 mb-1'>Batch</label>
                      <input
                        {...register('batch')}
                        defaultValue={profile.batch}
                        className='w-full border border-gray-300 p-3 rounded-2xl text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500'
                      />
                    </div>
                    <div>
                      <label className='block text-sm font-semibold text-gray-500 mb-1'>CGPA</label>
                      <input
                        {...register('cgpa')}
                        defaultValue={profile.cgpa}
                        type='number'
                        step='0.01'
                        className='w-full border border-gray-300 p-3 rounded-2xl text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500'
                      />
                    </div>
                    <div>
                      <label className='block text-sm font-semibold text-gray-500 mb-1'>Phone</label>
                      <input
                        {...register('phone')}
                        defaultValue={profile.phone}
                        className='w-full border border-gray-300 p-3 rounded-2xl text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500'
                      />
                    </div>
                    <div>
                      <label className='block text-sm font-semibold text-gray-500 mb-1'>Skills (comma separated)</label>
                      <input
                        {...register('skills')}
                        defaultValue={Array.isArray(profile.skills) ? profile.skills.join(', ') : ''}
                        className='w-full border border-gray-300 p-3 rounded-2xl text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500'
                      />
                    </div>
                    <div className='flex gap-3 pt-4'>
                      <button
                        type='submit'
                        disabled={updating}
                        className='flex-1 bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-400 text-white py-3 rounded-2xl transition-all'
                      >
                        {updating ? 'Updating...' : 'Save Changes'}
                      </button>
                      <button
                        type='button'
                        onClick={handleEditToggle}
                        className='flex-1 bg-gray-200 hover:bg-gray-300 text-gray-700 py-3 rounded-2xl transition-all'
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className='space-y-6'>
                    {Object.entries(profile).map(([key, value]) => {
                      const excludedFields = ['role', 'isActive', 'createdAt', 'updatedAt', '__v', '_id', 'resume', 'resumeLink', 'resumeUrl']
                      if (excludedFields.includes(key)) return null
                      
                      const label = key.replace(/([A-Z])/g, ' $1').trim()
                      
                      // Handle skills as rounded boxes
                      if (key === 'skills' && Array.isArray(value)) {
                        return (
                          <div key={key}>
                            <label className='block text-sm font-semibold text-gray-500 mb-2 capitalize'>{label}</label>
                            <div className='flex flex-wrap gap-2'>
                              {value.map((skill, index) => (
                                <span 
                                  key={index}
                                  className='px-4 py-2 bg-indigo-600 text-white rounded-2xl text-sm font-medium'
                                >
                                  {skill}
                                </span>
                              ))}
                            </div>
                          </div>
                        )
                      }
                      
                      return (
                        <div key={key}>
                          <label className='block text-sm font-semibold text-gray-500 mb-1 capitalize'>{label}</label>
                          <p className='text-lg text-gray-800'>{value || 'N/A'}</p>
                        </div>
                      )
                    })}
                  </div>
                )}
              </motion.div>
            )}
          </div>
          
          {profile && (
            <div className='w-1/2 flex flex-col'>
              <div className='flex items-center justify-between mb-4'>
                <h2 className='text-2xl font-bold text-indigo-700'>Resume</h2>
                <button
                  onClick={() => setIsEditingResume(!isEditingResume)}
                  className='p-2 hover:bg-indigo-100 rounded-full transition-colors'
                  title={isEditingResume ? 'Cancel Edit' : 'Edit Resume'}
                >
                  <svg className='w-5 h-5 text-indigo-600' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
                    {isEditingResume ? (
                      <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M6 18L18 6M6 6l12 12' />
                    ) : (
                      <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z' />
                    )}
                  </svg>
                </button>
              </div>
              <div className='bg-white rounded-2xl shadow-xl p-6 flex-1'>
                {isEditingResume || !profile.resumeUrl || profile.resumeUrl.trim() === '' ? (
                  <div className='flex flex-col items-center justify-center h-full'>
                    <p className='text-gray-500 mb-4'>{profile.resumeUrl && profile.resumeUrl.trim() !== '' ? 'Update Resume' : 'No resume uploaded'}</p>
                    <form onSubmit={handleUpload} className='w-full max-w-sm'>
                      <div className='mb-4'>
                        <input
                          type='file'
                          accept='.pdf'
                          onChange={handleFileChange}
                          className='w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100'
                        />
                      </div>
                      {uploadError && (
                        <div className='bg-red-100 border border-red-400 text-red-700 px-3 py-2 rounded mb-3 text-sm'>
                          {uploadError}
                        </div>
                      )}
                      <button
                        type='submit'
                        disabled={uploading || !file}
                        className='w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-400 text-white py-2 rounded-2xl transition-all'
                      >
                        {uploading ? 'Uploading...' : profile.resumeUrl && profile.resumeUrl.trim() !== '' ? 'Update Resume' : 'Upload Resume'}
                      </button>
                    </form>
                  </div>
                ) : (
                  <iframe
                    src={(() => {
                      const resumePath = profile.resumeUrl
                      // If resume starts with / or http, use it directly
                      if (resumePath.startsWith('/') || resumePath.startsWith('http')) {
                        return resumePath.startsWith('http') ? resumePath : `http://localhost:5001${resumePath}`
                      }
                      // Otherwise construct the URL
                      return `http://localhost:5001/resumes/${resumePath}`
                    })()}
                    className='w-full h-full rounded-xl'
                    title="Resume Preview"
                  />
                )}
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </LayoutGroup>
  )
}

export default Profile