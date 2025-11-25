import { Routes } from '@angular/router';

export const routes: Routes = [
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
    path: '',
    redirectTo: 'principal',
    pathMatch: 'full',
  },  {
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

];
