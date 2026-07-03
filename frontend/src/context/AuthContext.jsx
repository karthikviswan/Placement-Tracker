import { createContext, useContext, useState, useEffect } from 'react'
import { useLocation } from 'react-router-dom'

const AuthContext = createContext()

export const AuthProvider = ({ children }) => {
  const location = useLocation()
  
  const [adminToken, setAdminToken] = useState(() => localStorage.getItem('adminToken') || "")
  const [studentToken, setStudentToken] = useState(() => localStorage.getItem('studentToken') || "")

  useEffect(() => {
    if (adminToken) localStorage.setItem('adminToken', adminToken)
    else localStorage.removeItem('adminToken')
  }, [adminToken])

  useEffect(() => {
    if (studentToken) localStorage.setItem('studentToken', studentToken)
    else localStorage.removeItem('studentToken')
  }, [studentToken])

  const isCurrentAdmin = location.pathname.startsWith('/admin')
  const token = isCurrentAdmin ? adminToken : studentToken
  const role = isCurrentAdmin ? 'admin' : 'student'

  return (
    <AuthContext.Provider value={{ token, role, adminToken, setAdminToken, studentToken, setStudentToken }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  return useContext(AuthContext)
}
