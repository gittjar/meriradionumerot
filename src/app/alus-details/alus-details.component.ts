import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Alus } from '../models/alusrekisteri';
import { AlusService } from '../alus.service';
import { Location } from '@angular/common';
import { DatePipe } from '@angular/common'; // Import DatePipe

@Component({
  selector: 'app-alus-details',
  templateUrl: './alus-details.component.html',
  styleUrls: ['./alus-details.component.css'],
  providers: [DatePipe] // Add DatePipe to providers
})
export class AlusDetailsComponent implements OnInit {

  alus: Alus | undefined;
  alusdetails: any;
  pageTitle = 'Aluksen lisätiedot';
  currentIndex: number = 0; // initialize it to 0
  isLoading = true;
  loadError = false;

  constructor(
    private router: Router,
    private activatedreitti: ActivatedRoute,
    private location: Location,
    private alusService: AlusService,
    private datePipe: DatePipe // Inject DatePipe
  ) {}

  ngOnInit() {
    const id = Number(this.activatedreitti.snapshot.paramMap.get('id'));
    if (id > 0) {
      this.getAlusDetails(id);
    } else {
      this.isLoading = false;
      this.loadError = true;
      console.error('Aluksen ID puuttuu tai on virheellinen reitissä.');
    }
  }

  getAlusDetails(ID: number): void {
    this.isLoading = true;
    this.loadError = false;
    this.alusdetails = undefined;
    this.alus = undefined;
    this.alusService.getAlusDetails(ID).subscribe({
      next: (data: Alus) => {
        this.isLoading = false;
        this.alusdetails = data;
        this.alus = data;
      },
      error: (error: unknown) => {
        this.isLoading = false;
        this.loadError = true;
        console.error('Aluksen tietojen haku paikallisesta rekisteristä epäonnistui.', error);
      }
    });
  }

  // +1 
  goNext(): void {
    const id = Number(this.activatedreitti.snapshot.paramMap.get('id'));
    if (id) {
      const nextId = id + 1; 
      this.router.navigate(['/alus-details/', nextId]).then(() => {
        this.getAlusDetails(nextId);
      });
    }
  }

  // -1
  goPrevious(): void {
    const id = Number(this.activatedreitti.snapshot.paramMap.get('id'));
    if (id > 1) {  
      const prevId = id - 1; 
      this.router.navigate(['/alus-details/', prevId]).then(() => {
        this.getAlusDetails(prevId);
      });
    }
  }

  // goback napin metodi kyseessa
  goBack(): void {
    this.router.navigate(['/alusrekisteri/']);
  }

  // Method to format date
  get currentId(): number {
    return Number(this.activatedreitti.snapshot.paramMap.get('id')) || 0;
  }

  formatDate(date: string | null): string | null {
    return this.datePipe.transform(date, 'yyyy');
  }
}