import {
  collection,
  doc,
  getDocs,
  addDoc,
  updateDoc,
  query,
  where,
  setDoc,
  getDoc,
  increment,
  Timestamp,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { type MenuItem } from "@/lib/types";

/**
 * Fetch all menu items from Firestore
 */
export async function getMenuItems(): Promise<MenuItem[]> {
  try {
    const querySnapshot = await getDocs(collection(db, "menuItems"));
    return querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as MenuItem[];
  } catch (error) {
    console.error("Error fetching menu items:", error);
    throw error;
  }
}

/**
 * Add a new menu item to Firestore
 */
export async function addMenuItem(
  item: Omit<MenuItem, "id" | "votes">
): Promise<string> {
  try {
    const docRef = await addDoc(collection(db, "menuItems"), {
      ...item,
      votes: 0,
      createdAt: Timestamp.now(),
    });
    return docRef.id;
  } catch (error) {
    console.error("Error adding menu item:", error);
    throw error;
  }
}

/**
 * Vote for a menu item (one vote per user per item)
 */
export async function voteForItem(itemId: string, userId: string): Promise<void> {
  try {
    const voteId = `${userId}_${itemId}`;
    const voteRef = doc(db, "votes", voteId);
    const voteSnapshot = await getDoc(voteRef);

    // Check if user already voted
    if (!voteSnapshot.exists()) {
      // Add vote record
      await setDoc(voteRef, {
        userId,
        itemId,
        createdAt: Timestamp.now(),
      });

      // Increment vote count on menu item
      const itemRef = doc(db, "menuItems", itemId);
      await updateDoc(itemRef, {
        votes: increment(1),
      });
    }
  } catch (error) {
    console.error("Error voting for item:", error);
    throw error;
  }
}

/**
 * Check if user has already voted for an item
 */
export async function hasUserVoted(
  itemId: string,
  userId: string
): Promise<boolean> {
  try {
    const voteId = `${userId}_${itemId}`;
    const voteRef = doc(db, "votes", voteId);
    const voteSnapshot = await getDoc(voteRef);
    return voteSnapshot.exists();
  } catch (error) {
    console.error("Error checking vote status:", error);
    throw error;
  }
}

/**
 * Get all items voted by a user
 */
export async function getUserVotes(userId: string): Promise<string[]> {
  try {
    const q = query(collection(db, "votes"), where("userId", "==", userId));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map((doc) => doc.data().itemId);
  } catch (error) {
    console.error("Error fetching user votes:", error);
    throw error;
  }
}

/**
 * Remove a vote (user can change mind)
 */
export async function removeVote(itemId: string, userId: string): Promise<void> {
  try {
    const voteId = `${userId}_${itemId}`;
    const voteRef = doc(db, "votes", voteId);

    // Delete vote record
    await setDoc(voteRef, {}, { merge: false });

    // Decrement vote count (optional - you can keep votes for analytics)
    const itemRef = doc(db, "menuItems", itemId);
    await updateDoc(itemRef, {
      votes: increment(-1),
    });
  } catch (error) {
    console.error("Error removing vote:", error);
    throw error;
  }
}
