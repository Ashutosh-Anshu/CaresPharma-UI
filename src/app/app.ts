import { Component, signal } from '@angular/core';
import { PrimeModule } from './shared/prime/prime-module';

@Component({
  selector: 'app-root',
  imports: [PrimeModule],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  protected readonly title = signal('medicare');
}
