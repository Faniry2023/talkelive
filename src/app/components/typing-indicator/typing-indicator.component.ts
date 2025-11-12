import { Component } from '@angular/core';

@Component({
  selector: 'app-typing-indicator',
  imports: [],
  template: `
    <div class="flex items-center space-x-2">
      <span class="blocl text-sm text-gray-600">écrire...</span>
      <div class="flex space-x-1.5">
        <div class="w-[5px] h-[5px] bg-gray-400 rounded-full animate-pulse"></div>
        <div class="w-[5px] h-[5px] bg-gray-600 rounded-full animate-pulse"></div>
        <div class="w-[5px] h-[5px] bg-gray-800 rounded-full animate-pulse"></div>
      </div>
    </div>
  `,
  styles: ``
})
export class TypingIndicatorComponent {

}
