import { initializeApp } from 'firebase/app'
import { getAnalytics, isSupported } from 'firebase/analytics'
import { getFirestore } from 'firebase/firestore'

export const firebaseConfig = {
  apiKey: 'AIzaSyDfo8Jn8WDRbi_x_yMGQQ750MK2RbOfShw',
  authDomain: 'itpl-new.firebaseapp.com',
  projectId: 'itpl-new',
  storageBucket: 'itpl-new.firebasestorage.app',
  messagingSenderId: '1005951418566',
  appId: '1:1005951418566:web:16f85246443ddcebfa17c7',
  measurementId: 'G-GGT0L3MGWE',
}

export const app = initializeApp(firebaseConfig)
export const db = getFirestore(app)

export let analytics = null
if (typeof window !== 'undefined') {
  isSupported()
    .then((supported) => {
      if (supported) {
        analytics = getAnalytics(app)
      }
    })
    .catch(() => {})
}
