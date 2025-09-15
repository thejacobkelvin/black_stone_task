import { Component } from '@angular/core';

@Component({
  selector: 'app-edit-button',
  templateUrl: './edit-button.component.html',
  styleUrls: ['./edit-button.component.scss']
})

  export class EditButtonRenderer {
    private params: any;
  
    agInit(params: any): void {
      this.params = params;
    }
  
    onClick(event: any): void {
      this.params.onClick(this.params.data);
    }
  }

