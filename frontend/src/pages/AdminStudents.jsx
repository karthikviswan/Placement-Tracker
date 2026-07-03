import React, { useState, useEffect } from 'react'
import { motion, LayoutGroup } from 'framer-motion'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const AdminStudents = () => {
  const { token } = useAuth()
  const navigate = useNavigate()
  const [students, setStudents] = useState([])
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [expandedStudentId, setExpandedStudentId] = useState(null)
  
  const [search, setSearch] = useState('')
  const [department, setDepartment] = useState('')
  const [batch, setBatch] = useState('')

  const fetchStudents = async (page = 1) => {
    setLoading(true)
    try {
      let url = `http://localhost:5001/api/students?page=${page}&limit=${pagination.limit}`
      if (search) url += `&search=${search}`
      if (department) url += `&department=${department}`
      if (batch) url += `&batch=${batch}`
      
      const res = await fetch(url, { headers: { 'Authorization': `Bearer ${token}` }})
      const result = await res.json()
      if (!res.ok) throw new Error(result.message || 'Failed to fetch students')
      
      setStudents(result.data.students)
      setPagination(result.data.pagination)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      if (token) fetchStudents(1)
    }, 300)
    return () => clearTimeout(delayDebounceFn)
  }, [token, search, department, batch])

  const handleToggleStatus = async (id, currentStatus) => {
    if (!window.confirm(`Are you sure you want to ${currentStatus ? 'deactivate' : 'activate'} this student?`)) return
    try {
      const res = await fetch(`http://localhost:5001/api/students/${id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ isActive: !currentStatus })
      })
      if (!res.ok) throw new Error('Failed to update status')
      
      // Update local state
      setStudents(students.map(s => s._id === id ? { ...s, isActive: !currentStatus } : s))
    } catch (err) {
      alert(err.message)
    }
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
                <li><NavLink to='/admin/students' className={({ isActive }) => isActive ? 'px-3 font-bold transition-all' : 'hover:px-3 hover:font-bold transition-all'}>Students</NavLink></li>
                <li><NavLink to='/admin/companies' className={({ isActive }) => isActive ? 'px-3 font-bold transition-all' : 'hover:px-3 hover:font-bold transition-all'}>Companies</NavLink></li>
                <li><NavLink to='/admin/drives' className={({ isActive }) => isActive ? 'px-3 font-bold transition-all' : 'hover:px-3 hover:font-bold transition-all'}>Drives</NavLink></li>
                <li><NavLink to='/admin/applications' className={({ isActive }) => isActive ? 'px-3 font-bold transition-all' : 'hover:px-3 hover:font-bold transition-all'}>Applications</NavLink></li>
                <li><NavLink to='/' className='mt-auto hover:px-3 hover:font-bold text-red-900 transition-all'>Logout</NavLink></li>
              </ul>
            </motion.div>
          </motion.div>
        </motion.nav>

        <motion.div className='flex-1 p-10 bg-gray-100 overflow-y-auto h-screen' initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
          <div className='flex justify-between items-center mb-8'>
            <h1 className='text-4xl font-bold text-indigo-700'>Students</h1>
          </div>

          <div className='flex gap-4 mb-8'>
            <input 
              type='text' 
              placeholder='Search by name, email, or roll no...' 
              value={search} 
              onChange={(e) => setSearch(e.target.value)}
              className='flex-1 border border-gray-300 p-3 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none'
            />
            <select value={department} onChange={(e) => setDepartment(e.target.value)} className='border border-gray-300 p-3 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none cursor-pointer'>
              <option value=''>All Departments</option>
              <option value='Computer Science'>Computer Science</option>
              <option value='Electrical Engineering'>Electrical Engineering</option>
              <option value='Civil Engineering'>Civil Engineering</option>
              <option value='Mechanical Engineering'>Mechanical Engineering</option>
            </select>
            <select value={batch} onChange={(e) => setBatch(e.target.value)} className='border border-gray-300 p-3 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none cursor-pointer'>
              <option value=''>All Batches</option>
              <option value='2023'>2023</option>
              <option value='2024'>2024</option>
              <option value='2025'>2025</option>
              <option value='2026'>2026</option>
            </select>
          </div>

          {error && <div className='bg-red-100 text-red-700 p-4 rounded-xl mb-6'>{error}</div>}
          
          {loading && !students.length ? (
            <div className='text-gray-500 text-lg'>Loading students...</div>
          ) : students.length === 0 ? (
            <div className='text-gray-500 text-lg'>No students found.</div>
          ) : (
            <div className='flex flex-col gap-6'>
              {students.map((student) => (
                <motion.div
                  key={student._id}
                  onClick={() => setExpandedStudentId(expandedStudentId === student._id ? null : student._id)}
                  className='bg-white rounded-2xl shadow-xl p-6 relative group cursor-pointer flex flex-col'
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  whileHover={{ scale: 1.01 }}
                  transition={{ duration: 0.2 }}
                >
                  <div className='flex justify-between items-center w-full'>
                    <div className='flex-1 grid grid-cols-4 gap-6 items-center'>
                      <div>
                        <p className='text-sm font-semibold text-gray-500'>Name & Roll No</p>
                        <p className='text-gray-800 font-bold'>{student.name}</p>
                        <p className='text-sm text-gray-500'>{student.rollNumber}</p>
                      </div>
                      <div>
                        <p className='text-sm font-semibold text-gray-500'>Dept & Batch</p>
                        <p className='text-gray-800'>{student.department}</p>
                        <p className='text-sm text-gray-500'>Batch of {student.batch}</p>
                      </div>
                      <div>
                        <p className='text-sm font-semibold text-gray-500'>Contact</p>
                        <p className='text-gray-800 break-all'>{student.email}</p>
                        <p className='text-sm text-gray-500'>{student.phone || 'N/A'}</p>
                      </div>
                      <div>
                        <p className='text-sm font-semibold text-gray-500'>CGPA & Status</p>
                        <p className='text-gray-800 font-medium'>{student.cgpa || 'N/A'}</p>
                        <span className={`inline-block mt-1 px-2 py-1 text-xs rounded-full ${student.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                          {student.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                    </div>
                    <div className='ml-4'>
                      <button 
                        onClick={(e) => { e.stopPropagation(); handleToggleStatus(student._id, student.isActive); }}
                        className={`px-4 py-2 rounded-xl font-medium transition-all text-sm shadow-md ${student.isActive ? 'bg-red-50 text-red-600 hover:bg-red-100' : 'bg-green-50 text-green-600 hover:bg-green-100'}`}
                      >
                        {student.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                    </div>
                  </div>

                  {expandedStudentId === student._id && (
                    <motion.div 
                      initial={{ opacity: 0, height: 0 }} 
                      animate={{ opacity: 1, height: 'auto' }} 
                      className='mt-6 pt-4 border-t border-gray-100'
                    >
                      <h4 className='text-sm font-bold text-gray-700 mb-3'>Resume & Skills</h4>
                      <div className='flex gap-8'>
                        <div>
                          <p className='text-sm text-gray-500 mb-1'>Skills</p>
                          <p className='text-sm text-gray-800'>{student.skills?.length > 0 ? student.skills.join(', ') : 'No skills listed'}</p>
                        </div>
                        <div>
                          <p className='text-sm text-gray-500 mb-1'>Resume</p>
                          {student.resumeUrl ? (
                            <a 
                              href={`http://localhost:5001${student.resumeUrl}`} 
                              target='_blank' 
                              rel='noreferrer' 
                              onClick={(e) => e.stopPropagation()}
                              className='text-sm font-medium text-indigo-600 hover:text-indigo-800 flex items-center gap-1'
                            >
                              <svg className='w-4 h-4' fill='none' stroke='currentColor' viewBox='0 0 24 24'><path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14' /></svg>
                              View Resume
                            </a>
                          ) : (
                            <p className='text-sm text-gray-500 italic'>Not uploaded</p>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </motion.div>
              ))}
            </div>
          )}

          {pagination.total > pagination.limit && (
            <div className='flex justify-center gap-4 mt-8'>
              <button 
                disabled={pagination.page === 1}
                onClick={() => fetchStudents(pagination.page - 1)}
                className='px-4 py-2 bg-white rounded-lg shadow disabled:opacity-50 hover:bg-gray-50'
              >
                Previous
              </button>
              <span className='px-4 py-2 text-gray-600 font-medium'>Page {pagination.page}</span>
              <button 
                disabled={pagination.page * pagination.limit >= pagination.total}
                onClick={() => fetchStudents(pagination.page + 1)}
                className='px-4 py-2 bg-white rounded-lg shadow disabled:opacity-50 hover:bg-gray-50'
              >
                Next
              </button>
            </div>
          )}
        </motion.div>
      </div>
    </LayoutGroup>
  )
}

export default AdminStudents
