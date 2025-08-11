import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '@/store/authStore';
import {
  HomeIcon,
  DocumentTextIcon,
  CheckCircleIcon,
  UsersIcon,
  UserIcon,
} from '@heroicons/react/24/outline';

const Sidebar: React.FC = () => {
  const { user } = useAuth();

  const navigation = [
    { name: 'Dashboard', href: '/dashboard', icon: HomeIcon, roles: ['CREATOR', 'PROJECT_MANAGER', 'TECHNICAL_MANAGER'] },
    { name: 'Reports', href: '/reports', icon: DocumentTextIcon, roles: ['CREATOR', 'PROJECT_MANAGER', 'TECHNICAL_MANAGER'] },
    { name: 'Approvals', href: '/approvals', icon: CheckCircleIcon, roles: ['PROJECT_MANAGER', 'TECHNICAL_MANAGER'] },
    { name: 'Users', href: '/users', icon: UsersIcon, roles: ['TECHNICAL_MANAGER'] },
    { name: 'Profile', href: '/profile', icon: UserIcon, roles: ['CREATOR', 'PROJECT_MANAGER', 'TECHNICAL_MANAGER'] },
  ];

  const filteredNavigation = navigation.filter(item => 
    item.roles.includes(user?.role || '')
  );

  return (
    <div className="w-64 bg-white shadow-sm h-screen">
      <nav className="mt-5 px-2">
        <div className="space-y-1">
          {filteredNavigation.map((item) => (
            <NavLink
              key={item.name}
              to={item.href}
              className={({ isActive }) =>
                `nav-link ${isActive ? 'nav-link-active' : 'nav-link-inactive'}`
              }
            >
              <item.icon className="mr-3 h-5 w-5" />
              {item.name}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
};

export default Sidebar;
