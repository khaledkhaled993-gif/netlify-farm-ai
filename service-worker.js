// اسم التطبيق والإصدار
const CACHE_NAME = 'farm-ai-v3.0';
const urlsToCache = [
  '/',
  '/index.html',
  '/manifest.json',
  // إضافة مسارات لأي أصول إضافية هنا
];

// تثبيت Service Worker
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('Opened cache');
        return cache.addAll(urlsToCache);
      })
  );
});

// تفعيل وتنظيف التخزين المؤقت القديم
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheName !== CACHE_NAME) {
            console.log('Deleting old cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});

// استعادة من التخزين المؤقت عند عدم الاتصال
self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request)
      .then(response => {
        // إرجاع النسخة المخبأة إذا وجدت
        if (response) {
          return response;
        }
        
        // محاولة جلب من الشبكة
        return fetch(event.request).then(
          response => {
            // التحقق من أن الاستجابة صالحة
            if(!response || response.status !== 200 || response.type !== 'basic') {
              return response;
            }

            // نسخ الاستجابة للتخزين المؤقت
            const responseToCache = response.clone();
            caches.open(CACHE_NAME)
              .then(cache => {
                cache.put(event.request, responseToCache);
              });

            return response;
          }
        );
      })
      .catch(() => {
        // صفحة البديل عند عدم وجود إنترنت
        return caches.match('/')
          .then(response => response || new Response('أنت غير متصل بالإنترنت'));
      })
  );
});

// استقبال رسائل من الصفحة الرئيسية
self.addEventListener('message', event => {
  if (event.data.action === 'skipWaiting') {
    self.skipWaiting();
  }
});