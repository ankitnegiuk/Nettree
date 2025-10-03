import { Component } from '@angular/core';
import { DataserviceService } from 'src/app/shared/dataservice.service';

@Component({
  selector: 'app-known-nav-view',
  templateUrl: './known-nav-view.component.html',
  styleUrls: ['./known-nav-view.component.scss']
})
export class KnownNavViewComponent {

  networkFlow: "";
  networkFlowData: any = [];
  lineSpec: "";
  lineSpecData: any = [];
  tempSpec: "";
  tempSpecData: any = [];
  nodesData: { name: any, nprops: any[], showNpropsList: boolean, link: any[] }[] = [];
  data: any = []

  constructor(
    private dataservice: DataserviceService
  ) { }

  ngOnInit() {
    this.getDataFromOtherComponents();
  }

  getItemKeyValue(item: any): any {
    let key = Object.keys(item)[0]; // Get the key from the object
    let value = item[key];          // Get the corresponding value
    let obj = [];
    obj.push({ key: key, value: value });
    return obj
  }

  getDataFromOtherComponents() {
    this.dataservice.getDataViewToKnownNav().subscribe((result: any) => {
      this.data = [];
      this.nodesData = [];
      this.data = result;
      this.data?.netprops?.map((res: any) => {
        // Get the key name using Object.keys() and assuming there's only one key in each object
        var key: any = Object.keys(res);
        var value: any = Object.values(res);
        key = key[0]
        value = value[0]
        if (key == "networkFlow") {
          this.networkFlow = value;
        }
        else if (key == "lineSpec") {
          this.lineSpec = value;
        }
        else if (key == "tempSpec") {
          this.tempSpec = value;
        }
      })

      this.data?.nodes?.map((x: any) => {
        var obj: any = {
          name: x.name,
          nprops: x.nprops,
          showNpropsList: false,
          link: []
        }
        this.nodesData.push(obj)
        this.setLinkToDisplay(x.name);
      })

    })
  }

  toggleNpropsList(node: any) {
    node.showNpropsList = !node.showNpropsList;
  }

  // settimg links to display into dropdown
  setLinkToDisplay(nodename: any) {
    var obj: any;
    this.data.links.map((x: any) => {
      obj = {
        from: x.leftnode,
        to: x.rightnode,
        arrow: "->"
      }

      if (nodename == x.leftnode) {
        this.nodesData.find((x: any) => {
          if (x.name == nodename) {
            x.link.push(obj)
          }
        })
      }

    })

  }

}
