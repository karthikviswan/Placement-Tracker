import React from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { motion, LayoutGroup } from 'framer-motion'
import { useAuth } from '../context/AuthContext'

const AdminLogin = () => {
  const { setAdminToken } = useAuth()
  const navigate = useNavigate()
  const { register, handleSubmit } = useForm()

  const onSubmit = async (data) => {
    try {
      const response = await fetch('http://localhost:5001/api/auth/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      })
      const result = await response.json()
      if (!response.ok) {
        alert(result.message)
      } else {
        setAdminToken(result.data.token)
        navigate('/admin', { replace: true })
      }
    } catch (error) {
      console.log(error)
    }
  }

  return (
    <LayoutGroup>
      <motion.div className='flex min-h-screen bg-gray-100'>
        <motion.div className='w-1/2 flex items-center justify-center bg-indigo-700 shadow-[4px_0px_8px_-1px_rgba(0,0,0,0.4)]' >
          <div className='mt-4 text-gray-300'>
            <div className='text-center px-12'>
              <h1 className='text-5xl font-bold text-white'>Placement</h1>
              <h1 className='mt-3 text-5xl font-bold text-white'>Tracker</h1>
              <motion.p className='mt-4 text-gray-300' initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}>
                Admin Portal. Manage placement drives, track applications, and oversee student details securely.
              </motion.p>
            </div>
          </div>
        </motion.div>

        <motion.div className='w-1/2 flex items-center justify-center' initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
          <div className='w-full max-w-md px-8'>
            <h2 className='text-3xl font-bold text-indigo-700 mb-8 text-center'>Admin Login</h2>
            <form className='bg-white p-8 rounded-3xl shadow-xl space-y-5' onSubmit={handleSubmit(onSubmit)}>
              <div className='space-y-4'>
                <input
                  {...register("email")}
                  type='email'
                  placeholder='Admin Email'
                  className='w-full border border-gray-300 p-3 rounded-2xl text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500'
                />
                <input
                  {...register("password")}
                  type='password'
                  placeholder='Password'
                  className='w-full border border-gray-300 p-3 rounded-2xl text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500'
                />
              </div>
              <button className='w-full bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-2xl hover:shadow-xl active:scale-95 transition-all'>
                Login
              </button>
            </form>
          </div>
        </motion.div>
      </motion.div>
    </LayoutGroup>
  )
}

export default AdminLogin
