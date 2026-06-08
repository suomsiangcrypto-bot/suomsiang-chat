// SUOMSIANG CHAT APP - Service Worker
const FIREBASE_CONFIG = {
  apiKey: "AIzaSyDj47n9ctIg9OPMK6DhQG2_OgBi8HXCcfo",
  authDomain: "suomsiangcryptochatapp.firebaseapp.com",
  databaseURL: "https://suomsiangcryptochatapp-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "suomsiangcryptochatapp",
  storageBucket: "suomsiangcryptochatapp.firebasestorage.app",
  messagingSenderId: "607683251143",
  appId: "1:607683251143:web:f1b0809671d9484ceee7e2"
};

let unreadCount = 0;

chrome.runtime.onInstalled.addListener(() => {
  console.log('SUOMSIANG CHAT APP installed');
  chrome.storage.local.set({ unreadCount: 0, isLoggedIn: false });
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'UPDATE_BADGE') {
    unreadCount = message.count;
    if (unreadCount > 0) {
      chrome.action.setBadgeText({ text: String(unreadCount) });
      chrome.action.setBadgeBackgroundColor({ color: '#E24B4A' });
    } else {
      chrome.action.setBadgeText({ text: '' });
    }
  }

  if (message.type === 'SHOW_NOTIFICATION') {
    chrome.notifications.create({
      type: 'basic',
      iconUrl: 'assets/icons/icon48.png',
      title: message.title || 'SUOMSIANG CHAT APP',
      message: message.body || 'คุณมีข้อความใหม่',
      priority: 2
    });
  }

  if (message.type === 'OPEN_CHAT') {
    chrome.windows.create({
      url: chrome.runtime.getURL('pages/app.html'),
      type: 'popup',
      width: 420,
      height: 700
    });
  }

  sendResponse({ ok: true });
  return true;
});

chrome.notifications.onClicked.addListener(() => {
  chrome.windows.create({
    url: chrome.runtime.getURL('pages/app.html'),
    type: 'popup',
    width: 420,
    height: 700
  });
});
