import Login from "./pages/Login"
import AdminLogin from "./pages/AdminLogin"
import Home from "./pages/Home"
import Drives from './pages/Drives'
import Profile from './pages/Profile'
import Status from './pages/Status'
import DriveDetail from './pages/DriveDetail'
import AdminHome from './pages/AdminHome'
import AdminApplications from './pages/AdminApplications'
import AdminCompanies from './pages/AdminCompanies'
import AdminStudents from './pages/AdminStudents'
import { BrowserRouter, Routes, Route, useLocation, Navigate } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import { AuthProvider } from './context/AuthContext'

const AnimatedRoutes = () => {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path='/' element={<Navigate to='/login' replace />} />
        <Route path='/login' element={<Login />} />
        <Route path='/home' element={<Home />} />
        <Route path='/home/drives' element={<Drives />} />
        <Route path='/home/drives/:id' element={<DriveDetail />} />
        <Route path='/home/profile' element={<Profile />} />
        <Route path='/home/status' element={<Status />} />
        <Route path='/admin' element={<AdminHome />} />
        <Route path='/admin/login' element={<AdminLogin />} />
        <Route path='/admin/students' element={<AdminStudents />} />
        <Route path='/admin/companies' element={<AdminCompanies />} />
        <Route path='/admin/drives' element={<Drives />} />
        <Route path='/admin/drives/:id' element={<DriveDetail />} />
        <Route path='/admin/applications' element={<AdminApplications />} />
      </Routes>
    </AnimatePresence>
  )
}

const App = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AnimatedRoutes />
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App