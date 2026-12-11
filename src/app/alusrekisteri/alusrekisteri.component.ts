import { Component, OnInit } from '@angular/core';
import { Alus } from '../models/alusrekisteri';
import { AlusService } from '../alus.service';
import { OdataAlus } from '../models/odata.alus.model';
import { MatSnackBar } from '@angular/material/snack-bar';

type AlusSortMode = 'name' | 'length-desc' | 'length-asc' | 'year-asc' | 'year-desc';
type AlusLengthFilter = 'all' | 'long' | 'short';

interface TopShipyard {
  name: string;
  count: number;
  percent: number;
}

interface BuildDecade {
  startYear: number;
  count: number;
}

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
  selectedShipyard: string | null = null;
  lengthFilter: AlusLengthFilter = 'all';
  selectedDecades: number[] = [];
  availableDecades: BuildDecade[] = [];
  topShipyards: TopShipyard[] = [];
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
          this.updateAvailableDecades();
          this.updateTopShipyards();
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
    return Boolean(this.term)
      || this.selectedPort !== null
      || this.selectedShipyard !== null
      || this.lengthFilter !== 'all'
      || this.selectedDecades.length > 0
      || this.sortMode !== 'name';
  }

  get decadeSelectionLabel(): string {
    if (this.selectedDecades.length === 0) {
      return 'Kaikki vuosikymmenet';
    }
    if (this.selectedDecades.length === 1) {
      return `${this.selectedDecades[0]}-luku`;
    }
    return `${this.selectedDecades.length} vuosikymmentä valittuna`;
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

  setShipyardFilter(shipyard: string): void {
    this.selectedShipyard = shipyard;
    this.refreshResults();
  }

  setLengthFilter(lengthFilter: AlusLengthFilter): void {
    this.lengthFilter = lengthFilter;
    this.refreshResults();
  }

  toggleDecade(decade: number, event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    this.selectedDecades = checked
      ? [...this.selectedDecades, decade].sort((first, second) => first - second)
      : this.selectedDecades.filter(selected => selected !== decade);
    this.refreshResults();
  }

  resetFilters(): void {
    this.term = '';
    this.selectedPort = null;
    this.selectedShipyard = null;
    this.lengthFilter = 'all';
    this.selectedDecades = [];
    this.sortMode = 'name';
    this.refreshResults();
  }

  private refreshResults(): void {
    this.page = 1;
    this.updateFilteredAlus();
  }

  private updateFilteredAlus(): void {
    const searchTerm = this.term.trim().toLocaleLowerCase('fi');
    const portFilter = this.selectedPort?.toLocaleLowerCase('fi');
    const shipyardFilter = this.selectedShipyard?.toLocaleLowerCase('fi');

    const results = this.alusList
      .filter(alus => {
        const buildYear = this.getBuildYear(alus.Rakennusvuosi);
        const matchesSearch = !searchTerm || Object.values(alus).some(value =>
          value !== null && String(value).toLocaleLowerCase('fi').includes(searchTerm)
        );
        const matchesPort = !portFilter
          || (alus.aluksen_satamapaikka || '').toLocaleLowerCase('fi').includes(portFilter);
        const matchesShipyard = !shipyardFilter
          || (alus.Rakennuspaikka || '').trim().toLocaleLowerCase('fi') === shipyardFilter;
        const matchesLength = this.lengthFilter === 'all'
          || (this.lengthFilter === 'long' && alus.Pituus !== null && alus.Pituus > 150)
          || (this.lengthFilter === 'short' && alus.Pituus !== null && alus.Pituus <= 10);
        const decade = buildYear === null ? null : Math.floor(buildYear / 10) * 10;
        const matchesDecade = this.selectedDecades.length === 0
          || (buildYear !== null
            && decade !== null
            && this.selectedDecades.includes(decade));

        return matchesSearch && matchesPort && matchesShipyard && matchesLength && matchesDecade;
      })
      .sort((first, second) => this.compareAlus(first, second));

    this.filteredAlus = this.sortMode === 'year-asc' || this.sortMode === 'year-desc'
      ? results.slice(0, 10)
      : results;
  }

  private compareAlus(first: Alus, second: Alus): number {
    const nameOrder = first.nimi.localeCompare(second.nimi, 'fi');
    if (this.sortMode === 'name') {
      return nameOrder;
    }

    if (this.sortMode === 'year-asc' || this.sortMode === 'year-desc') {
      const firstBuildDate = this.getBuildTimestamp(first.Rakennusvuosi);
      const secondBuildDate = this.getBuildTimestamp(second.Rakennusvuosi);
      if (firstBuildDate === null) {
        return secondBuildDate === null ? nameOrder : 1;
      }
      if (secondBuildDate === null) {
        return -1;
      }
      const dateOrder = firstBuildDate - secondBuildDate;
      return (this.sortMode === 'year-desc' ? -dateOrder : dateOrder) || nameOrder;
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

  private getBuildYear(value: string | null): number | null {
    if (!value) {
      return null;
    }
    const year = Number(value.slice(0, 4));
    return Number.isInteger(year) && year >= 1800 && year <= new Date().getFullYear() + 1
      ? year
      : null;
  }

  private getBuildTimestamp(value: string | null): number | null {
    if (!value) {
      return null;
    }
    const timestamp = Date.parse(value);
    return Number.isNaN(timestamp) ? null : timestamp;
  }

  private updateTopShipyards(): void {
    const counts = new Map<string, number>();
    for (const alus of this.alusList) {
      const name = alus.Rakennuspaikka?.trim();
      if (name) {
        counts.set(name, (counts.get(name) || 0) + 1);
      }
    }

    const highestCount = Math.max(...counts.values());
    this.topShipyards = Array.from(counts, ([name, count]) => ({ name, count }))
      .sort((first, second) => second.count - first.count || first.name.localeCompare(second.name, 'fi'))
      .slice(0, 10)
      .map(place => ({
        ...place,
        percent: Math.round((place.count / highestCount) * 100)
      }));
  }

  private updateAvailableDecades(): void {
    const counts = new Map<number, number>();
    for (const alus of this.alusList) {
      const year = this.getBuildYear(alus.Rakennusvuosi);
      if (year !== null) {
        const decade = Math.floor(year / 10) * 10;
        counts.set(decade, (counts.get(decade) || 0) + 1);
      }
    }

    this.availableDecades = Array.from(counts, ([startYear, count]) => ({ startYear, count }))
      .sort((first, second) => first.startYear - second.startYear);
  }
}