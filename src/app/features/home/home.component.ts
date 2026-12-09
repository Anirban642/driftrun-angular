import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HomeHeroComponent } from './sections/home-hero.component';
import { HomeCatalogComponent } from './sections/home-catalog.component';
import { HomeLookbookComponent } from './sections/home-lookbook.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [HomeHeroComponent, HomeCatalogComponent, HomeLookbookComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-home-hero />
    <app-home-catalog />
    <app-home-lookbook />
  `,
})
export class HomeComponent {}
