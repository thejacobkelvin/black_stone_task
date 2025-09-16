import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { AgGridModule } from 'ag-grid-angular';
// Angular Material imports
  import { MatToolbarModule } from '@angular/material/toolbar';
  import { MatCardModule } from '@angular/material/card';
  import { MatTableModule } from '@angular/material/table';
  import { MatButtonModule } from '@angular/material/button';
  import { MatIconModule } from '@angular/material/icon';
  import { MatDialogModule } from '@angular/material/dialog';
  import { MatFormFieldModule } from '@angular/material/form-field';
  import { MatInputModule } from '@angular/material/input';
  import { MatSelectModule } from '@angular/material/select';
  import { MatDatepickerModule } from '@angular/material/datepicker';
  import { MatNativeDateModule } from '@angular/material/core';
  import { MatChipsModule } from '@angular/material/chips';
  import { MatBadgeModule } from '@angular/material/badge';
  import { MatMenuModule } from '@angular/material/menu';
  import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
  import { MatSortModule } from '@angular/material/sort';
  import { MatPaginatorModule } from '@angular/material/paginator';
  import { MatTooltipModule } from '@angular/material/tooltip';
  import { MatDividerModule } from '@angular/material/divider';
  import { MatCheckboxModule } from '@angular/material/checkbox';
  import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatExpansionModule } from '@angular/material/expansion';



import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { LoginComponent } from './components/login/login.component';
import { DashboardViewComponent } from './components/dashboard-view/dashboard-view.component';
import { TaskCardComponent } from './components/task-card/task-card.component';
import { TaskGridComponent } from './components/task-grid/task-grid.component';
import { TaskDetailModalComponent } from './components/task-detail-modal/task-detail-modal.component';
import {  EditButtonRenderer } from './components/edit-button/edit-button.component';

@NgModule({
  declarations: [
    AppComponent,
    LoginComponent,
    DashboardViewComponent,
    TaskCardComponent,
    TaskGridComponent,
    TaskDetailModalComponent,
    EditButtonRenderer
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    BrowserAnimationsModule,
    ReactiveFormsModule,
    FormsModule,
    MatToolbarModule,
    MatCardModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatChipsModule,
    MatBadgeModule,
    MatMenuModule,
    MatProgressSpinnerModule,
    MatSortModule,
    MatPaginatorModule,
    MatTooltipModule,   
    MatDividerModule,
    MatCheckboxModule ,
    AgGridModule,
    MatProgressBarModule,
    MatExpansionModule,
  ],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule { }