import { NgModule, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { HttpClientModule, HttpClient } from '@angular/common/http';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MaterialModule } from './material/material.module';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';

import { TreeComponent } from './tree/tree.component';
import { AddlinksDialogComponent } from './tree/addlinks-dialog/addlinks-dialog.component';
import { MatMenuModule } from '@angular/material/menu';
import { AddDataComponent } from './tree/add-data/add-data.component';
import { NavbarComponent } from './tree/navbar/navbar.component';
import { CreateJsonComponent } from './tree/create-json/create-json.component';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatFormFieldModule } from '@angular/material/form-field';
import { TabFileComponent } from './tree/known-nav/known-nav.component';
import { NewNettreeComponent } from './tree/new-nettree/new-nettree.component';
import { AddNodeComponent } from './tree/common/add-node/add-node.component';
import { NetworkPropsComponent } from './tree/common/network-props/network-props.component';
import { NettreeComponent } from './tree/common/nettree/nettree.component';
import { KnownNavViewComponent } from './tree/common/known-nav-view/known-nav-view.component';
import { UnetViewComponent } from './tree/common/unet-view/unet-view.component';
import { MermaidViewComponent } from './tree/common/mermaid-view/mermaid-view.component';




@NgModule({
  declarations: [
    AppComponent,
    TreeComponent,
    AddlinksDialogComponent,
    AddDataComponent,
    NavbarComponent,
    CreateJsonComponent,
    TabFileComponent,
    NewNettreeComponent,
    AddNodeComponent,
    NetworkPropsComponent,
    NettreeComponent,
    KnownNavViewComponent,
    UnetViewComponent,
    MermaidViewComponent
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    HttpClientModule,
    FormsModule,
    BrowserAnimationsModule,
    MaterialModule,
    ReactiveFormsModule,
    MatMenuModule,
    MatInputModule,
    MatFormFieldModule,
    MatSelectModule,
    MatExpansionModule
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule { }
