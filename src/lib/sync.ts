import { collection, onSnapshot, doc, setDoc, deleteDoc } from 'firebase/firestore';
import { db as firestoreDb, auth } from './firebase';
import { db as dexieDb } from './db';

const COLLECTIONS = [
  'users',
  'friendRequests',
  'friends',
  'servers',
  'serverMembers',
  'channels',
  'messages',
  'activeCalls'
];

export function startSync() {
  const unsubscribes: (() => void)[] = [];

  COLLECTIONS.forEach(colName => {
    // Note: for production, you should add where() clauses for messages/activeCalls 
    // based on user's dmIds or serverIds to avoid fetching everything.
    const colRef = collection(firestoreDb, colName);
    const unsub = onSnapshot(colRef, (snapshot) => {
      snapshot.docChanges().forEach(async (change) => {
        const data = change.doc.data();
        const id = change.doc.id;
        
        try {
          if (change.type === 'added' || change.type === 'modified') {
            const parsedData = { ...data };
            if (['friendRequests', 'friends', 'serverMembers'].includes(colName)) {
               parsedData.id = parseInt(id, 10);
            } else {
               parsedData.id = id;
            }
            // Temporarily disable hooks to prevent loop? No, writeToFirestore is idempotent mostly.
            
            // Notification for direct messages
            if (colName === 'messages' && change.type === 'added') {
               const currentUserId = auth.currentUser?.uid;
               if (currentUserId && data.senderId !== currentUserId) {
                 // Check if it's a DM for us
                 if (data.dmId && data.dmId.includes(currentUserId)) {
                   import('./db').then(({ db }) => {
                     db.users.get(data.senderId).then(sender => {
                       if (sender) {
                         import('react-hot-toast').then(m => m.default.success(`${sender.displayName}: ${data.content || 'Attachment'}`));
                       }
                     });
                   });
                 }
               }
            }

            await (dexieDb as any)[colName].put(parsedData);
          } else if (change.type === 'removed') {
            const delId = ['friendRequests', 'friends', 'serverMembers'].includes(colName) ? parseInt(id, 10) : id;
            await (dexieDb as any)[colName].delete(delId);
          }
        } catch (e) {
          console.error('Error syncing from firestore to dexie', e);
        }
      });
    });
    unsubscribes.push(unsub);
  });

  return () => {
    unsubscribes.forEach(unsub => unsub());
  };
}


function sanitizeForFirestore(obj: any): any {
  if (obj === undefined) return null;
  if (obj === null || typeof obj !== 'object') return obj;
  if (Array.isArray(obj)) return obj.map(sanitizeForFirestore).filter((v: any) => v !== undefined);
  const res: any = {};
  for (const key of Object.keys(obj)) {
    if (obj[key] !== undefined) {
      res[key] = sanitizeForFirestore(obj[key]);
    }
  }
  return res;
}

export async function writeToFirestore(colName: string, id: string | number, data: any) {
  try {
    const docRef = doc(firestoreDb, colName, String(id));
    await setDoc(docRef, sanitizeForFirestore(data));
  } catch (e) {
    console.error('Error writing to firestore', e);
  }
}

export async function deleteFromFirestore(colName: string, id: string | number) {
  try {
    const docRef = doc(firestoreDb, colName, String(id));
    await deleteDoc(docRef);
  } catch (e) {
    console.error('Error deleting from firestore', e);
  }
}
