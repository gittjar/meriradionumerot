import { Component, OnInit } from '@angular/core';
import { Alus } from '../models/alusrekisteri';
import { AlusService } from '../alus.service';
import { OdataAlus } from '../models/odata.alus.model';
import { MatSnackBar } from '@angular/material/snack-bar';

type AlusSortMode = 'name' | 'length-desc' | 'length-asc';
type AlusLengthFilter = 'all' | 'long' | 'short';

@Component({
  selector: 'app-alusrekisteri',
  templateUrl: './alusrekisteri.component.html',
  styleUrls: ['./alusrekisteri.component.css']
})
export class AlusrekisteriComponent implements OnInit {
  term = '';
  alusList: Alus[] = [];
  filteredAlus: Alus[] = [];
  sortMode: AlusSortMode = 'name';
  selectedPort: string | null = null;
  lengthFilter: AlusLengthFilter = 'all';
  readonly quickPorts = ['Hamina', 'Helsinki', 'Oulu', 'Porvoo', 'Turku'];
  readonly itemsPerPage = 24;
  page = 1;
  isLoading = true;
  loadError = false;

  constructor(private alusService: AlusService, private _snackBar: MatSnackBar) {}

  ngOnInit(): void {
    this.getAllAlus();
  }

  getAllAlus(): void {
    this.alusService.getAlusList().subscribe({
      next: (data: OdataAlus) => {
        this.isLoading = false;
        if (data && Array.isArray(data.value)) {
          this.alusList = this.removeDuplicates(data.value);
          this.updateFilteredAlus();
          this._snackBar.open('Alusrekisteri ladattu paikallisesta aineistosta.', 'OK!', { duration: 3000, panelClass: ['green-snackbar'] });
        } else {
          this.loadError = true;
          console.error('Paikallisen alusrekisterin JSON-tiedoston rakenne ei ole kelvollinen:', data);
          this._snackBar.open('Alusrekisterin tiedoston lukeminen epäonnistui.', 'Sulje', { duration: 5000 });
        }
      },
      error: (error: unknown) => {
        this.isLoading = false;
        this.loadError = true;
        console.error('Paikallisen alusrekisterin lataaminen epäonnistui.', error);
        this._snackBar.open('Alusrekisterin lataaminen epäonnistui.', 'Sulje', { duration: 5000 });
      }
    });
  }

  removeDuplicates(alusList: Alus[]): Alus[] {
    const seen = new Set<number>();
    // Prefer records with Rakennusvuosi (omistajuustyyppi=3), then any
    const withDetails = alusList.filter(a => a.Rakennusvuosi !== null);
    const withoutDetails = alusList.filter(a => a.Rakennusvuosi === null);
    const result: Alus[] = [];
    for (const item of [...withDetails, ...withoutDetails]) {
      if (!seen.has(item.alus_id)) {
        seen.add(item.alus_id);
        result.push(item);
      }
    }
    return result;
  }

  trackByFn(index: number, item: Alus): number {
    return item.alus_id;
  }

  get hasActiveFilters(): boolean {
    return Boolean(this.term) || this.selectedPort !== null || this.lengthFilter !== 'all';
  }

  onSearchChange(term: string): void {
    this.term = term;
    this.refreshResults();
  }

  setSortMode(sortMode: AlusSortMode): void {
    this.sortMode = sortMode;
    this.refreshResults();
  }

  setPortFilter(port: string | null): void {
    this.selectedPort = port;
    this.refreshResults();
  }

  setLengthFilter(lengthFilter: AlusLengthFilter): void {
    this.lengthFilter = lengthFilter;
    this.refreshResults();
  }

  resetFilters(): void {
    this.term = '';
    this.selectedPort = null;
    this.lengthFilter = 'all';
    this.refreshResults();
  }

  private refreshResults(): void {
    this.page = 1;
    this.updateFilteredAlus();
  }

  private updateFilteredAlus(): void {
    const searchTerm = this.term.trim().toLocaleLowerCase('fi');
    const portFilter = this.selectedPort?.toLocaleLowerCase('fi');

    this.filteredAlus = this.alusList
      .filter(alus => {
        const matchesSearch = !searchTerm || Object.values(alus).some(value =>
          value !== null && String(value).toLocaleLowerCase('fi').includes(searchTerm)
        );
        const matchesPort = !portFilter
          || (alus.aluksen_satamapaikka || '').toLocaleLowerCase('fi').includes(portFilter);
        const matchesLength = this.lengthFilter === 'all'
          || (this.lengthFilter === 'long' && alus.Pituus !== null && alus.Pituus > 150)
          || (this.lengthFilter === 'short' && alus.Pituus !== null && alus.Pituus <= 10);

        return matchesSearch && matchesPort && matchesLength;
      })
      .sort((first, second) => this.compareAlus(first, second));
  }

  private compareAlus(first: Alus, second: Alus): number {
    const nameOrder = first.nimi.localeCompare(second.nimi, 'fi');
    if (this.sortMode === 'name') {
      return nameOrder;
    }

    if (first.Pituus === null) {
      return second.Pituus === null ? nameOrder : 1;
    }
    if (second.Pituus === null) {
      return -1;
    }

    const lengthOrder = first.Pituus - second.Pituus;
    return (this.sortMode === 'length-desc' ? -lengthOrder : lengthOrder) || nameOrder;
  }
}