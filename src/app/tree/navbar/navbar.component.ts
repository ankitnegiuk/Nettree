import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { Location } from '@angular/common';
import { DataserviceService } from 'src/app/shared/dataservice.service';
import Swal from 'sweetalert2'
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';

@Component({
  selector: 'navbar',
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.scss']
})

export class NavbarComponent implements OnInit {
  @ViewChild('fileInput', { static: false }) fileInput: ElementRef;

  // Function to open the file input dialog
  openFileInput() {
    this.fileInput.nativeElement.click();
  }

  showNavLinks: boolean = true;
  networkFlowData: any = [];
  currentUrl: any;

  // add json file
  selectedFile: File | null = null;
  fileContent: any = null;
  fileName: any;
  data: any;
  uploadCustom: boolean = false;

  networkFlow: any = "";
  exampleFile: any;
  showDownloadBtn: any;

  netData: any;
  linkData: any;
  nodeData: any;
  currentUnetnProps: any = [];

  netNodeLinkKnownAs: any = [];

  examplesListData: any = [];

  assetsFileList: any = [];

  constructor(
    private dataService: DataserviceService,
    private location: Location,
    private http: HttpClient,
    private router: Router
  ) {

    // getting assets files names
    this.getAllAssetFiles();

    // getting examples name with their link
    this.getExamplesList();

    this.dataService.getUrl().subscribe((res: any) => {
      this.currentUrl = res;
    })
    // we are using local storage because we want to solve refresh issue in create json
    var show = localStorage.getItem("showDownload");
    if (show == "true") {
      this.showDownloadBtn = true;
    } else {
      this.showDownloadBtn = false;
    }
  }

  ngOnInit(): void {
    this.networkFlowData = [];
    // sending data from createJson -> networkflow (Note:this function call when we select json from dropdown)
    this.dataService.getData().subscribe(data => {
      if (data) {
        this.networkFlowData = data;
      } else if (data == undefined) {
        this.networkFlowData = [];
      }
    });

    // get focus name (startPoint) from home
    this.dataService.getFocus().subscribe((res: any) => {
      res?.data?.netprops?.map((x: any) => {
        if (x.NodeKnownAs) {
          this.nodeData = x.NodeKnownAs;
        }
        if (x.LinkKnownAs) {
          this.linkData = x.LinkKnownAs;
        }
        if (x.NetworkKnownAs) {
          this.netData = x.NetworkKnownAs;
        }
      });
    })

    // getting current page url
    this.currentUrl = this.location.path();

    // getting netProps from home page or current unet file
    this.getnPropsFromFile();

  }

  closeNav() {
    // closing navbar when small screen is 822 or less than 822
    const screenWidth = window.innerWidth;
    if (screenWidth <= 822) {
      this.showNavLinks = !this.showNavLinks;
    }
  }

  sendTemplate(data: any) {
    // sending data to tree component
    this.dataService.sendTemplate(data);
  }

  addJson(event: any): void {
    this.fileName = event?.target?.files[0]?.name;
    var extension = this.fileName.split('.').pop();
    if (extension == 'txt' || extension == 'json' || extension == 'unet') {
      this.selectedFile = event.target.files[0];
      const reader = new FileReader();
      reader.onload = (e) => {
        this.data = [];
        this.data = JSON.parse(reader.result as string);
        this.networkFlow = this.data?.network?.networkFlow;
        var obj: any = {
          fileName: this.fileName,
          data: this.data
        }
          ;
        var currentUrl: any = this.location.path();
        if (currentUrl != "/home") {
          localStorage.setItem("showCustomJson", "true");
          this.dataService.transferJson(obj)
          this.dataService.transferJson2('')
        } else {
          localStorage.removeItem("showCustomJson");
          this.dataService.transferJson('')
          this.dataService.transferJson2(obj)
        }
        // sending json file data to home component to display
        // this.dataService.sendJsonFile(obj);


        this.router.navigateByUrl("/home");
      };
      reader.readAsText(this.selectedFile);
    } else {
      this.fileName = '';
      Swal.fire({
        title: 'Error!',
        text: 'Please upload valid file',
        icon: 'error'
      })
    }
  }


  openExample(exampleName: any) {
    var currentUrl: any = this.location.path();
    if (currentUrl != "/home") {
      localStorage.setItem("showCustomJson", "true");
      this.exampleFile = exampleName;
      // this.dataService.sendExampleName(this.exampleFile);
      this.dataService.sendNewExample(this.exampleFile)
      localStorage.setItem("exampleFileName", this.exampleFile);
      this.showNettree();
      this.showMermaid();
      this.router.navigateByUrl("/home");
    } else {
      localStorage.removeItem("showCustomJson");
      this.exampleFile = exampleName;
      // this.dataService.sendExampleName(this.exampleFile);
      this.dataService.sendNewExample(this.exampleFile)
      localStorage.setItem("exampleFileName", this.exampleFile);
      this.showNettree();
      this.showMermaid();
      this.router.navigateByUrl("/home");
    }


  }

  // sending command to download unet file
  downloadUnet() {
    this.dataService.sendDownloadCmd(true);
  }

  setCurrentUrl(url: any) {
    this.currentUrl = url

    if (url == '/newNettree') {
      this.dataService.sendRefreshData('refresh')
    } else if (url == '/createJson') {
      this.dataService.sendDownloadCmd(true);
    }
  }

  // sending status true so that we can see nettree in home page when it is hidden
  showNettree() {
    this.dataService.sendNettreeStatus(true);
  }

  // sending status true so that we can see mermaid graph in home page when it is hidden
  showMermaid() {
    this.dataService.sendMermaidStatus(true);
  }

  // sending status true so that we can see json of current nettree in home page when it is hidden
  showJson() {
    this.dataService.sendJsonStatus(true);
  }

  getnPropsFromFile() {
    this.dataService.getnetProps().subscribe((res: any) => {
      this.currentUnetnProps = res;
      var obj: any = []
      // getting netKnownAs , nodeKnownAs and linkKnownAs
      this.currentUnetnProps?.map((x: any) => {
        if (x.NetworkKnownAs) {
          obj["NetworkKnownAs"] = x.NetworkKnownAs;
        }
        if (x.NodeKnownAs) {
          obj["NodeKnownAs"] = x.NodeKnownAs;
        }
        if (x.LinkKnownAs) {
          obj["LinkKnownAs"] = x.LinkKnownAs;
        }
      })
      this.netNodeLinkKnownAs = obj;
    })
  }

  getItemKeyValue(item: any): any {
    let key = Object.keys(item)[0]; // Get the key from the object
    let value = item[key];          // Get the corresponding value
    let obj = [];
    obj.push({ key: key, value: value });
    return obj
  }

  // sending command to add, edit and delete from navbar to new nettree component
  sendActionNettree(cmd: any) {
    this.dataService.sendActionToNetTree(cmd)
  }

  editProperty(item: any, action: any) {
    let key = Object.keys(item)[0]; // Get the key from the object
    let value = item[key];          // Get the corresponding value
    let obj = [];
    obj.push({ key: key, value: value, action: action });
    this.dataService.sendEditPropperty(obj);
  }

  sendDefaultViewToNewNettree(key: any, value: any) {
    if (key == "Default Alternate View") {
      this.dataService.sendDefaultView(value);
    }
  }

  getExamplesList() {
    this.http.get(`assets/examplesList.unet`).subscribe((data: any) => {
      this.examplesListData = data;
    })
  }

  getAllAssetFiles() {
    this.dataService.getAssetFiles().subscribe((res: any) => {
      if (res) {
        this.assetsFileList = res;
      }
    })
  }

  openAssetsFile(fileName: any) {
    var selectedFileLink: any;
    this.assetsFileList?.network?.nodes?.map((x: any) => {
      if (x.name == fileName) {
        var existingItemIndex = x?.nprops.findIndex((obj: any) => obj.hasOwnProperty("link"));
        if (existingItemIndex != -1) {
          // Get the key name using Object.keys() and assuming there's only one key in each object
          var key: any = Object.keys(x?.nprops[existingItemIndex]);
          var value: any = Object.values(x?.nprops[existingItemIndex]);
          key = key[0]
          value = value[0]
          selectedFileLink = value;
          // console.log(selectedFileLink)
          if (selectedFileLink) {
            this.http.get(selectedFileLink).subscribe((data: any) => {
              var obj: any = {
                fileName: fileName,
                data: data
              }
              var currentUrl: any = this.location.path();
              if (currentUrl != "/nettree") {
                this.dataService.sendAssetsJson1(obj)
                this.dataService.sendAssetsJson2('')
              } else {
                this.dataService.sendAssetsJson1('')
                this.dataService.sendAssetsJson2(obj)
              }
              this.router.navigateByUrl("/nettree");
            })
          }
        }
      }
    })
  }

  showKnownNav() {
    this.dataService.sendKnownNavStatus(true);
  }

}
