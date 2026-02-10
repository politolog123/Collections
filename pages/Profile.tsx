import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { db } from '../services/db';
import { Collection } from '../types';
import { useLanguage } from '../contexts/LanguageContext';
import { Plus, Edit, Trash } from 'lucide-react';

const Profile: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [collections, setCollections] = useState<Collection[]>([]);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    loadCollections();
  }, [user, navigate]);

  const loadCollections = () => {
    if (user) {
      // Admins see all? No, requirement says "admin sees all pages as their author".
      // But "Each user has a personal page for managing THEIR list of collections".
      // Usually profile is "My Collections". Admin can visit other profiles technically, but for now let's just show owned collections.
      // Wait, "Admin sees all pages as their author". If admin goes to /profile, they should probably see their own.
      // If admin wants to manage others, they go to admin panel -> maybe link to user profile?
      // For simplicity, Profile = My Collections.
      const all = db.getCollections();
      const mine = all.filter(c => c.ownerId === user.id);
      setCollections(mine);
    }
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Delete this collection and all its items?')) {
      db.deleteCollection(id);
      loadCollections();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">{t('nav.collections')}</h1>
        <Link 
          to="/collection/new" 
          className="flex items-center space-x-2 bg-primary-600 text-white px-4 py-2 rounded hover:bg-primary-700"
        >
          <Plus size={18} />
          <span>{t('collection.new')}</span>
        </Link>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-50 dark:bg-gray-700 text-xs uppercase font-semibold text-gray-500 dark:text-gray-300">
             <tr>
               <th className="px-6 py-4">Name</th>
               <th className="px-6 py-4">Topic</th>
               <th className="px-6 py-4 text-right">Actions</th>
             </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
            {collections.length === 0 && (
               <tr>
                 <td colSpan={3} className="px-6 py-8 text-center text-gray-500">
                   You don't have any collections yet.
                 </td>
               </tr>
            )}
            {collections.map(col => (
              <tr key={col.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition">
                <td className="px-6 py-4">
                  <Link to={`/collection/${col.id}`} className="font-medium text-primary-600 hover:underline text-lg">
                    {col.name}
                  </Link>
                </td>
                <td className="px-6 py-4">
                   <span className="inline-block bg-gray-100 dark:bg-gray-600 px-2 py-1 rounded text-sm">
                     {col.topic}
                   </span>
                </td>
                <td className="px-6 py-4 text-right space-x-3">
                  <Link to={`/collection/${col.id}/edit`} className="text-gray-500 hover:text-blue-600 inline-block">
                    <Edit size={18} />
                  </Link>
                  <button onClick={() => handleDelete(col.id)} className="text-gray-500 hover:text-red-600">
                    <Trash size={18} />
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

export default Profile;
