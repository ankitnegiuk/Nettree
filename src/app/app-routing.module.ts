import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { TreeComponent } from './tree/tree.component';
import { CreateJsonComponent } from './tree/create-json/create-json.component';
import { TabFileComponent } from './tree/known-nav/known-nav.component';
import { NewNettreeComponent } from './tree/new-nettree/new-nettree.component';
import { NettreeComponent } from './tree/common/nettree/nettree.component';

const routes: Routes = [
  {
    path: '', redirectTo: '/home', pathMatch: 'full'
  },
  {
    path: 'home', pathMatch: 'full', component: TreeComponent
  },
  {
    path: 'createJson', component: CreateJsonComponent
  },
  {
    path: 'knowNav', component: TabFileComponent
  },
  {
    path: 'newNettree', component: NewNettreeComponent
  },
  {
    path: 'nettree', component: NettreeComponent
  }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
