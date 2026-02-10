import React, { useEffect, useState, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { db } from '../services/db';
import { Item, Collection, Comment } from '../types';
import { useLanguage } from '../contexts/LanguageContext';
import { Heart, Edit, Trash, MessageSquare } from 'lucide-react';
import MarkdownRenderer from '../components/MarkdownRenderer';

const ItemDetails: React.FC = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { t } = useLanguage();

  const [item, setItem] = useState<Item | null>(null);
  const [collection, setCollection] = useState<Collection | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [likes, setLikes] = useState(0);
  const [isLiked, setIsLiked] = useState(false);
  
  const [newComment, setNewComment] = useState('');
  
  // Polling ref
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const loadData = () => {
    if (!id) return;
    const foundItem = db.getItems().find(i => i.id === id);
    if (foundItem) {
      setItem(foundItem);
      const col = db.getCollections().find(c => c.id === foundItem.collectionId);
      setCollection(col || null);
      
      const allComments = db.getComments().filter(c => c.itemId === id).sort((a,b) => a.createdAt - b.createdAt);
      setComments(allComments);

      const allLikes = db.getLikes().filter(l => l.itemId === id);
      setLikes(allLikes.length);
      if (user) {
        setIsLiked(allLikes.some(l => l.userId === user.id));
      } else {
        setIsLiked(false);
      }
    }
  };

  useEffect(() => {
    loadData();
    // Auto-update comments every 3 seconds
    intervalRef.current = setInterval(loadData, 3000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [id, user]);

  const toggleLike = () => {
    if (!user || !item) return;
    db.toggleLike(item.id, user.id);
    loadData(); // Immediate update
  };

  const submitComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !item || !newComment.trim()) return;
    
    const comment: Comment = {
      id: crypto.randomUUID(),
      itemId: item.id,
      userId: user.id,
      userName: user.name,
      text: newComment,
      createdAt: Date.now()
    };
    db.addComment(comment);
    setNewComment('');
    loadData();
  };

  const handleDelete = () => {
    if (window.confirm('Delete item?')) {
      if (item) db.deleteItem(item.id);
      navigate(`/collection/${collection?.id}`);
    }
  };

  if (!item || !collection) return <div className="p-8 text-center">{t('common.loading')}</div>;

  const canEdit = user && (user.isAdmin || user.id === collection.ownerId);

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Item Header */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h1 className="text-3xl font-bold mb-2">{item.name}</h1>
            <p className="text-gray-500">
              Part of <Link to={`/collection/${collection.id}`} className="text-primary-600 hover:underline">{collection.name}</Link>
            </p>
          </div>
          {canEdit && (
            <div className="flex space-x-2">
               <Link to={`/collection/${collection.id}/item/${item.id}/edit`} className="p-2 text-gray-500 hover:text-blue-600"><Edit size={20}/></Link>
               <button onClick={handleDelete} className="p-2 text-gray-500 hover:text-red-600"><Trash size={20}/></button>
            </div>
          )}
        </div>

        {/* Tags */}
        <div className="flex flex-wrap gap-2 mb-6">
          {item.tags.map(tag => (
             <span key={tag} className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded text-sm">#{tag}</span>
          ))}
        </div>

        {/* Custom Fields Display */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border-t border-gray-200 dark:border-gray-700 pt-6">
           {collection.customFields.integers.map((f, i) => f.enabled && item.customValues.integers[i] !== null && (
             <div key={`i-${i}`}><span className="font-semibold text-sm text-gray-500 block">{f.name}</span><span className="text-lg">{item.customValues.integers[i]}</span></div>
           ))}
           {collection.customFields.strings.map((f, i) => f.enabled && item.customValues.strings[i] && (
             <div key={`s-${i}`}><span className="font-semibold text-sm text-gray-500 block">{f.name}</span><span className="text-lg">{item.customValues.strings[i]}</span></div>
           ))}
           {collection.customFields.dates.map((f, i) => f.enabled && item.customValues.dates[i] && (
             <div key={`d-${i}`}><span className="font-semibold text-sm text-gray-500 block">{f.name}</span><span className="text-lg">{item.customValues.dates[i]}</span></div>
           ))}
           {collection.customFields.booleans.map((f, i) => f.enabled && (
             <div key={`b-${i}`}><span className="font-semibold text-sm text-gray-500 block">{f.name}</span><span className="text-lg">{item.customValues.booleans[i] ? 'Yes' : 'No'}</span></div>
           ))}
           {/* Multiline Texts */}
           {collection.customFields.texts.map((f, i) => f.enabled && item.customValues.texts[i] && (
             <div key={`t-${i}`} className="md:col-span-2">
               <span className="font-semibold text-sm text-gray-500 block mb-1">{f.name}</span>
               <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded"><MarkdownRenderer content={item.customValues.texts[i]} /></div>
             </div>
           ))}
        </div>

        {/* Likes Action */}
        <div className="mt-8 flex items-center space-x-2">
           <button 
             onClick={toggleLike} 
             disabled={!user}
             className={`flex items-center space-x-2 px-4 py-2 rounded-full border transition ${isLiked ? 'bg-red-50 border-red-200 text-red-600' : 'bg-white border-gray-300 text-gray-600 hover:bg-gray-50'}`}
           >
             <Heart size={20} fill={isLiked ? "currentColor" : "none"} />
             <span>{likes}</span>
           </button>
           {!user && <span className="text-sm text-gray-400">Login to like</span>}
        </div>
      </div>

      {/* Comments Section */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8">
         <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
           <MessageSquare size={24} />
           {t('item.comments')}
         </h2>
         
         <div className="space-y-6 mb-8">
           {comments.length === 0 && <p className="text-gray-500 italic">No comments yet.</p>}
           {comments.map(c => (
             <div key={c.id} className="flex space-x-4">
                <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-bold uppercase">
                  {c.userName.charAt(0)}
                </div>
                <div>
                   <div className="flex items-center gap-2">
                     <span className="font-semibold">{c.userName}</span>
                     <span className="text-xs text-gray-400">{new Date(c.createdAt).toLocaleString()}</span>
                   </div>
                   <p className="text-gray-700 dark:text-gray-300 mt-1">{c.text}</p>
                </div>
             </div>
           ))}
         </div>

         {user ? (
           <form onSubmit={submitComment} className="flex gap-4">
             <input 
               type="text" 
               className="flex-grow p-3 border rounded-lg dark:bg-gray-700 dark:border-gray-600 focus:ring-2 focus:ring-primary-500 focus:outline-none"
               placeholder="Write a comment..."
               value={newComment}
               onChange={e => setNewComment(e.target.value)}
             />
             <button type="submit" className="bg-primary-600 text-white px-6 py-2 rounded-lg hover:bg-primary-700">
               Post
             </button>
           </form>
         ) : (
           <p className="text-gray-500">Please <Link to="/login" className="text-primary-600 underline">login</Link> to leave a comment.</p>
         )}
      </div>
    </div>
  );
};

export default ItemDetails;