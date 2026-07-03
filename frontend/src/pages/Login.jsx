import React, { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import Student from '../components/Student'
import { motion, LayoutGroup } from 'framer-motion'
import { useAuth } from '../context/AuthContext'

const Login = () => {
  const { setStudentToken } = useAuth()

    const [signUp, setSignUp] = useState(false)
    const navigate = useNavigate()
    const {register, handleSubmit, reset, setValue} = useForm()
    const onSubmit = async (data) => {
        const url = signUp
            ? `http://localhost:5001/api/auth/student/register`
            : `http://localhost:5001/api/auth/student/login`
            try {
                const response = await fetch(url,
                {
                    method : 'POST',
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body : JSON.stringify(data)
                })
                const result = await response.json()
                console.log(response.status, result)
                if (!response.ok) {
                    alert(result.message)
                }
                else {
                    setStudentToken(result.data.token)
                    navigate('/home', { replace: true })
                }
            }
            catch (error) {
                console.log(error)
            }
    }
  return (
    <LayoutGroup>
        <motion.div 
        className='flex min-h-screen bg-gray-100'
        >
        <motion.div 
        className='w-1/2 flex items-center justify-center bg-indigo-700 shadow-[4px_0px_8px_-1px_rgba(0,0,0,0.4)]'
        
        >
            <div className='mt-4 text-gray-300'>
                <div className='text-center px-12'>
                    <h1 className='text-5xl font-bold text-white'>Placement</h1>
                    <h1 className='mt-3 text-5xl font-bold text-white'>Tracker</h1>
                    <motion.p 
                    className='mt-4 text-gray-300'
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition = {{delay : 0.4 }}
                    >
                    Manage student placements, applications, and company drives in one place.
                    </motion.p>
                </div>
            </div>
        </motion.div>

        <motion.div className='w-1/2 flex items-center justify-center'
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}>
            <div className='w-full max-w-md px-8'>
            <form className='bg-white p-8 rounded-3xl shadow-xl space-y-5' onSubmit={handleSubmit(onSubmit)}>
                <div className='space-y-4'>
                <input
                    {...register("email")}
                    type='email'
                    placeholder='Email'
                    className='w-full border border-gray-300 p-3 rounded-2xl text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500'
                />
                <input
                    {...register("password")}
                    type='password'
                    placeholder='Password'
                    className='w-full border border-gray-300 p-3 rounded-2xl text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500'
                />
                {signUp && (
                    <>
                    <input
                        {...register("name")}
                        type='text'
                        placeholder='Name'
                        className='w-full border border-gray-300 p-3 rounded-2xl text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500'
                    />
                    <input
                        {...register("rollNumber")}
                        type='text'
                        placeholder='Roll Number'
                        className='w-full border border-gray-300 p-3 rounded-2xl text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500'
                    />
                    <div className='relative'>
                        <select
                            {...register('department')}
                            className='w-full border border-gray-300 p-3 rounded-2xl text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 appearance-none bg-white pr-10'
                        >
                            <option value="">Select Department</option>
                            <option value="Computer Science">Computer Science</option>
                            <option value="Electrical Engineering">Electrical Engineering</option>
                            <option value="Civil Engineering">Civil Engineering</option>
                            <option value="Mechanical Engineering">Mechanical Engineering</option>
                        </select>
                        <svg className='absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
                            <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M19 9l-7 7-7-7' />
                        </svg>
                    </div>
                    <div className='relative'>
                        <select
                            {...register('batch')}
                            className='w-full border border-gray-300 p-3 rounded-2xl text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 appearance-none bg-white pr-10'
                        >
                            <option value="">Select Batch</option>
                            <option value="2021">2021</option>
                            <option value="2022">2022</option>
                            <option value="2023">2023</option>
                            <option value="2024">2024</option>
                            <option value="2025">2025</option>
                        </select>
                        <svg className='absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
                            <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M19 9l-7 7-7-7' />
                        </svg>
                    </div>
                    </>
                )}
                </div>

                <button className='w-full bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-2xl hover:shadow-xl active:scale-95 transition-all'>
                {signUp ? 'Sign Up' : 'Login'}
                </button>
            </form>

            <div className='mt-10 flex justify-center'>
                <button type='button' onClick={() => setSignUp(s => !s)} className='px-5 py-3 bg-gray-100 rounded-2xl hover:bg-gray-300 hover:px-8 text-gray-500 hover:text-gray-700 duration-500 transition-all'>
                {signUp ? 'Already a user? Sign in' : 'New user? Sign up'}
                </button>
            </div>
            </div>
        </motion.div>
        </motion.div>
    </LayoutGroup>
  )
}

export default Login