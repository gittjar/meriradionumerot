import { Component, OnInit } from '@angular/core';
import { MeriradionumeroService } from '../meriradionumero.service';
import { Meriradionumerot } from '../models/shipsignalnumber';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-meriradionumero',
  templateUrl: './meriradionumero.component.html',
  styleUrls: ['./meriradionumero.component.css']
})
export class MeriradionumeroComponent implements OnInit {

  listMeriradionumerot: Meriradionumerot[] = [];

  constructor(private hpservice: MeriradionumeroService, private _snackBar: MatSnackBar) {}

  ngOnInit(): void {
    this.getAllMeriradioList();
  }

  getAllMeriradioList() {
    this.hpservice.getMeriradioList().subscribe({
      next: (data: Meriradionumerot[]) => {
        this.listMeriradionumerot = [...data].sort(
          (first, second) => Number(!first.MMSINumber) - Number(!second.MMSINumber)
        );
        this._snackBar.open('Paikallinen laivaluettelo ladattu!', 'OK!', { duration: 3000, panelClass: ['green-snackbar'] });
      },
      error: (error: unknown) => {
        console.error('Paikallisen laivaluettelon lataaminen epäonnistui.', error);
        this._snackBar.open('Paikallisen laivaluettelon lataaminen epäonnistui.', 'OK!', { duration: 5000 });
      }
    });
  }
}


