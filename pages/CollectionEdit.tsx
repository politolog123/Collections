import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { db, createEmptyCustomFields } from '../services/db';
import { Collection, TOPICS, CollectionCustomFields, CustomFieldType } from '../types';
import { useLanguage } from '../contexts/LanguageContext';
import { ArrowLeft } from 'lucide-react';

const CollectionEdit: React.FC = () => {
  const { id } = useParams(); // if present, editing
  const { user } = useAuth();
  const navigate = useNavigate();
  const { t } = useLanguage();
  const isEdit = !!id;

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [topic, setTopic] = useState(TOPICS[0]);
  const [imageUrl, setImageUrl] = useState('');
  const [customFields, setCustomFields] = useState<CollectionCustomFields>(createEmptyCustomFields());

  useEffect(() => {
    if (isEdit && id) {
      const col = db.getCollections().find(c => c.id === id);
      if (col) {
        // Auth check: admin or owner
        if (user?.id !== col.ownerId && !user?.isAdmin) {
          navigate('/');
          return;
        }
        setName(col.name);
        setDescription(col.description);
        setTopic(col.topic);
        setImageUrl(col.imageUrl || '');
        setCustomFields(col.customFields);
      }
    }
  }, [id, isEdit, user, navigate]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const colId = isEdit && id ? id : crypto.randomUUID();
    const newCollection: Collection = {
      id: colId,
      ownerId: isEdit && id ? (db.getCollections().find(c=>c.id===id)?.ownerId || user.id) : user.id,
      name,
      description,
      topic,
      imageUrl,
      customFields,
      createdAt: isEdit ? (db.getCollections().find(c=>c.id===id)?.createdAt || Date.now()) : Date.now()
    };

    db.saveCollection(newCollection);
    navigate(isEdit ? `/collection/${colId}` : '/profile');
  };

  const handleFieldChange = (category: keyof CollectionCustomFields, index: number, key: 'name' | 'enabled', value: any) => {
    setCustomFields(prev => {
      const clone = JSON.parse(JSON.stringify(prev)); // Deep clone
      clone[category][index][key] = value;
      return clone;
    });
  };

  const renderFieldInputs = (category: keyof CollectionCustomFields, label: string) => (
    <div className="space-y-2">
      <h4 className="font-semibold text-sm uppercase text-gray-500">{label} (Max 3)</h4>
      {customFields[category].map((field, idx) => (
        <div key={`${category}-${idx}`} className="flex items-center space-x-2">
           <input 
             type="checkbox" 
             checked={field.enabled}
             onChange={e => handleFieldChange(category, idx, 'enabled', e.target.checked)}
             className="rounded text-primary-600 focus:ring-primary-500"
           />
           <input
             type="text"
             disabled={!field.enabled}
             placeholder={`Field Name ${idx + 1}`}
             value={field.name}
             onChange={e => handleFieldChange(category, idx, 'name', e.target.value)}
             className="flex-grow p-2 border rounded text-sm disabled:bg-gray-100 dark:disabled:bg-gray-700 dark:bg-gray-800 dark:border-gray-600"
           />
        </div>
      ))}
    </div>
  );

  return (
    <div className="max-w-3xl mx-auto bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8">
      <div className="flex items-center mb-6">
        <button onClick={() => navigate(-1)} className="mr-4 p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full">
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-2xl font-bold">{isEdit ? t('collection.edit') : t('collection.new')}</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Basic Info */}
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Name</label>
            <input type="text" required value={name} onChange={e => setName(e.target.value)} className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Topic</label>
            <select value={topic} onChange={e => setTopic(e.target.value)} className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600">
              {TOPICS.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Description (Markdown supported)</label>
            <textarea value={description} onChange={e => setDescription(e.target.value)} rows={4} className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Image URL (Optional)</label>
            <input type="url" value={imageUrl} onChange={e => setImageUrl(e.target.value)} className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600" placeholder="https://..." />
          </div>
        </div>

        {/* Custom Fields Config */}
        <div className="border-t border-gray-200 dark:border-gray-700 pt-6">
          <h3 className="text-lg font-bold mb-4">{t('collection.fields')}</h3>
          <p className="text-sm text-gray-500 mb-4">Enable fields and give them names to add custom data to your items.</p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {renderFieldInputs('integers', 'Numeric Fields')}
            {renderFieldInputs('strings', 'String Fields (Short)')}
            {renderFieldInputs('texts', 'Text Fields (Multi-line)')}
            {renderFieldInputs('booleans', 'Checkbox Fields')}
            {renderFieldInputs('dates', 'Date Fields')}
          </div>
        </div>

        <div className="flex justify-end space-x-4 pt-4 border-t border-gray-200 dark:border-gray-700">
          <button type="button" onClick={() => navigate(-1)} className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:underline">{t('common.cancel')}</button>
          <button type="submit" className="px-6 py-2 bg-primary-600 text-white rounded hover:bg-primary-700">{t('common.save')}</button>
        </div>
      </form>
    </div>
  );
};

export default CollectionEdit;
