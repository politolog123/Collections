import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { db } from '../services/db';
import { Collection, Item } from '../types';
import { useLanguage } from '../contexts/LanguageContext';
import { Tag } from 'lucide-react';

const Home: React.FC = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [recentItems, setRecentItems] = useState<(Item & { collectionName: string, authorName: string })[]>([]);
  const [largestCollections, setLargestCollections] = useState<Collection[]>([]);
  const [tags, setTags] = useState<string[]>([]);

  useEffect(() => {
    const items = db.getItems().sort((a, b) => b.createdAt - a.createdAt).slice(0, 5);
    const collections = db.getCollections();
    const users = db.getUsers();

    const recentWithDetails = items.map(item => {
      const col = collections.find(c => c.id === item.collectionId);
      const user = users.find(u => u.id === col?.ownerId);
      return {
        ...item,
        collectionName: col?.name || 'Unknown',
        authorName: user?.name || 'Unknown'
      };
    });
    setRecentItems(recentWithDetails);

    // Calc largest collections
    const colSizes = collections.map(c => {
      const count = db.getItems().filter(i => i.collectionId === c.id).length;
      return { collection: c, count };
    });
    setLargestCollections(colSizes.sort((a, b) => b.count - a.count).slice(0, 5).map(x => x.collection));

    // Tags cloud
    const allTags = new Set<string>();
    db.getItems().forEach(i => i.tags.forEach(tag => allTags.add(tag)));
    setTags(Array.from(allTags));

  }, []);

  const handleTagClick = (tag: string) => {
    navigate(`/search?q=${encodeURIComponent(tag)}`);
  };

  return (
    <div className="space-y-12">
      <section className="text-center py-12 bg-gradient-to-r from-primary-500 to-blue-600 text-white rounded-3xl shadow-lg">
        <h1 className="text-4xl font-bold mb-4">{t('home.welcome')}</h1>
        <p className="text-lg opacity-90">Manage your collections, explore items, and connect with collectors.</p>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        
        {/* Recent Items */}
        <div className="md:col-span-2 space-y-6">
          <h2 className="text-2xl font-bold border-b border-gray-200 dark:border-gray-700 pb-2">{t('home.recentItems')}</h2>
          <div className="grid gap-4">
            {recentItems.length === 0 && <p className="text-gray-500">{t('common.noItems')}</p>}
            {recentItems.map(item => (
              <div key={item.id} className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow hover:shadow-md transition border border-gray-100 dark:border-gray-700">
                <Link to={`/item/${item.id}`} className="text-lg font-semibold text-primary-600 hover:underline">
                  {item.name}
                </Link>
                <div className="text-sm text-gray-500 mt-1 flex gap-4">
                  <span>In: <Link to={`/collection/${item.collectionId}`} className="hover:underline">{item.collectionName}</Link></span>
                  <span>By: {item.authorName}</span>
                </div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {item.tags.map(tag => (
                    <span key={tag} className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-300">
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Sidebar: Largest Collections & Tags */}
        <div className="space-y-8">
          <div>
            <h2 className="text-xl font-bold mb-4">{t('home.largestCollections')}</h2>
            <ul className="space-y-3">
              {largestCollections.map(col => (
                <li key={col.id}>
                  <Link to={`/collection/${col.id}`} className="block p-3 bg-white dark:bg-gray-800 rounded shadow-sm hover:bg-gray-50 dark:hover:bg-gray-700 transition">
                    <div className="font-medium">{col.name}</div>
                    <div className="text-xs text-gray-500 uppercase">{col.topic}</div>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
              <Tag size={20} />
              {t('home.tags')}
            </h2>
            <div className="flex flex-wrap gap-2">
              {tags.map(tag => (
                <button
                  key={tag}
                  onClick={() => handleTagClick(tag)}
                  className="px-3 py-1 bg-primary-100 dark:bg-primary-900 text-primary-700 dark:text-primary-300 rounded-full text-sm hover:bg-primary-200 dark:hover:bg-primary-800 transition"
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
