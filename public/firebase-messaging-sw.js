importScripts('https://www.gstatic.com/firebasejs/10.13.2/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.13.2/firebase-messaging-compat.js');

firebase.initializeApp({
  apiKey: 'AIzaSyBMGaXxS1aIWz1NsR399QdGp42KuUdhycs',
  authDomain: 'safi-academy-3c402.firebaseapp.com',
  projectId: 'safi-academy-3c402',
  storageBucket: 'safi-academy-3c402.firebasestorage.app',
  messagingSenderId: '591020899859',
  appId: '1:591020899859:web:4a05d36b99fec54a6949e6',
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  const title = payload?.notification?.title || payload?.data?.title || 'Safi Academy';
  const body = payload?.notification?.body || payload?.data?.body || 'You have a new update.';
  const targetUrl = payload?.data?.url || payload?.fcmOptions?.link || '/';

  self.registration.showNotification(title, {
    body,
    icon: '/logo.png',
    badge: '/logo.png',
    data: { url: targetUrl },
  });
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = event.notification?.data?.url || '/';

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if ('focus' in client) {
          client.focus();
          if ('navigate' in client) {
            return client.navigate(targetUrl);
          }
          return client;
        }
      }
      if (clients.openWindow) {
        return clients.openWindow(targetUrl);
      }
      return undefined;
    })
  );
});
