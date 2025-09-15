import { Component, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-task-card',
  templateUrl: './task-card.component.html',
  styleUrls: ['./task-card.component.scss']
})
export class TaskCardComponent {
  // --- Inputs to receive data from the parent component ---
  @Input() title: string = 'No Title';
  @Input() count: number = 0;
  @Input() color: string = '#ccc';
  @Input() icon: string = 'help_outline';
  @Input() trend: number = 0;
  @Input() description: string = 'No description available.';

  // --- Output to send an event to the parent component ---
  @Output() cardClick = new EventEmitter<void>();

  /**
   * Emits the cardClick event when the card is clicked.
   */
  onCardClicked(): void {
    this.cardClick.emit();
  }
}