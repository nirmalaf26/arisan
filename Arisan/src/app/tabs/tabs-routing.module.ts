import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { TabsPage } from './tabs.page';

const routes: Routes = [
  {
    path: 'tabs',
    component: TabsPage,
    children: [
      {
        path: 'participants',
        loadChildren: () => import('../pages/participants/participants.module').then( m => m.ParticipantsPageModule)
      },
      {
        path: 'draw',
        loadChildren: () => import('../pages/draw/draw.module').then( m => m.DrawPageModule)
      },
      {
        path: 'history',
        loadChildren: () => import('../pages/history/history.module').then( m => m.HistoryPageModule)
      },
      {
        path: '',
        redirectTo: '/tabs/participants',
        pathMatch: 'full'
      }
    ]
  },
  {
    path: '',
    redirectTo: '/tabs/participants',
    pathMatch: 'full'
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class TabsPageRoutingModule {}
