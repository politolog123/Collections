import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { db } from '../services/db';
import { User } from '../types';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../contexts/LanguageContext';
import { Shield, ShieldOff, Ban, CheckCircle, Trash2 } from 'lucide-react';

const AdminPanel: React.FC = () => {
  const { user: currentUser, refreshUser } = useAuth();
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [users, setUsers] = useState<User[]>([]);

  useEffect(() => {
    if (!currentUser || !currentUser.isAdmin) {
      navigate('/');
      return;
    }
    loadUsers();
  }, [currentUser, navigate]);

  const loadUsers = () => {
    setUsers([...db.getUsers()]);
  };

  const handleToggleAdmin = (u: User) => {
    const updated = { ...u, isAdmin: !u.isAdmin };
    db.saveUser(updated);
    loadUsers();
    // If admin removed themselves
    if (u.id === currentUser?.id) {
       refreshUser(); // This will trigger effect to redirect
    }
  };

  const handleToggleBlock = (u: User) => {
    if (u.id === currentUser?.id) return; // Cannot block self
    const updated = { ...u, isBlocked: !u.isBlocked };
    db.saveUser(updated);
    loadUsers();
  };

  const handleDelete = (id: string) => {
    if (id === currentUser?.id) return;
    if (window.confirm('Are you sure you want to delete this user?')) {
      db.deleteUser(id);
      loadUsers();
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg overflow-hidden">
      <div className="p-6 border-b border-gray-200 dark:border-gray-700">
        <h2 className="text-2xl font-bold">{t('admin.users')}</h2>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-gray-50 dark:bg-gray-700 uppercase text-xs font-semibold text-gray-500 dark:text-gray-300">
            <tr>
              <th className="px-6 py-4">ID</th>
              <th className="px-6 py-4">{t('auth.name')}</th>
              <th className="px-6 py-4">{t('auth.email')}</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4">Role</th>
              <th className="px-6 py-4 text-right">{t('common.actions')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
            {users.map(u => (
              <tr key={u.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition">
                <td className="px-6 py-4 text-sm text-gray-500 font-mono">{u.id.slice(0, 8)}...</td>
                <td className="px-6 py-4 font-medium">{u.name}</td>
                <td className="px-6 py-4 text-sm">{u.email}</td>
                <td className="px-6 py-4">
                  {u.isBlocked ? (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                      Blocked
                    </span>
                  ) : (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                      Active
                    </span>
                  )}
                </td>
                <td className="px-6 py-4 text-sm">{u.isAdmin ? 'Admin' : 'User'}</td>
                <td className="px-6 py-4 text-right space-x-2">
                  <button 
                    onClick={() => handleToggleAdmin(u)}
                    className="p-1 text-gray-500 hover:text-primary-600"
                    title={u.isAdmin ? t('admin.revokeAdmin') : t('admin.makeAdmin')}
                  >
                    {u.isAdmin ? <ShieldOff size={18}/> : <Shield size={18}/>}
                  </button>
                  <button 
                     onClick={() => handleToggleBlock(u)}
                     disabled={u.id === currentUser?.id}
                     className={`p-1 ${u.id === currentUser?.id ? 'opacity-30 cursor-not-allowed' : 'text-gray-500 hover:text-yellow-600'}`}
                     title={u.isBlocked ? t('admin.unblock') : t('admin.block')}
                  >
                    {u.isBlocked ? <CheckCircle size={18} /> : <Ban size={18} />}
                  </button>
                  <button 
                     onClick={() => handleDelete(u.id)}
                     disabled={u.id === currentUser?.id}
                     className={`p-1 ${u.id === currentUser?.id ? 'opacity-30 cursor-not-allowed' : 'text-gray-500 hover:text-red-600'}`}
                     title={t('admin.delete')}
                  >
                    <Trash2 size={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminPanel;
