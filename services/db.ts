import { User, Collection, Item, Comment, Like, CollectionCustomFields, CustomFieldDefinition } from '../types';

// Initial seed data helper
const createEmptyCustomFields = (): CollectionCustomFields => {
  const emptyDef = (): CustomFieldDefinition => ({ name: '', type: 'string', enabled: false });
  // Helper to ensure correct type defaults
  const createDef = (t: any): CustomFieldDefinition => ({ name: '', type: t, enabled: false });

  return {
    integers: [createDef('integer'), createDef('integer'), createDef('integer')],
    strings: [createDef('string'), createDef('string'), createDef('string')],
    texts: [createDef('text'), createDef('text'), createDef('text')],
    booleans: [createDef('boolean'), createDef('boolean'), createDef('boolean')],
    dates: [createDef('date'), createDef('date'), createDef('date')],
  };
};

const SEED_USERS: User[] = [
  { id: 'admin1', email: 'admin@example.com', name: 'Super Admin', passwordHash: 'admin123', isAdmin: true, isBlocked: false, createdAt: Date.now() },
  { id: 'user1', email: 'user@example.com', name: 'John Doe', passwordHash: 'user123', isAdmin: false, isBlocked: false, createdAt: Date.now() },
];

class MockDB {
  private get<T>(key: string): T[] {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : [];
  }

  private set<T>(key: string, data: T[]) {
    localStorage.setItem(key, JSON.stringify(data));
  }

  // --- Users ---
  getUsers() { return this.get<User>('users'); }
  saveUser(user: User) {
    const users = this.getUsers();
    const index = users.findIndex(u => u.id === user.id);
    if (index >= 0) users[index] = user;
    else users.push(user);
    this.set('users', users);
  }
  deleteUser(id: string) {
    let users = this.getUsers();
    users = users.filter(u => u.id !== id);
    this.set('users', users);
    // Cascade delete logic would go here in real app
  }
  findUserByEmail(email: string) {
    return this.getUsers().find(u => u.email === email);
  }

  // --- Collections ---
  getCollections() { return this.get<Collection>('collections'); }
  saveCollection(col: Collection) {
    const cols = this.getCollections();
    const index = cols.findIndex(c => c.id === col.id);
    if (index >= 0) cols[index] = col;
    else cols.push(col);
    this.set('collections', cols);
  }
  deleteCollection(id: string) {
    this.set('collections', this.getCollections().filter(c => c.id !== id));
    // Cascade delete items
    const items = this.getItems().filter(i => i.collectionId !== id);
    this.set('items', items);
  }

  // --- Items ---
  getItems() { return this.get<Item>('items'); }
  saveItem(item: Item) {
    const items = this.getItems();
    const index = items.findIndex(i => i.id === item.id);
    if (index >= 0) items[index] = item;
    else items.push(item);
    this.set('items', items);
  }
  deleteItem(id: string) {
    this.set('items', this.getItems().filter(i => i.id !== id));
  }

  // --- Comments ---
  getComments() { return this.get<Comment>('comments'); }
  addComment(comment: Comment) {
    const comments = this.getComments();
    comments.push(comment);
    this.set('comments', comments);
  }

  // --- Likes ---
  getLikes() { return this.get<Like>('likes'); }
  toggleLike(itemId: string, userId: string) {
    let likes = this.getLikes();
    const exists = likes.find(l => l.itemId === itemId && l.userId === userId);
    if (exists) {
      likes = likes.filter(l => !(l.itemId === itemId && l.userId === userId));
    } else {
      likes.push({ itemId, userId });
    }
    this.set('likes', likes);
  }

  // --- Search & Initialization ---
  init() {
    if (!localStorage.getItem('users')) {
      this.set('users', SEED_USERS);
    }
  }

  search(query: string): Item[] {
    const term = query.toLowerCase();
    const items = this.getItems();
    const collections = this.getCollections();
    const comments = this.getComments();
    
    // Naive Full Text Search simulation
    // We return items. 
    // If query matches collection, return items in that collection.
    // If query matches comment, return item for that comment.
    
    const matchingCollectionIds = collections
      .filter(c => c.name.toLowerCase().includes(term) || c.description.toLowerCase().includes(term) || c.topic.toLowerCase().includes(term))
      .map(c => c.id);

    const matchingCommentItemIds = comments
      .filter(c => c.text.toLowerCase().includes(term))
      .map(c => c.itemId);

    return items.filter(item => {
      const basicMatch = item.name.toLowerCase().includes(term) || item.tags.some(t => t.toLowerCase().includes(term));
      if (basicMatch) return true;

      // Check custom fields
      const customMatch = 
        item.customValues.strings.some(s => s.toLowerCase().includes(term)) ||
        item.customValues.texts.some(t => t.toLowerCase().includes(term));
      
      if (customMatch) return true;

      if (matchingCollectionIds.includes(item.collectionId)) return true;
      if (matchingCommentItemIds.includes(item.id)) return true;

      return false;
    });
  }
}

export const db = new MockDB();
db.init();
export { createEmptyCustomFields };
