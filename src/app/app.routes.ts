import { Routes } from '@angular/router';

export const routes: Routes = [
  // =========================================================
  // 🟢 RUTAS PÚBLICAS Y DE PASAJERO (SIN CAMBIOS)
  // =========================================================
  {
    path: 'home',
    loadComponent: () => import('./home/home.page').then((m) => m.HomePage),
  },
  {
    path: 'principal',
    loadComponent: () => import('./principal/principal.page').then( m => m.PrincipalPage)
  },
  {
    path: 'login',
    loadComponent: () => import('./login/login.page').then( m => m.LoginPage)
  },
  {
    path: 'register',
    loadComponent: () => import('./register/register.page').then( m => m.RegisterPage)
  },
  {
    path: 'requests',
    loadComponent: () => import('./requests/requests.page').then( m => m.RequestsPage)
  },
  {
    path: 'personal-trip',
    loadComponent: () => import('./personal-trip/personal-trip.page').then( m => m.PersonalTripPage)
  },
  {
    path: 'created-destination',
    loadComponent: () => import('./created-destination/created-destination.page').then( m => m.CreatedDestinationPage)
  },
  {
    path: 'send-package',
    loadComponent: () => import('./send-package/send-package.page').then( m => m.SendPackagePage)
  },
  {
    path: 'rename-address',
    loadComponent: () => import('./rename-address/rename-address.page').then( m => m.RenameAddressPage)
  },
  {
    path: 'select-direcction',
    loadComponent: () => import('./select-direcction/select-direcction.page').then( m => m.SelectDirecctionPage)
  },
  {
    path: 'waiting-drivers',
    loadComponent: () => import('./waiting-drivers/waiting-drivers.page').then( m => m.WaitingDriversPage)
  },
  {
    path: 'trip-in-progress',
    loadComponent: () => import('./trip-in-progress/trip-in-progress.page').then( m => m.TripInProgressPage)
  },

  // =========================================================
  // 🚕 ZONA CONDUCTOR (NUEVA ESTRUCTURA DE TABS)
  // =========================================================
  {
    path: 'driver', // Esta es la "Caja" contenedora
    loadComponent: () => import('./driver-tabs/driver-tabs.page').then( m => m.DriverTabsPage),
    children: [
      {
        path: 'feed', // Acceso: /driver/feed (Pestaña 1)
        loadComponent: () => import('./driver-feed/driver-feed.page').then( m => m.DriverFeedPage)
      },
      {
        path: 'historial', // Acceso: /driver/historial (Pestaña 2)
        loadComponent: () => import('./historial/historial.page').then( m => m.HistorialPage)
      },
      {
        path: 'profile', // Acceso: /driver/profile (Pestaña 3)
        loadComponent: () => import('./profile/profile.page').then( m => m.ProfilePage)
      },
      {
        path: '', // Si entran a /driver solo, los manda al feed
        redirectTo: '/driver/feed',
        pathMatch: 'full'
      }
    ]
  },

  // =========================================================
  // ⚠️ PÁGINAS SUELTAS DEL CONDUCTOR (SIN TABS)
  // =========================================================
  // Esta se queda fuera para que tape el menú al hacer una oferta
  {
    path: 'driver-offer',
    loadComponent: () => import('./driver-offer/driver-offer.page').then( m => m.DriverOfferPage)
  },

  // =========================================================
  // 🗑️ RUTAS VIEJAS (COMENTADAS O BORRADAS)
  // =========================================================
  // Ya no usamos estas rutas sueltas porque ahora viven dentro de 'driver/...'
  /*
  {
    path: 'driver-feed',
    loadComponent: () => import('./driver-feed/driver-feed.page').then( m => m.DriverFeedPage)
  },
  {
    path: 'profile',
    loadComponent: () => import('./profile/profile.page').then( m => m.ProfilePage)
  },
  {
   path: 'history',
   loadComponent: () => import('./historial/historial.page').then( m => m.HistorialPage)
  },
  {
    path: 'driver-tabs',
    loadComponent: () => import('./driver-tabs/driver-tabs.page').then( m => m.DriverTabsPage)
  },
  */

  // =========================================================
  // 🏠 REDIRECCIÓN POR DEFECTO
  // =========================================================
  {
    path: '',
    redirectTo: 'principal',
    pathMatch: 'full',
  },  {
    path: 'mapa',
    loadComponent: () => import('./mapa/mapa.page').then( m => m.MapaPage)
  },

  
];