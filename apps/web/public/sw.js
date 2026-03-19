self.addEventListener('push', event => {
  const data = event.data ? event.data.json() : {}
  const title = typeof data.title === 'string' ? data.title : 'Reminder'
  const body = typeof data.body === 'string' ? data.body : ''
  const payload = data.data && typeof data.data === 'object' ? data.data : {}

  event.waitUntil(
    self.registration.showNotification(title, {
      body,
      icon: '/images/favicon_light.svg',
      requireInteraction: true,
      data: payload,
    })
  )
})

self.addEventListener('notificationclick', event => {
  event.notification.close()

  event.waitUntil(
    clients.openWindow('https://www.instagram.com')
  )
})
