import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { db } from '../services/db';
import { Collection, Item } from '../types';
import { useAuth } from '../contexts/AuthContext';
import MarkdownRenderer from '../components/MarkdownRenderer';
import { useLanguage } from '../contexts/LanguageContext';
import { Plus, Filter, ArrowUp, ArrowDown } from 'lucide-react';

const CollectionDetails: React.FC = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [collection, setCollection] = useState<Collection | null>(null);
  const [items, setItems] = useState<Item[]>([]);
  const [ownerName, setOwnerName] = useState('');
  
  // Filter/Sort State
  const [filterTag, setFilterTag] = useState('');
  const [sortKey, setSortKey] = useState<'name' | 'created'>('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  useEffect(() => {
    if (id) {
      const col = db.getCollections().find(c => c.id === id);
      if (col) {
        setCollection(col);
        const colItems = db.getItems().filter(i => i.collectionId === id);
        setItems(colItems);
        const owner = db.getUsers().find(u => u.id === col.ownerId);
        setOwnerName(owner?.name || 'Unknown');
      }
    }
  }, [id]);

  if (!collection) return <div className="p-8 text-center">{t('common.loading')}</div>;

  const canEdit = user && (user.isAdmin || user.id === collection.ownerId);

  // Sorting and Filtering logic
  const filteredItems = items.filter(i => {
    if (!filterTag) return true;
    return i.tags.some(tag => tag.toLowerCase().includes(filterTag.toLowerCase()));
  });

  const sortedItems = filteredItems.sort((a, b) => {
    let valA: any = sortKey === 'created' ? a.createdAt : a.name.toLowerCase();
    let valB: any = sortKey === 'created' ? b.createdAt : b.name.toLowerCase();
    
    if (valA < valB) return sortOrder === 'asc' ? -1 : 1;
    if (valA > valB) return sortOrder === 'asc' ? 1 : -1;
    return 0;
  });

  const toggleSort = (key: 'name' | 'created') => {
    if (sortKey === key) {
      setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortKey(key);
      setSortOrder('asc');
    }
  };

  const SortIcon = ({ col }: { col: 'name' | 'created' }) => {
    if (sortKey !== col) return <Filter size={14} className="opacity-30" />;
    return sortOrder === 'asc' ? <ArrowUp size={14} /> : <ArrowDown size={14} />;
  };

  return (
    <div className="space-y-8">
      {/* Collection Header */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg overflow-hidden flex flex-col md:flex-row">
        {collection.imageUrl && (
          <div className="md:w-1/3 h-64 md:h-auto bg-gray-200">
            <img src={collection.imageUrl} alt={collection.name} className="w-full h-full object-cover" />
          </div>
        )}
        <div className="p-6 md:w-2/3 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-start mb-2">
              <span className="inline-block px-2 py-1 bg-primary-100 text-primary-800 text-xs font-semibold rounded uppercase">{collection.topic}</span>
              {canEdit && (
                <Link to={`/collection/${collection.id}/edit`} className="text-sm text-primary-600 hover:underline">
                  {t('collection.edit')}
                </Link>
              )}
            </div>
            <h1 className="text-3xl font-bold mb-2">{collection.name}</h1>
            <p className="text-gray-500 text-sm mb-4">By {ownerName}</p>
            <div className="prose dark:prose-invert max-w-none text-sm">
               <MarkdownRenderer content={collection.description} />
            </div>
          </div>
        </div>
      </div>

      {/* Items Toolbar */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-gray-100 dark:bg-gray-800 p-4 rounded-lg">
         <div className="flex items-center gap-2 w-full md:w-auto">
            <Filter size={18} className="text-gray-500" />
            <input 
              type="text" 
              placeholder="Filter by tag..." 
              value={filterTag}
              onChange={e => setFilterTag(e.target.value)}
              className="p-2 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-sm w-full"
            />
         </div>
         
         {canEdit && (
           <Link to={`/collection/${collection.id}/item/new`} className="flex items-center space-x-2 bg-primary-600 text-white px-4 py-2 rounded hover:bg-primary-700 transition w-full md:w-auto justify-center">
             <Plus size={18} />
             <span>{t('item.new')}</span>
           </Link>
         )}
      </div>

      {/* Items Table */}
      <div className="bg-white dark:bg-gray-800 shadow rounded-lg overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-gray-50 dark:bg-gray-700 text-xs uppercase font-semibold text-gray-500 dark:text-gray-300">
            <tr>
              <th className="px-6 py-4 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-600" onClick={() => toggleSort('name')}>
                <div className="flex items-center gap-1">Name <SortIcon col="name" /></div>
              </th>
              <th className="px-6 py-4">Tags</th>
              {/* Dynamic Columns for Enabled String/Date Fields */}
              {collection.customFields.strings.map((f, i) => f.enabled && (
                <th key={`hs-${i}`} className="px-6 py-4">{f.name}</th>
              ))}
              {collection.customFields.dates.map((f, i) => f.enabled && (
                <th key={`hd-${i}`} className="px-6 py-4">{f.name}</th>
              ))}
              <th className="px-6 py-4 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-600" onClick={() => toggleSort('created')}>
                 <div className="flex items-center gap-1">Created <SortIcon col="created" /></div>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
            {sortedItems.length === 0 && (
               <tr><td colSpan={10} className="p-8 text-center text-gray-500">{t('common.noItems')}</td></tr>
            )}
            {sortedItems.map(item => (
              <tr key={item.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition cursor-pointer" onClick={() => navigate(`/item/${item.id}`)}>
                <td className="px-6 py-4 font-medium text-primary-600 hover:underline">{item.name}</td>
                <td className="px-6 py-4">
                  <div className="flex gap-1 flex-wrap">
                    {item.tags.map(tag => (
                      <span key={tag} className="text-xs bg-gray-200 dark:bg-gray-600 px-1.5 py-0.5 rounded">{tag}</span>
                    ))}
                  </div>
                </td>
                {/* Render Custom Field Values */}
                {collection.customFields.strings.map((f, i) => f.enabled && (
                  <td key={`s-${i}`} className="px-6 py-4 text-sm">{item.customValues.strings[i]}</td>
                ))}
                {collection.customFields.dates.map((f, i) => f.enabled && (
                  <td key={`d-${i}`} className="px-6 py-4 text-sm">{item.customValues.dates[i]}</td>
                ))}
                <td className="px-6 py-4 text-sm text-gray-500">{new Date(item.createdAt).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default CollectionDetails;
