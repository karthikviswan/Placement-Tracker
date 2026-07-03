import React, { useState, useEffect } from 'react'
import { motion, LayoutGroup } from 'framer-motion'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const AdminCompanies = () => {
  const { token } = useAuth()
  const navigate = useNavigate()
  const [companies, setCompanies] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  
  const [search, setSearch] = useState('')
  const [industryFilter, setIndustryFilter] = useState('')
  
  const [isAdding, setIsAdding] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [formData, setFormData] = useState({
    name: '', industry: '', description: '', website: '', contactEmail: '', contactPhone: '', location: ''
  })

  const fetchCompanies = async () => {
    setLoading(true)
    try {
      let url = 'http://localhost:5001/api/companies?'
      if (search) url += `search=${search}&`
      if (industryFilter) url += `industry=${industryFilter}&`
      
      const res = await fetch(url, { headers: { 'Authorization': `Bearer ${token}` }})
      const result = await res.json()
      if (!res.ok) throw new Error(result.message || 'Failed to fetch companies')
      setCompanies(result.data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      if (token) fetchCompanies()
    }, 300)
    return () => clearTimeout(delayDebounceFn)
  }, [token, search, industryFilter])

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSave = async (e) => {
    e.preventDefault()
    try {
      const url = editingId ? `http://localhost:5001/api/companies/${editingId}` : 'http://localhost:5001/api/companies'
      const method = editingId ? 'PUT' : 'POST'
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(formData)
      })
      const result = await res.json()
      if (!res.ok) throw new Error(result.message || 'Failed to save')
      
      setIsAdding(false)
      setEditingId(null)
      setFormData({ name: '', industry: '', description: '', website: '', contactEmail: '', contactPhone: '', location: '' })
      fetchCompanies()
    } catch (err) {
      alert(err.message)
    }
  }

  const handleEdit = (company) => {
    setFormData(company)
    setEditingId(company._id)
    setIsAdding(true)
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this company?')) return
    try {
      const res = await fetch(`http://localhost:5001/api/companies/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      })
      if (!res.ok) throw new Error('Failed to delete')
      setCompanies(companies.filter(c => c._id !== id))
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
                <li>
                  <NavLink to='/admin/students' className={({ isActive }) => isActive ? 'px-3 font-bold transition-all' : 'hover:px-3 hover:font-bold transition-all'}>
                    Students
                  </NavLink>
                </li>
                <li>
                  <NavLink to='/admin/companies' className={({ isActive }) => isActive ? 'px-3 font-bold transition-all' : 'hover:px-3 hover:font-bold transition-all'}>
                    Companies
                  </NavLink>
                </li>
                <li>
                  <NavLink to='/admin/drives' className={({ isActive }) => isActive ? 'px-3 font-bold transition-all' : 'hover:px-3 hover:font-bold transition-all'}>
                    Drives
                  </NavLink>
                </li>
                <li>
                  <NavLink to='/admin/applications' className={({ isActive }) => isActive ? 'px-3 font-bold transition-all' : 'hover:px-3 hover:font-bold transition-all'}>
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

        <motion.div className='flex-1 p-10 bg-gray-100 overflow-y-auto h-screen' initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
          <div className='flex justify-between items-center mb-8'>
            <h1 className='text-4xl font-bold text-indigo-700'>Companies</h1>
            <button 
              onClick={() => {
                setIsAdding(!isAdding)
                if (editingId) {
                  setEditingId(null)
                  setFormData({ name: '', industry: '', description: '', website: '', contactEmail: '', contactPhone: '', location: '' })
                }
              }}
              className='bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl font-medium transition-all shadow-md'
            >
              {isAdding && !editingId ? 'Cancel Adding' : 'Add New Company'}
            </button>
          </div>

          <div className='flex gap-4 mb-8'>
            <input 
              type='text' 
              placeholder='Search by company name...' 
              value={search} 
              onChange={(e) => setSearch(e.target.value)}
              className='flex-1 border border-gray-300 p-3 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none'
            />
            <select 
              value={industryFilter} 
              onChange={(e) => setIndustryFilter(e.target.value)}
              className='border border-gray-300 p-3 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none cursor-pointer'
            >
              <option value=''>All Industries</option>
              <option value='Technology'>Technology</option>
              <option value='Finance'>Finance</option>
              <option value='Consulting'>Consulting</option>
              <option value='Manufacturing'>Manufacturing</option>
              <option value='Other'>Other</option>
            </select>
          </div>

          {isAdding && (
            <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className='bg-white rounded-2xl shadow-xl p-8 mb-8'>
              <h2 className='text-2xl font-bold text-indigo-700 mb-6'>{editingId ? 'Edit Company' : 'Add New Company'}</h2>
              <form onSubmit={handleSave} className='grid grid-cols-1 md:grid-cols-2 gap-6'>
                <div>
                  <label className='block text-sm font-semibold text-gray-500 mb-1'>Company Name *</label>
                  <input required name='name' value={formData.name} onChange={handleInputChange} className='w-full border border-gray-300 p-3 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none' />
                </div>
                <div>
                  <label className='block text-sm font-semibold text-gray-500 mb-1'>Industry *</label>
                  <input required name='industry' value={formData.industry} onChange={handleInputChange} className='w-full border border-gray-300 p-3 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none' />
                </div>
                <div>
                  <label className='block text-sm font-semibold text-gray-500 mb-1'>Location</label>
                  <input name='location' value={formData.location} onChange={handleInputChange} className='w-full border border-gray-300 p-3 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none' />
                </div>
                <div>
                  <label className='block text-sm font-semibold text-gray-500 mb-1'>Website</label>
                  <input name='website' type='url' value={formData.website} onChange={handleInputChange} className='w-full border border-gray-300 p-3 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none' />
                </div>
                <div>
                  <label className='block text-sm font-semibold text-gray-500 mb-1'>Contact Email</label>
                  <input name='contactEmail' type='email' value={formData.contactEmail} onChange={handleInputChange} className='w-full border border-gray-300 p-3 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none' />
                </div>
                <div>
                  <label className='block text-sm font-semibold text-gray-500 mb-1'>Contact Phone</label>
                  <input name='contactPhone' value={formData.contactPhone} onChange={handleInputChange} className='w-full border border-gray-300 p-3 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none' />
                </div>
                <div className='md:col-span-2'>
                  <label className='block text-sm font-semibold text-gray-500 mb-1'>Description</label>
                  <textarea name='description' value={formData.description} onChange={handleInputChange} rows='3' className='w-full border border-gray-300 p-3 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none' />
                </div>
                <div className='md:col-span-2 flex justify-end gap-4'>
                  <button type='button' onClick={() => setIsAdding(false)} className='px-6 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-xl font-medium transition-all'>Cancel</button>
                  <button type='submit' className='px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-medium transition-all shadow-md'>
                    {editingId ? 'Save Changes' : 'Create Company'}
                  </button>
                </div>
              </form>
            </motion.div>
          )}

          {error && <div className='bg-red-100 text-red-700 p-4 rounded-xl mb-6'>{error}</div>}
          
          {loading && !companies.length ? (
            <div className='text-gray-500 text-lg'>Loading companies...</div>
          ) : companies.length === 0 ? (
            <div className='text-gray-500 text-lg'>No companies found.</div>
          ) : (
            <div className='flex flex-col gap-6'>
              {companies.map((company) => (
                <motion.div
                  key={company._id}
                  className='bg-white rounded-2xl shadow-xl p-6 relative group'
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  whileHover={{ scale: 1.01 }}
                  transition={{ duration: 0.2 }}
                >
                  <div className='absolute top-6 right-6 flex gap-3 opacity-0 group-hover:opacity-100 transition-opacity'>
                    <button onClick={() => handleEdit(company)} className='text-indigo-600 hover:bg-indigo-50 p-2 rounded-lg' title='Edit'>
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                    </button>
                    <button onClick={() => handleDelete(company._id)} className='text-red-600 hover:bg-red-50 p-2 rounded-lg' title='Delete'>
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                    </button>
                  </div>

                  <div className='flex justify-between items-start mb-4 pr-20'>
                    <div>
                      <h3 className='text-2xl font-bold text-indigo-700'>{company.name}</h3>
                      <p className='text-sm text-gray-500 font-medium'>{company.industry} • {company.location || 'Location N/A'}</p>
                    </div>
                  </div>

                  {company.description && (
                    <p className='text-gray-700 mb-6'>{company.description}</p>
                  )}

                  <div className='grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 border-t border-gray-100'>
                    <div>
                      <p className='text-sm font-semibold text-gray-500'>Website</p>
                      {company.website ? (
                        <a href={company.website} target='_blank' rel='noopener noreferrer' className='text-indigo-600 hover:underline break-all'>
                          {company.website}
                        </a>
                      ) : <p className='text-gray-800'>N/A</p>}
                    </div>

                    <div>
                      <p className='text-sm font-semibold text-gray-500'>Contact Email</p>
                      <p className='text-gray-800 break-all'>{company.contactEmail || 'N/A'}</p>
                    </div>

                    <div>
                      <p className='text-sm font-semibold text-gray-500'>Contact Phone</p>
                      <p className='text-gray-800'>{company.contactPhone || 'N/A'}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </LayoutGroup>
  )
}

export default AdminCompanies
