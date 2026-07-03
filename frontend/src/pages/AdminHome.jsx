import React, { useEffect, useState } from 'react'
import { motion, LayoutGroup } from 'framer-motion'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const AdminHome = () => {
  const { token } = useAuth()
  const navigate = useNavigate()

  const [drivesCount, setDrivesCount] = useState(0)
  const [companiesCount, setCompaniesCount] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true)
        const [drivesRes, companiesRes] = await Promise.all([
          fetch('http://localhost:5001/api/drives', { headers: { 'Authorization': `Bearer ${token}` } }),
          fetch('http://localhost:5001/api/companies', { headers: { 'Authorization': `Bearer ${token}` } })
        ])
        
        if (drivesRes.ok) {
          const d = await drivesRes.json()
          setDrivesCount(d.data.length)
        }
        if (companiesRes.ok) {
          const c = await companiesRes.json()
          setCompaniesCount(c.data.length)
        }
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }

    if (token) {
      fetchStats()
    }
  }, [token])

  return (
  <LayoutGroup>
    <div className = 'flex'>
        <motion.nav  className = 'w-72 h-screen flex flex-col text-white bg-indigo-600 shadow-[4px_0px_8px_-1px_rgba(0,0,0,0.4)]' >
            <motion.div
            className='mt-15 px-2'
            >
              <motion.div
              
              onClick = {() => {navigate('/admin')}}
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
                        to = '/admin/students' 
                        className = {({ isActive }) => 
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
                        to = '/admin/companies' 
                        className = {({ isActive }) => 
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
                        to = '/admin/drives' 
                        className = {({ isActive }) => 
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
                        to = '/admin/applications' 
                        className = {({ isActive }) => 
                          isActive 
                            ? 'px-3 font-bold transition-all' 
                            : 'hover:px-3 hover:font-bold transition-all'
                        }
                      >
                        Applications
                      </NavLink>
                  </li>
                  <li>
                      <NavLink to = '/' className = 'hover:px-3 hover:font-bold  text-red-900 transition-all'>Logout</NavLink>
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
              <h1 className='text-4xl font-bold text-indigo-700 mb-12'>Admin Dashboard</h1>
              
              <div className='grid grid-cols-1 md:grid-cols-2 gap-8'>
                {/* Manage Companies Mini View */}
                <div 
                  onClick={() => navigate('/admin/companies')}
                  className='bg-white p-8 rounded-3xl shadow-xl hover:shadow-2xl transition-all cursor-pointer group border border-transparent hover:border-indigo-100 flex flex-col items-center justify-center'
                >
                  <h2 className='text-3xl font-bold text-indigo-700 group-hover:text-indigo-500 transition-colors mb-4 text-center'>Manage Companies</h2>
                  <div className='text-5xl font-extrabold text-gray-800 mb-4'>{companiesCount}</div>
                  <p className='text-gray-500 font-medium'>Total Registered Companies</p>
                </div>

                {/* Manage Drives Mini View */}
                <div 
                  onClick={() => navigate('/admin/drives')}
                  className='bg-white p-8 rounded-3xl shadow-xl hover:shadow-2xl transition-all cursor-pointer group border border-transparent hover:border-indigo-100 flex flex-col items-center justify-center'
                >
                  <h2 className='text-3xl font-bold text-indigo-700 group-hover:text-indigo-500 transition-colors mb-4 text-center'>Manage Drives</h2>
                  <div className='text-5xl font-extrabold text-gray-800 mb-4'>{drivesCount}</div>
                  <p className='text-gray-500 font-medium'>Total Placement Drives</p>
                </div>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </LayoutGroup>
  )
}

export default AdminHome
