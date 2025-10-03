import { Component, OnInit } from '@angular/core';
import { Subject, take, takeUntil } from 'rxjs';
import { DataserviceService } from 'src/app/shared/dataservice.service';

@Component({
  selector: 'app-unet-view',
  templateUrl: './unet-view.component.html',
  styleUrls: ['./unet-view.component.scss']
})
export class UnetViewComponent implements OnInit {

  unetData: any = [];

  constructor(
    private dataService: DataserviceService,

  ) {

  }

  ngOnInit(): void {

    this.sendUnetDataFromOtherComponent();

  }


  sendUnetDataFromOtherComponent() {
    this.dataService.getUnetData().subscribe((res: any) => {
      this.unetData = res;
    })
  }

}
