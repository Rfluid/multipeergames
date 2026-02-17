import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home/home.component';
import { RoomComponent } from './pages/room/room.component';
import { DadinhoComponent } from './pages/games/dadinho/dadinho.component';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'room', component: RoomComponent },
  { path: 'game/dadinho', component: DadinhoComponent },
  { path: '**', redirectTo: '' },
];
