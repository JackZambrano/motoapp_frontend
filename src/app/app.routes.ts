import { Routes } from '@angular/router';
import { authGuard, roleGuard } from './guards/auth.guard';

export const routes: Routes = [
  // =========================================================
  // RUTAS PÚBLICAS
  // =========================================================
  {
    path: 'home',
    loadComponent: () => import('./home/home.page').then((m) => m.HomePage),
  },
  {
    path: 'principal',
    loadComponent: () => import('./principal/principal.page').then((m) => m.PrincipalPage),
  },
  {
    path: 'login',
    loadComponent: () => import('./login/login.page').then((m) => m.LoginPage),
  },
  {
    path: 'register',
    loadComponent: () => import('./register/register.page').then((m) => m.RegisterPage),
  },
  {
    path: 'restablecer-contrasena',
    loadComponent: () => import('./restablecer-contrasena/restablecer-contrasena.page').then((m) => m.RestablecerContrasenaPage),
  },
  {
    path: 'mapa',
    loadComponent: () => import('./mapa/mapa.page').then((m) => m.MapaPage),
  },

  // =========================================================
  // ZONA DEL PASAJERO
  // =========================================================
  { path: 'requests', redirectTo: 'pasajero/viajes', pathMatch: 'full' },
  { path: 'historial-pasajero', redirectTo: 'pasajero/servicios', pathMatch: 'full' },
  {
    path: 'pasajero',
    canActivate: [authGuard, roleGuard(['pasajero'])],
    loadComponent: () => import('./passenger-tabs/passenger-tabs.page').then((m) => m.PassengerTabsPage),
    children: [
      { path: 'viajes', loadComponent: () => import('./requests/requests.page').then((m) => m.RequestsPage) },
      { path: 'servicios', loadComponent: () => import('./historial-pasajero/historial-pasajero.page').then((m) => m.HistorialPasajeroPage) },
      { path: 'perfil', loadComponent: () => import('./profile/profile.page').then((m) => m.ProfilePage) },
      { path: '', redirectTo: 'viajes', pathMatch: 'full' },
    ],
  },
  {
    path: 'personal-trip',
    canActivate: [authGuard, roleGuard(['pasajero'])],
    loadComponent: () => import('./personal-trip/personal-trip.page').then((m) => m.PersonalTripPage),
  },
  {
    path: 'created-destination',
    canActivate: [authGuard, roleGuard(['pasajero'])],
    loadComponent: () => import('./created-destination/created-destination.page').then((m) => m.CreatedDestinationPage),
  },
  {
    path: 'send-package',
    canActivate: [authGuard, roleGuard(['pasajero'])],
    loadComponent: () => import('./send-package/send-package.page').then((m) => m.SendPackagePage),
  },
  {
    path: 'rename-address',
    canActivate: [authGuard, roleGuard(['pasajero'])],
    loadComponent: () => import('./rename-address/rename-address.page').then((m) => m.RenameAddressPage),
  },
  {
    path: 'select-direcction',
    canActivate: [authGuard, roleGuard(['pasajero'])],
    loadComponent: () => import('./select-direcction/select-direcction.page').then((m) => m.SelectDirecctionPage),
  },
  {
    path: 'waiting-drivers',
    canActivate: [authGuard, roleGuard(['pasajero'])],
    loadComponent: () => import('./waiting-drivers/waiting-drivers.page').then((m) => m.WaitingDriversPage),
  },

  // Compartida por pasajero y conductor: solo exige sesión.
  {
    path: 'trip-in-progress',
    canActivate: [authGuard],
    loadComponent: () => import('./trip-in-progress/trip-in-progress.page').then((m) => m.TripInProgressPage),
  },

  // =========================================================
  // ZONA DEL CONDUCTOR (TABS)
  // =========================================================
  {
    path: 'driver',
    canActivate: [authGuard, roleGuard(['conductor'])],
    loadComponent: () => import('./driver-tabs/driver-tabs.page').then((m) => m.DriverTabsPage),
    children: [
      {
        path: 'feed',
        loadComponent: () => import('./driver-feed/driver-feed.page').then((m) => m.DriverFeedPage),
      },
      {
        path: 'historial',
        loadComponent: () => import('./historial/historial.page').then((m) => m.HistorialPage),
      },
      {
        path: 'profile',
        loadComponent: () => import('./profile/profile.page').then((m) => m.ProfilePage),
      },
      {
        path: '',
        redirectTo: '/driver/feed',
        pathMatch: 'full',
      },
    ],
  },

  // Esta se queda fuera para que tape el menú al hacer una oferta
  {
    path: 'driver-offer',
    canActivate: [authGuard, roleGuard(['conductor'])],
    loadComponent: () => import('./driver-offer/driver-offer.page').then((m) => m.DriverOfferPage),
  },

  // =========================================================
  // REDIRECCIÓN POR DEFECTO
  // =========================================================
  {
    path: '',
    redirectTo: 'principal',
    pathMatch: 'full',
  },
];
