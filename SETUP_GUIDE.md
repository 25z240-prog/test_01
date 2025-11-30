# Database Integration Setup Guide

## Overview
Your Hostel Food Menu app has been successfully integrated with Firebase Firestore for persistent data storage and user authentication. Here's what has been implemented:

### ✅ Features Implemented

1. **Firebase Authentication**
   - Email/Password signup and login
   - Secure user sessions
   - Automatic login state persistence

2. **Firestore Database**
   - Real persistent vote counts (no more random votes!)
   - One-vote-per-user enforcement
   - Menu item storage with all details

3. **User Experience**
   - Protected routes (automatic redirect to login)
   - User email display in header
   - Vote history tracking per session
   - Error handling and user feedback

---

## Setup Instructions

### Step 1: Create a Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click **"Create a new project"**
3. Enter project name: `hostel-food-menu`
4. Accept the defaults and create

### Step 2: Enable Firestore Database

1. In Firebase Console, go to **Build > Firestore Database**
2. Click **"Create database"**
3. Choose **Production mode** (we'll set security rules next)
4. Select a region closest to your users
5. Click **Enable**

### Step 3: Set Firestore Security Rules

1. In Firestore, go to **Rules**
2. Replace the default rules with:

```firestore-rules
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Only authenticated users can read/write
    match /{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

3. Click **Publish**

### Step 4: Enable Authentication

1. In Firebase Console, go to **Build > Authentication**
2. Click **"Get started"**
3. Enable **Email/Password** provider:
   - Click on "Email/Password"
   - Toggle both switches to ON
   - Save

### Step 5: Get Firebase Credentials

1. In Firebase Console, click the Settings icon (⚙️) → **Project settings**
2. Go to **Your apps** section
3. Click the Web app (looks like `</>`), or create a new web app
4. Copy the Firebase config object
5. Fill in `.env.local` file:

```
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
```

### Step 6: Create Initial Data (Optional)

You can pre-populate the database with initial menu items:

1. In Firestore, create a new collection called `menuItems`
2. Add documents with this structure:

```json
{
  "title": "Spaghetti Aglio e Olio",
  "description": "A traditional Italian pasta dish from Naples",
  "imageUrl": "https://picsum.photos/seed/pasta-aglio-e-olio/600/400",
  "imageHint": "pasta bowl",
  "dietaryInfo": "vegan",
  "ingredients": ["200g Spaghetti", "4 cloves Garlic", "50ml Olive Oil"],
  "instructions": "1. Cook spaghetti...",
  "nutrition": {
    "calories": "550 kcal",
    "protein": "12g",
    "carbs": "70g",
    "fat": "25g"
  },
  "votes": 0,
  "createdAt": "2025-11-30T00:00:00Z"
}
```

### Step 7: Install Dependencies

```bash
npm install
```

### Step 8: Run the App

```bash
npm run dev
```

Visit `http://localhost:9002` and you're ready to go!

---

## File Structure

### New Files Created:

- **`src/lib/firebase.ts`** - Firebase initialization
- **`src/context/AuthContext.tsx`** - Authentication context provider
- **`src/lib/db-service.ts`** - Firestore database operations
- **`src/app/login/page.tsx`** - Login/signup page
- **`.env.local`** - Firebase configuration (populate with your credentials)

### Modified Files:

- **`src/app/layout.tsx`** - Added AuthProvider wrapper
- **`src/app/page.tsx`** - Integrated database and authentication
- **`src/components/menu-item-card.tsx`** - Added tooltip to vote button

---

## How It Works

### Authentication Flow:
1. User visits app → redirected to `/login`
2. User creates account or logs in
3. Firebase manages session securely
4. User redirected to home page
5. User email shown in header

### Vote System:
1. User votes on a menu item
2. App checks if user already voted for this item
3. If not, creates vote record in `votes` collection
4. Increments vote count on menu item
5. Vote is persistent across sessions

### Database Structure:

**Collections:**
- `menuItems` - All menu proposals
- `votes` - Vote records (one per user per item)

**menuItems document:**
```
{
  title: string
  description: string
  imageUrl: string
  imageHint: string
  dietaryInfo: 'vegan' | 'vegetarian' | 'none'
  ingredients: string[]
  instructions: string
  nutrition: { calories, protein, carbs, fat }
  votes: number
  createdAt: timestamp
}
```

**votes document ID format:** `{userId}_{itemId}`
```
{
  userId: string
  itemId: string
  createdAt: timestamp
}
```

---

## Troubleshooting

### "Firebase config is not initialized"
- Check that `.env.local` has all Firebase credentials
- Restart dev server after adding .env.local

### "User not authenticated"
- Make sure you're logged in
- Check browser console for auth errors
- Verify Email/Password is enabled in Firebase

### "Permission denied" errors
- Check Firestore security rules are published correctly
- Make sure rules allow authenticated users

### "No data showing"
- Create collections `menuItems` and `votes` in Firestore
- Add at least one menu item document
- Refresh the app

---

## Next Steps

1. Deploy to production (Firebase Hosting recommended)
2. Add admin panel for managing menu items
3. Add user profiles with vote history
4. Add email notifications for top-voted items
5. Add analytics dashboard

---

## Support

For issues with Firebase:
- Check [Firebase Docs](https://firebase.google.com/docs)
- Review [Firestore Security Rules](https://firebase.google.com/docs/firestore/security)
- Debug using browser DevTools

For code issues:
- Check the console for error messages
- Verify `.env.local` configuration
- Ensure Firestore collections exist

---

## Summary of Changes

✅ **Login System** - Users must authenticate to vote
✅ **Real Database** - All votes stored persistently in Firestore
✅ **Vote Counting** - Accurate vote tallies, no random numbers
✅ **One Vote Per User** - Each user can vote once per item
✅ **Protected Routes** - Unauthenticated users redirected to login
✅ **Error Handling** - User-friendly error messages
✅ **Data Persistence** - Votes saved across sessions

Everything is ready to use! Just add your Firebase credentials to `.env.local` and you're good to go! 🚀
