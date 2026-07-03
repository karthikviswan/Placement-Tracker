const fs = require('fs');

function patchDrives() {
    let file = fs.readFileSync('src/pages/Drives.jsx', 'utf8');
    
    // Add role to useAuth
    file = file.replace('const { token } = useAuth()', 'const { token, role } = useAuth()\n  const isAdmin = role === \'admin\'');
    
    // Change sidebar
    const studentSidebar = `              <ul className='flex flex-col gap-8 ml-3 mt-15'>
                <li>
                  <NavLink 
                    to='/home/drives' 
                    className={({ isActive }) => 
                      isActive 
                        ? 'px-3 font-bold bg-indigo-700 rounded-lg transition-all' 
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
                        ? 'px-3 font-bold bg-indigo-700 rounded-lg transition-all' 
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
                        ? 'px-3 font-bold bg-indigo-700 rounded-lg transition-all' 
                        : 'hover:px-3 hover:font-bold transition-all'
                    }
                  >
                    My Profile
                  </NavLink>
                </li>
                <li>
                  <NavLink to='/' className='mt-auto hover:px-3 hover:font-bold text-red-900 transition-all'>Logout</NavLink>
                </li>
              </ul>`;
              
    const adminSidebar = `              <ul className='flex flex-col gap-8 ml-3 mt-15'>
                <li>
                  <NavLink to='/admin/students' className={({ isActive }) => isActive ? 'px-3 font-bold bg-indigo-700 rounded-lg transition-all' : 'hover:px-3 hover:font-bold transition-all'}>Students</NavLink>
                </li>
                <li>
                  <NavLink to='/admin/companies' className={({ isActive }) => isActive ? 'px-3 font-bold bg-indigo-700 rounded-lg transition-all' : 'hover:px-3 hover:font-bold transition-all'}>Companies</NavLink>
                </li>
                <li>
                  <NavLink to='/admin/drives' className={({ isActive }) => isActive ? 'px-3 font-bold bg-indigo-700 rounded-lg transition-all' : 'hover:px-3 hover:font-bold transition-all'}>Drives</NavLink>
                </li>
                <li>
                  <NavLink to='/' className='hover:px-3 hover:font-bold text-red-900 transition-all'>Logout</NavLink>
                </li>
              </ul>`;

    file = file.replace(studentSidebar, `              {isAdmin ? (${adminSidebar}) : (${studentSidebar})}`);
    
    // Add onClick to card
    file = file.replace(`              <motion.div\n                key={drive._id}`, `              <motion.div\n                key={drive._id}\n                onClick={() => navigate(isAdmin ? \`/admin/drives/\${drive._id}\` : \`/home/drives/\${drive._id}\`)}\n                className='cursor-pointer'`);
    file = file.replace(`className='bg-white rounded-2xl shadow-xl p-6'`, `className='bg-white rounded-2xl shadow-xl p-6 cursor-pointer'`);

    fs.writeFileSync('src/pages/Drives.jsx', file);
}

patchDrives();
