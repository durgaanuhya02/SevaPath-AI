// SevaPath Service Worker
const CACHE_NAME = 'sevapath-v1.0.0';
const OFFLINE_URL = '/offline.html';

// Files to cache for offline functionality
const STATIC_CACHE_URLS = [
  '/',
  '/static/js/bundle.js',
  '/static/css/main.css',
  '/manifest.json',
  '/offline.html',
  '/icons/icon-192x192.png',
  '/icons/icon-512x512.png'
];

// API endpoints to cache
const API_CACHE_URLS = [
  '/api/auth/verify',
  '/api/departments',
  '/api/grievances/stats/overview'
];

// Install event - cache static resources
self.addEventListener('install', (event) => {
  console.log('SevaPath SW: Installing...');
  
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('SevaPath SW: Caching static resources');
        return cache.addAll(STATIC_CACHE_URLS);
      })
      .then(() => {
        console.log('SevaPath SW: Installation complete');
        return self.skipWaiting();
      })
      .catch((error) => {
        console.error('SevaPath SW: Installation failed', error);
      })
  );
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
  console.log('SevaPath SW: Activating...');
  
  event.waitUntil(
    caches.keys()
      .then((cacheNames) => {
        return Promise.all(
          cacheNames.map((cacheName) => {
            if (cacheName !== CACHE_NAME) {
              console.log('SevaPath SW: Deleting old cache', cacheName);
              return caches.delete(cacheName);
            }
          })
        );
      })
      .then(() => {
        console.log('SevaPath SW: Activation complete');
        return self.clients.claim();
      })
  );
});

// Fetch event - serve cached content when offline
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Handle navigation requests
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          // If online, return the response and cache it
          const responseClone = response.clone();
          caches.open(CACHE_NAME)
            .then((cache) => {
              cache.put(request, responseClone);
            });
          return response;
        })
        .catch(() => {
          // If offline, try to serve from cache
          return caches.match(request)
            .then((cachedResponse) => {
              if (cachedResponse) {
                return cachedResponse;
              }
              // Serve offline page for navigation requests
              return caches.match(OFFLINE_URL);
            });
        })
    );
    return;
  }

  // Handle API requests - let them pass through normally
  if (url.pathname.startsWith('/api/')) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          // Cache successful API responses for offline use
          if (response.status === 200) {
            const responseClone = response.clone();
            caches.open(CACHE_NAME)
              .then((cache) => {
                cache.put(request, responseClone);
              });
          }
          return response;
        })
        .catch((error) => {
          console.log('SevaPath SW: API request failed, checking cache...', error);
          // Only serve cached response for GET requests
          if (request.method === 'GET') {
            return caches.match(request)
              .then((cachedResponse) => {
                if (cachedResponse) {
                  console.log('SevaPath SW: Serving cached API response');
                  return cachedResponse;
                }
                // Let the error propagate to the app for proper handling
                throw error;
              });
          }
          // For POST/PUT/DELETE requests, let the error propagate
          throw error;
        })
    );
    return;
  }

  // Handle static resources
  event.respondWith(
    caches.match(request)
      .then((cachedResponse) => {
        if (cachedResponse) {
          return cachedResponse;
        }
        
        return fetch(request)
          .then((response) => {
            // Cache successful responses
            if (response.status === 200) {
              const responseClone = response.clone();
              caches.open(CACHE_NAME)
                .then((cache) => {
                  cache.put(request, responseClone);
                });
            }
            return response;
          });
      })
  );
});

// Background sync for offline form submissions
self.addEventListener('sync', (event) => {
  console.log('SevaPath SW: Background sync triggered', event.tag);
  
  if (event.tag === 'grievance-submission') {
    event.waitUntil(syncGrievanceSubmissions());
  }
  
  if (event.tag === 'status-update') {
    event.waitUntil(syncStatusUpdates());
  }
});

// Push notification handler
self.addEventListener('push', (event) => {
  console.log('SevaPath SW: Push notification received');
  
  const options = {
    body: 'You have a new update on your grievance',
    icon: '/icons/icon-192x192.png',
    badge: '/icons/badge-72x72.png',
    vibrate: [200, 100, 200],
    data: {
      url: '/dashboard'
    },
    actions: [
      {
        action: 'view',
        title: 'View Details',
        icon: '/icons/view-action.png'
      },
      {
        action: 'dismiss',
        title: 'Dismiss',
        icon: '/icons/dismiss-action.png'
      }
    ],
    requireInteraction: true,
    tag: 'sevapath-notification'
  };

  if (event.data) {
    const data = event.data.json();
    options.body = data.message || options.body;
    options.data = { ...options.data, ...data };
  }

  event.waitUntil(
    self.registration.showNotification('SevaPath Update', options)
  );
});

// Notification click handler
self.addEventListener('notificationclick', (event) => {
  console.log('SevaPath SW: Notification clicked', event.action);
  
  event.notification.close();

  if (event.action === 'view') {
    const url = event.notification.data?.url || '/dashboard';
    event.waitUntil(
      clients.openWindow(url)
    );
  }
});

// Sync offline grievance submissions
async function syncGrievanceSubmissions() {
  try {
    const cache = await caches.open(CACHE_NAME);
    const offlineSubmissions = await cache.match('/offline-submissions');
    
    if (offlineSubmissions) {
      const submissions = await offlineSubmissions.json();
      
      for (const submission of submissions) {
        try {
          const response = await fetch('/api/grievances', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${submission.token}`
            },
            body: JSON.stringify(submission.data)
          });
          
          if (response.ok) {
            console.log('SevaPath SW: Offline submission synced successfully');
            // Show success notification
            self.registration.showNotification('SevaPath', {
              body: 'Your offline grievance has been submitted successfully',
              icon: '/icons/icon-192x192.png'
            });
          }
        } catch (error) {
          console.error('SevaPath SW: Failed to sync submission', error);
        }
      }
      
      // Clear synced submissions
      await cache.delete('/offline-submissions');
    }
  } catch (error) {
    console.error('SevaPath SW: Sync failed', error);
  }
}

// Sync offline status updates
async function syncStatusUpdates() {
  try {
    const cache = await caches.open(CACHE_NAME);
    const offlineUpdates = await cache.match('/offline-updates');
    
    if (offlineUpdates) {
      const updates = await offlineUpdates.json();
      
      for (const update of updates) {
        try {
          const response = await fetch(`/api/grievances/${update.grievanceId}/status`, {
            method: 'PATCH',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${update.token}`
            },
            body: JSON.stringify(update.data)
          });
          
          if (response.ok) {
            console.log('SevaPath SW: Offline update synced successfully');
          }
        } catch (error) {
          console.error('SevaPath SW: Failed to sync update', error);
        }
      }
      
      // Clear synced updates
      await cache.delete('/offline-updates');
    }
  } catch (error) {
    console.error('SevaPath SW: Update sync failed', error);
  }
}

// Handle app updates
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

// Periodic background sync (if supported)
self.addEventListener('periodicsync', (event) => {
  if (event.tag === 'sevapath-sync') {
    event.waitUntil(
      Promise.all([
        syncGrievanceSubmissions(),
        syncStatusUpdates()
      ])
    );
  }
});