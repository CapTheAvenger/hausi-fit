import{initializeApp}from'firebase/app';
import{getAuth,initializeAuth,indexedDBLocalPersistence,browserLocalPersistence,inMemoryPersistence,browserPopupRedirectResolver}from'firebase/auth';
import{getFirestore}from'firebase/firestore';
export{onAuthStateChanged,signInWithEmailAndPassword,createUserWithEmailAndPassword,GoogleAuthProvider,signInWithPopup,signInWithRedirect,getRedirectResult,sendPasswordResetEmail,signOut,signInWithCredential}from'firebase/auth';
export{doc,collection,getDoc,setDoc,updateDoc,deleteDoc,addDoc,onSnapshot,query,orderBy,limitToLast,serverTimestamp}from'firebase/firestore';
// Nur zum Koppeln der iPhone-App: merkt sich nichts und lässt die Anmeldung im Browser in Ruhe.
export const fluechtig=c=>initializeAuth(initializeApp(c,'koppeln'),{persistence:inMemoryPersistence,popupRedirectResolver:browserPopupRedirectResolver});
// In der iPhone-App gibt es kein Popup. Google läuft dort über koppeln.html im Browser.
export const start=c=>{const app=initializeApp(c),nativ=location.protocol=='hausifit:';return{auth:nativ?initializeAuth(app,{persistence:[indexedDBLocalPersistence,browserLocalPersistence]}):getAuth(app),db:getFirestore(app),nativ}};
