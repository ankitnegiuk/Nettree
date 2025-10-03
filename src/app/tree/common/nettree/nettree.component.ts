import { Component } from '@angular/core';
import { Subject, take, takeUntil } from 'rxjs';
import { DataserviceService } from 'src/app/shared/dataservice.service';
import { Location } from '@angular/common';
@Component({
  selector: 'app-nettree',
  templateUrl: './nettree.component.html',
  styleUrls: ['./nettree.component.scss']
})
export class NettreeComponent {

  private ngUnsubscribe = new Subject<void>();

  templateFileName: any = "";
  nodes: any = []
  links: any = []
  json: any = {
    "network": {}
  };

  unetJson: any = []

  // dynamic network key's
  networkName: any = "";
  currentUrl: any = "";
  tempSpec: any = '';
  networkFlow: any = '';
  tempFiles: any = [];
  tempSpecData: any = [];
  lineSpecData: any = [];
  lineSpec: any = "";
  networkFlowData: any = [];
  tempFileData: any = [];
  mandatoryNetProps: any = [];

  superArray: any = []
  mainUpperLower: any = []

  showNetworkFile: boolean = false;
  showMermaid: boolean = false;
  showKnownNav: boolean = false;
  showUnet: boolean = false;
  unetArray: any = [];


  oldlinks: any = []
  fileName: any = "";
  data: any = [];
  constructor(
    private dataService: DataserviceService,
    private location: Location
  ) {

  }

  ngOnInit(): void {

    this.getCurrentUrl();

    // getting custom json file from navbar only when this component is not opened
    this.dataService.assetsjsndata1.pipe(
      take(1)
    ).subscribe((res: any) => {
      if (res) {
        this.fileName = res?.fileName;
        this.data = [];
        this.data = res?.data;
        this.displayNettree(this.data)
      }
    })

    // getting custom json file from navbar only when this component is already opened
    this.dataService.assetsjsndata2
      .pipe(takeUntil(this.ngUnsubscribe))
      .subscribe((res: any) => {
        if (res) {
          // console.log(res)
          this.fileName = res?.fileName;
          this.data = [];
          this.data = res?.data;

          this.displayNettree(this.data)
        }
      });


  }

  // get key and value 
  getItemKeyValue(item: any) {
    let key = Object.keys(item)[0]; // Get the key from the object
    let value = item[key];          // Get the corresponding value
    let obj = [];
    obj.push({ key: key, value: value });
    return obj
  }

  displayNettree(json: any) {
    this.json = []
    this.json = json;
    this.oldlinks = this.json?.network?.links;
    this.sendNetworkPropsToNavbar();
    if (this.currentUrl == '/nettree') {
      this.getKnownNavStatus();
      this.getJsonViewStatus();
      this.getMermaidViewStatus();
    }


    // checking if we have network name or not
    if (this.json?.network?.name && this.json?.network?.name?.length) {
      this.networkName = this.json?.network?.name;
    }

    // checking if we have networkFlow in netprops of file or not
    var networkFlowIndex: any = this.json?.network?.netprops?.findIndex((obj: any) => obj.hasOwnProperty("networkFlow"));
    if (networkFlowIndex != -1) {
      // Get the key name using Object.keys() and assuming there's only one key in each object
      var key: any = Object.keys(this.json?.network?.netprops[networkFlowIndex]);
      var value: any = Object.values(this.json?.network?.netprops[networkFlowIndex]);
      key = key[0]
      value = value[0]
      this.networkFlow = value;
    }

    // checking if we have tempSpec in netprops of file or not
    var tempSpecIndex = this.json?.network?.netprops?.findIndex((obj: any) => obj.hasOwnProperty("tempSpec"));
    if (tempSpecIndex != -1) {
      // Get the key name using Object.keys() and assuming there's only one key in each object
      var key: any = Object.keys(this.json?.network?.netprops[tempSpecIndex]);
      var value: any = Object.values(this.json?.network?.netprops[tempSpecIndex]);
      key = key[0]
      value = value[0]
      this.tempSpec = value;
    }
  }

  // sending network props of current opened file to navbar to display in navbar eg: NetworkKnownAs , NodeKnownAs and LinkKnownAs
  sendNetworkPropsToNavbar() {
    var obj = {
      data: this.data.network,
    }
    this.dataService.sendFocus(obj)
  }

  getKnownNavStatus() {
    this.unetJson = this.data
    // if showKnownNav is already opened or true else get cmd from nav
    if (this.showKnownNav) {
      this.unetJson = [];
      this.unetJson = this.json.network;

      if (this.showKnownNav == true) {
        this.dataService.sendDataViewToKnownNav(this.unetJson);
        this.showNetworkFile = false;
        this.showMermaid = false;
        this.showUnet = false;
      }
    } else {
      this.dataService.getKnownNavStatus().subscribe((res: any) => {
        this.showKnownNav = res;
        this.unetJson = [];
        this.unetJson = this.json.network;

        if (this.showKnownNav == true) {
          this.dataService.sendDataViewToKnownNav(this.unetJson);
          this.showNetworkFile = false;
          this.showMermaid = false;
          this.showUnet = false;
        }
      });
    }
  }

  closeKnownNav() {
    this.showKnownNav = false;
  }

  closeUnet() {
    this.showUnet = false;
  }

  getJsonViewStatus() {
    // if showUnet is already opened or true else get cmd from nav
    if (this.showUnet) {
      this.unetJson = this.json;
      this.dataService.sendUnetData(this.unetJson)
    } else {
      this.dataService.getJsonStatus().subscribe((res: any) => {
        this.showUnet = res;
        this.unetJson = this.json;
        if (this.showUnet == true) {
          this.dataService.sendUnetData(this.unetJson)
          this.showNetworkFile = false;
          this.showMermaid = false;
          this.showKnownNav = false;
        }
      })
    }
  }

  getMermaidViewStatus() {

    // if showUnet is already opened or true else get cmd from nav
    if (this.showMermaid) {
      this.unetJson = this.json;
      this.dataService.sendMermaidData(this.unetJson)
    } else {
      this.dataService.getMermaidStatus().subscribe((res: any) => {
        this.showMermaid = res;
        this.unetJson = this.json;
        if (this.showMermaid == true) {
          this.showUnet = false;
          this.showKnownNav = false;
          this.dataService.sendMermaidData(this.unetJson)
        }
      })
    }
  }

  getCurrentUrl() {
    this.currentUrl = this.location.path()
  }

  closeMermaid() {
    this.showMermaid = false;
  }

}
