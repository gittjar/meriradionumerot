import { Component, Input } from '@angular/core';
import { Meriradionumerot } from '../models/shipsignalnumber';

@Component({
  selector: 'app-meriradio-item',
  templateUrl: './meriradio-item.component.html',
  styleUrls: ['./meriradio-item.component.css']
})
export class MeriradioItemComponent {

  @Input() listMeriradionumerot: Meriradionumerot[] = [];
  currentPage = 1;
  term = '';
}
