import { Component, Input, Output, EventEmitter, ChangeDetectionStrategy } from '@angular/core';
import { ColDef, GridApi, GridReadyEvent } from 'ag-grid-community';
import { Task } from '../../models/task.model'; // Assuming path is correct
import { EditButtonRenderer } from '../edit-button/edit-button.component';

@Component({
  selector: 'app-task-grid',
  templateUrl: './task-grid.component.html',
  styleUrls: ['./task-grid.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush // Optimized for performance
})
export class TaskGridComponent {
  @Input() tasks: Task[] | null = [];
  @Output() openTask = new EventEmitter<Task>();

  private gridApi!: GridApi;

  // AG Grid Column Definitions
  public columnDefs: ColDef[] = [
    { headerName: 'ID', field: 'id', width: 100, sortable: true, filter: 'agNumberColumnFilter' },
    { headerName: 'Subject', field: 'subject', flex: 2, wrapText: true, autoHeight: true, filter: 'agTextColumnFilter' },
    { headerName: 'Status', field: 'status', width: 150, filter: true },
    { headerName: 'Priority', field: 'priority', width: 120, filter: true },
    { headerName: 'Developer', field: 'developer', sortable: true, filter: true },
    { headerName: 'Due Date', field: 'dueDate', sortable: true, filter: 'agDateColumnFilter' },
    {
      headerName: 'Actions',
      width: 120,
      cellRenderer: 'editButtonRenderer',
      cellRendererParams: {
        onClick: this.onEditClick.bind(this)
      },
      suppressMenu: true,
      sortable: false,
      filter: false
    }
  ];
  
  public defaultColDef: ColDef = {
    resizable: true,
  };

  // AG Grid requires custom components to be registered
  // public frameworkComponents = {
  //   editButtonRenderer: EditButtonRenderer
  // };

  onGridReady(params: GridReadyEvent): void {
    this.gridApi = params.api;
    this.gridApi.sizeColumnsToFit();
  }

  onEditClick(task: Task): void {
    this.openTask.emit(task);
  }
}
