import { Component, OnInit, ViewChild, ElementRef, OnDestroy } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import mermaid from 'mermaid';
import { MatDialog } from '@angular/material/dialog';
import Swal from 'sweetalert2'
import { DataserviceService } from '../shared/dataservice.service';
import { Location } from '@angular/common';
import { take, takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { MatMenuTrigger } from '@angular/material/menu';


@Component({
  selector: 'app-tree',
  templateUrl: './tree.component.html',
  styleUrls: ['./tree.component.scss']
})
export class TreeComponent implements OnInit, OnDestroy {
  @ViewChild(MatMenuTrigger) menuTrigger: MatMenuTrigger;
  @ViewChild("mermaid", { static: true }) mermaid: ElementRef;

  private ngUnsubscribe = new Subject<void>();
  data: any
  network: any
  nodes: any
  links: any
  oldlinks: any
  treeArr: any = []
  maxLink: any
  upperArr: any[] = [];
  lowerArr: any[] = [];
  unLinkedNodes: any = [];

  linknames: any = []

  layer: any = []
  nextlayer: any = []
  maxLoop: any = 0

  // default example set 
  exampleLink: any = "assets/examples/socialnet.json";
  type: any = 'socialnet'
  // type:any = 'carboncycle' 
  // type:any = 'nettree'
  // type: any = 'kennedyfamily'

  flowChart: any = [];

  jsonArr: any = {
    data: [], // Start with an empty array, explicitly typed
    shapes: [],
    position: 'TB'
  }

  stringFlowChart: any = "";
  config: any = { startOnLoad: false };
  loading: boolean = true
  id: any = 0

  // add json file
  selectedFile: File | null = null;
  fileContent: any = null;
  fileName: any;

  startpoint = ``

  // checking template
  templateFileData: any = [];
  templateName: any;
  // template selected
  templateSelected: boolean = false;

  networkFlow: any = "";
  networkFlowData: any = "";
  showDataFile: any;

  showNettree: any = true;
  showMermaid: any = true;
  showUnet: any = false;
  showKnownNav: any = false;

  unetJson: any;

  showDialog: boolean = false;

  constructor(
    private http: HttpClient,
    public dialog: MatDialog,
    private dataService: DataserviceService,
    private location: Location,

  ) {
    // getting example file name and opening from examples
    // this.dataService.getExampleName().subscribe((res: any) => {
    this.dataService.exampledata$.subscribe((res: any) => {
      if (res) {
        this.type = res;
        var examplesListData: any = []
        // get example link with the help of name
        this.http.get(`assets/examplesList.unet`).subscribe((data: any) => {
          examplesListData = data;
          var selectedExample = examplesListData.network.nodes.find((x: any) => x.name == this.type);
          var link = selectedExample.nprops.find((obj: any) => obj.hasOwnProperty('link'))
          // Get the key name using Object.keys() and assuming there's only one key in each object
          var keys: any = Object.keys(link);
          var value: any = Object.values(link);
          this.exampleLink = value[0];
          this.changeType();
        })
      }
    })
  }


  ngOnInit(): void {
    var show = localStorage.getItem("showCustomJson");
    if (show == null) {
      this.getData('change');
    }

    // removing showDownload btn from navbar when we come in home page
    // this.dataService.sendDownloadFromHome(false);
    // localStorage.setItem("showDownload", "false")

    this.dataService.jsndata.pipe(
      take(1)
    ).subscribe((res: any) => {
      if (res) {
        this.templateSelected = false;
        this.handleNetworkFlow();
        this.fileName = res?.fileName;
        this.data = [];
        this.data = res?.data;
        if (res?.data?.network?.netprops) {
          res?.data?.network?.netprops.map((x: any) => {
            this.networkFlow = "";
            if (x?.networkFlow) {
              this.networkFlow = x?.networkFlow
            }
          })
        }
        this.onUpload();
        this.showDataFile = false;
      }
    })

    // getting custom json file from navbar
    this.dataService.jsndata2
      .pipe(takeUntil(this.ngUnsubscribe))
      .subscribe((res: any) => {
        if (res) {
          this.templateSelected = false;
          this.handleNetworkFlow();
          this.fileName = res?.fileName;
          this.data = [];
          this.data = res?.data;
          if (res?.data?.network?.netprops) {
            res?.data?.network?.netprops.map((x: any) => {
              this.networkFlow = "";
              if (x?.networkFlow) {
                this.networkFlow = x?.networkFlow
              }
            })
          }
          this.onUpload();
          this.showDataFile = false;
        }
      });

    // getting template selected or not  from navbar
    this.dataService.getTemplate().subscribe(data => {
      // console.log("template =", data)
      if (data?.length) {
        // selecting template 
        this.selectTemplate(data);
      }
    });

    // sending current url to navbar for hiding and showing options in navbar
    var currentUrl: any = this.location.path();
    this.dataService.sendUrl(currentUrl);

    // getting true value from navbar to show nettree and mermaid in home page
    this.getNettreeStatus();
    this.getMermaidStatus();
    this.getJsonViewStatus();
    this.getKnownNavStatus();

    // getting data from dialog box
    this.getDialogData();

  }

  handleNetworkFlow() {
    // getting network flow options from file
    this.http.get("assets/networkflow.unet").subscribe((data: any) => {
      var alllinks = data?.network?.links;
      var data: any = []
      alllinks?.map((x: any) => {
        if (x.leftnode == this.networkFlow) {
          x?.lprops?.map((item: any) => {
            if (item.tempSpec == false) {
              data.push(x)
            }
          })
        }
      });

      var networkFlowData: any = [];
      data.map((x2: any) => {
        var abc: any = [];
        alllinks.map((item: any) => {
          if (item.leftnode == x2.rightnode) {
            abc.push(item.rightnode)
          }
        });
        var obj: {} = {
          name: x2.rightnode,
          options: abc
        }
        networkFlowData.push(obj)
      })

      // sending data to navbar
      this.dataService.sendData(networkFlowData);
    })
  }

  changeType() {
    this.treeArr = []
    this.upperArr = []
    this.lowerArr = []
    this.flowChart = []
    this.loading = true
    this.jsonArr = {
      data: [],
      shapes: [],
      position: 'TB'
    }
    this.getData('change');
    this.templateSelected = false;
  }

  getData(type: any = ``) {

    // when we are changing example or adding json from create unet component then this.type will display the file name or example name in html
    var exName = localStorage.getItem("exampleFileName");
    if (exName?.length) {
      this.type = exName;
    }

    if (this.type == 'kennedyfamily') this.jsonArr.position = 'LR'
    this.http.get(this.exampleLink).subscribe((data: any) => {
      this.data = data;
      this.network = data.network;
      this.nodes = this.network.nodes;
      this.links = this.network.links;
      this.oldlinks = JSON.parse(JSON.stringify(this.links));
      this.unetJson = this.network;
      this.unetJson.links = this.oldlinks;

      // this fn call only when user is in home page and ths knownNav is true then will update the data inside knownNav when user change example
      if (this.showKnownNav) {
        this.dataService.sendDataViewToKnownNav(this.unetJson);
      }

      // this fn call only when user is in home page and ths showUnet is true then will update the data inside unetJson when user change example
      if (this.showUnet) {
        this.getJsonViewStatus();
      }

      // sending current file nprops to navbar to display in properties
      this.dataService.sendnetProps(this.network.netprops)

      //  finding network flow name of selected unet file
      for (const obj of this.network.netprops) {
        if ("networkFlow" in obj) {
          this.networkFlow = obj.networkFlow;
        }
        if ("lineSpec" in obj) {
          this.selectTemplate(obj.lineSpec)
        }
      }
      localStorage.removeItem("exampleFileName")
      localStorage.removeItem("showCustomJson");

      this.createMermaidJsonArr(type);
      this.maxNumberLinks(this.nodes, this.links, ``);
      this.handleNetworkFlow();
    });
  }

  maxNumberLinks(nodes: any, links: any, startpoint: any) {
    this.getUnLinkedNodes();
    let maxcount = 0
    let nodeArr: any = []
    let arr: any = []


    // get start node and links
    nodes.map((node: any, index: any) => {
      let maxLinks: any = links.filter((link: any) => link.leftnode == node.name || link.rightnode == node.name)

      if (maxcount < maxLinks.length && !startpoint) {
        maxcount = maxLinks.length
        this.startpoint = node.name
        // sending startPoint to navbar
        var obj = {
          data: this.data.network,
          focus: this.startpoint
        }
        this.dataService.sendFocus(obj)
      }

      nodeArr.push(node.name)
      arr.push({ name: node.name, links: maxLinks, linkCount: maxLinks.length })
    })

    let obj: any = {}

    this.nextlayer = [this.startpoint]
    let allLinks: any
    let index = 0

    // get link connections and max count of layer from start
    while (this.links.length) {
      this.layer = JSON.parse(JSON.stringify(this.nextlayer))

      this.nextlayer = []
      this.layer.map((name: any) => {
        obj = {
          name: name,
          above: [],
          below: []
        }
        allLinks = this.links.filter((link: any) => link.leftnode == name || link.rightnode == name)

        allLinks.map((a: any) => {
          this.checktree(a, name, obj)
        })
        this.treeArr.push(obj)
      })
      index++
    }

    // get upper and lower arrays
    if (this.treeArr.length && index) {

      this.maxLoop = index - 1
      this.linknames = []
      let tree = this.treeArr.find((t: any) => t.name == this.startpoint)

      tree.above.map((tr: any) => {
        this.createLinkArray(tr.leftnode, tr, index, this.startpoint, 'above', 'above')
      })
      tree.below.map((tr: any) => {
        this.createLinkArray(tr.rightnode, tr, index, this.startpoint, 'below', 'below')
      })
      // console.log(this.upperArr, 'upper', this.lowerArr, 'lower')

    }
  }

  checktree(a: any, startpoint: string, obj: any) {
    if (a.leftnode == startpoint) {
      if (this.layer.indexOf(a.rightnode) == -1 && this.nextlayer.indexOf(a.rightnode) == -1)
        this.nextlayer.push(a.rightnode)
      obj.below.push(a)
    } else {
      if (this.layer.indexOf(a.leftnode) == -1 && this.nextlayer.indexOf(a.leftnode) == -1)
        this.nextlayer.push(a.leftnode)
      obj.above.push(a)
    }
    let index = this.links.findIndex((l: any) => l.name == a.name)
    this.links.splice(index, 1)
    return obj
  }

  createLinkArray(name: string, tr: any, maxIndex: number, parentName: string, type: string, arrtype: string) {
    this.linknames.push(tr.name)
    maxIndex = maxIndex - 1
    let ob = this.treeArr.find((t: any) => t.name == name)
    if (ob && ob.above && ob.above.length && maxIndex > 0) {
      ob.above.map((a: any) => {
        if (this.linknames.indexOf(a.name) == -1)
          this.createLinkArray(a.leftnode, a, maxIndex, name, 'above', arrtype)
      })
    }

    tr.parentName = parentName
    tr.type = type
    tr.spaces = maxIndex
    tr.hidden = false
    tr.isExpand = true;
    tr.status = true;

    (arrtype == 'above') ? this.upperArr.push(tr) : this.lowerArr.push(tr)

    if (ob && ob.below && ob.below.length && maxIndex > 0) {
      ob.below.map((a: any) => {
        if (this.linknames.indexOf(a.name) == -1)
          this.createLinkArray(a.rightnode, a, maxIndex, name, 'below', arrtype)
      })
    }
  }

  getArr(num: number, maxNum: number) {
    let arr = []
    let i = 0
    while (maxNum > num) {
      arr.push(i)
      i++
      maxNum--
    }
    return arr
  }

  getLabel(obj: any) {
    let text = ``
    if (obj.lprops && obj.lprops.length) {
      obj.lprops.map((p: any) => {
        if (p.label) text = p.label + ' '
      })
    }
    return text
  }

  getLinkLine(obj: any, arr: any, type: string, index: any) {
    //┌ ├ └
    let symbol = ``
    let parentarr = arr.filter((a: any) => (a.leftnode == obj.parentName || a.rightnode == obj.parentName) && a.spaces == obj.spaces && a.parentName == obj.parentName)
    if (type == 'above') {
      let ind = parentarr.findIndex((pa: any) => pa.name == obj.name);
      if (ind == 0) {
        symbol = `┌`
      } else {
        symbol = `├`
      }
    } else {
      let ind = parentarr.findIndex((pa: any) => pa.name == obj.name)
      if (ind == parentarr.length - 1) {
        symbol = `└`
      } else {
        symbol = `├`
      }
    }
    return symbol
  }

  checkLineConnect(obj: any, index: number, arr: any, ins: number) {
    let symbol = ``
    let parentobj: any
    let i = index
    let j = index
    let checktype = ``
    let spacecount = this.maxLoop - (obj.spaces + ins)

    if (obj.type == 'above') {
      i++
      while (!parentobj && i <= arr.length) {
        if (arr[i] && arr[i].spaces == (obj.spaces + spacecount)) parentobj = arr[i]
        else if (arr[i] && arr[i].spaces > (obj.spaces + spacecount)) {
          i = arr.length
          checktype = 'below'
        }
        else if (i == arr.length) {
          checktype = 'below'
        }
        i++
      }
      if (checktype) {
        j--
        while (!parentobj && j >= 0) {
          if (arr[j] && arr[j].spaces == (obj.spaces + spacecount)) parentobj = arr[j]
          j--
        }
      }
    } else {
      j--
      while (!parentobj && j >= 0) {
        if (arr[j] && arr[j].spaces == (obj.spaces + spacecount)) parentobj = arr[j]
        else if (arr[j] && arr[j].spaces > (obj.spaces + spacecount)) {
          j = 0
          checktype = 'above'
        }
        else if (j == 0) {
          checktype = 'above'
        }
        j--
      }
      if (checktype) {
        i++
        while (!parentobj && i <= arr.length) {
          if (arr[i] && arr[i].spaces == (obj.spaces + spacecount)) parentobj = arr[i]
          i++
        }
      }
    }

    if (!parentobj && obj.type == 'above') return true
    else if (!parentobj && obj.type == 'below') return false
    else if (!checktype && obj.type != parentobj.type) return true
    else if (checktype && obj.type == parentobj.type) return true

    let parentarr = arr.filter((a: any) => (a.leftnode == parentobj.parentName || a.rightnode == parentobj.parentName) && a.spaces == parentobj.spaces)

    if (checktype) {
      let ind = parentarr.findIndex((pa: any) => pa.name == parentobj.name)
      if (ind == 0 || ind == parentarr.length - 1) symbol = `┌`
    }
    else if (parentobj.type == 'above') {
      let ind = parentarr.findIndex((pa: any) => pa.name == parentobj.name)
      if (ind == 0) symbol = `┌`
    } else {
      let ind = parentarr.findIndex((pa: any) => pa.name == parentobj.name)
      if (ind == parentarr.length - 1) symbol = `└`
    }
    return symbol ? false : true
  }

  checkExtended(obj: any) {
    let checkName = obj.type == 'above' ? obj.leftnode : obj.rightnode
    let checkUpperArr = this.upperArr.find((ua: any) => (ua.leftnode == checkName || ua.rightnode == checkName) && ua.spaces > obj.spaces)
    if (!checkUpperArr) checkUpperArr = this.lowerArr.find((ua: any) => (ua.leftnode == checkName || ua.rightnode == checkName) && ua.spaces > obj.spaces)
    return checkUpperArr
  }


  openDialog(obj: any, arr: any, index: any, type: any) {
    var sendingData: any = {
      obj, arr,
      network: this.network,
      nodes: this.nodes,
      index: index,
      type: type,
      upperArr: this.upperArr,
      lowerArr: this.lowerArr,
      links: this.oldlinks
    }
    this.dataService.transferDialogData(sendingData);
    this.showDialog = true;

    // const dialogRef = this.dialog.open(AddlinksDialogComponent, {
    //   data: {
    //     obj, arr,
    //     network: this.network,
    //     nodes: this.nodes,
    //     index: index,
    //     type: type,
    //     upperArr: this.upperArr,
    //     lowerArr: this.lowerArr,
    //     links: this.oldlinks
    //   }
    // })
    // dialogRef.afterClosed().subscribe(result => {

    //   if (result?.action == "delete") {
    //     if (result?.data) {
    //       // **************** delete all linked nodes and subnodes start ****************
    //       // --------- Use the filter method to create a new array containing only elements with status: true ---------
    //       // var filteredArray = result.data.filter((item: { status: any; }) => item.status);
    //       // if (result.type == 'above') {
    //       //   this.upperArr = filteredArray;
    //       // } else {
    //       //   this.lowerArr = filteredArray;
    //       // }
    //       // **************** delete all linked nodes and subnodes end ****************


    //       // **************** delete only selected node start ****************

    //       // **************** delete only selected node end ****************
    //       this.treeArr = []
    //       this.upperArr = []
    //       this.lowerArr = []
    //       this.flowChart = []
    //       this.loading = true
    //       this.jsonArr = {
    //         data: [],
    //         shapes: [],
    //         position: 'TB'
    //       }
    //       this.network = this.data.network
    //       this.nodes = this.network.nodes
    //       this.links = result?.data
    //       this.oldlinks = JSON.parse(JSON.stringify(this.links));
    //       this.createMermaidJsonArr('test')
    //       this.maxNumberLinks(this.nodes, this.links, this.startpoint)

    //     }
    //   } else if (result?.action == "add") {
    //     this.treeArr = []
    //     this.upperArr = []
    //     this.lowerArr = []
    //     this.flowChart = []
    //     this.loading = true
    //     this.jsonArr = {
    //       data: [],
    //       shapes: [],
    //       position: 'TB'
    //     }
    //     this.network = this.data.network
    //     this.nodes = this.network.nodes
    //     this.links = result?.newLinks
    //     this.oldlinks = JSON.parse(JSON.stringify(this.links));
    //     this.createMermaidJsonArr('test')
    //     this.maxNumberLinks(this.nodes, this.links, this.startpoint)
    //   } else if (result?.action == "expandCollapse") {
    //     this.expandClick(result?.index, result?.type);
    //   } else if (result?.action == "changeFocus") {
    //     this.startpoint = result?.newStartPoint;
    //     // sending startPoint to navbar
    //     var obj = {
    //       data: this.data.network,
    //       focus: this.startpoint
    //     }
    //     this.dataService.sendFocus(obj)
    //     this.links = JSON.parse(JSON.stringify(this.oldlinks));
    //     this.treeArr = [];
    //     this.upperArr = [];
    //     this.lowerArr = [];
    //     this.maxNumberLinks(this.nodes, this.links, this.startpoint);
    //   }

    // });
  }

  // mermaid flow
  createMermaidJsonArr(type: any) {
    var label: any
    this.oldlinks.map(async (x: any) => {
      label = ` `
      if (x.lprops && x.lprops.length) {
        x.lprops.map((p: any) => {
          if (p.label) label = p.label
        })
      }
      this.jsonArr.data.push({ start: x.leftnode, defination: label, end: x.rightnode, arrow: "-->" });
    })

    this.nodes.map(async (n: any) => {
      this.jsonArr.shapes.push({ name: n.name, shape: `[${n.name}]` })
    })

    this.createFlowchart()

    setTimeout(() => {
      mermaid.initialize(this.config);
      this.renderDidagram()
    }, 100)
  }

  async renderDidagram() {
    const { svg } = await mermaid.render(`graphDiv`, this.stringFlowChart);
    this.mermaid.nativeElement.innerHTML = svg;
  }

  createFlowchart() {

    this.flowChart.push(`graph ${this.jsonArr.position}`);

    // Iterate through each data object and replace "|" with "/"
    this.jsonArr.data.forEach((item: any) => {
      item.start = item?.start?.replace('|', '/');
      item.end = item?.end?.replace('|', '/');
    });

    // Iterate through each data shapes and replace "|" with "/"
    this.jsonArr.shapes.forEach((item: any) => {
      item.shape = item?.shape?.replace('|', '/');
      item.name = item?.name?.replace('|', '/');
    });

    this.jsonArr.data.map((data: any) => {
      let start: any = this.jsonArr.shapes.find((d: any) => d.name == data.start)
      let end: any = this.jsonArr.shapes.find((d: any) => d.name == data.end)

      this.flowChart.push(`${data.start.split(" ").join("")}${start?.shape} ${data?.arrow} |${data?.defination}| ${data?.end?.split(" ").join("")}${end?.shape}`)
    })
    // adding single nodes into mermaid which don't have any link with anyone
    this.nodes.map((data: any) => {
      if (this.oldlinks.length) {
        this.oldlinks.map((link: any) => {
          if (link.leftnode != data.name && link.rightnode != data.name) {
            this.flowChart.push(`${data.name}[${data.name}]`)
          } else {
            // Find the index of the element you want to remove
            var index = this.flowChart.indexOf(`${data.name}[${data.name}]`);
            if (index !== -1) {
              // Remove the element at the found index
              this.flowChart.splice(index, 1);
            }
          }
        })
      } else {
        this.flowChart.push(`${data.name}[${data.name}]`)
      }
    })

    // removing duplicate values inside flowchart array
    this.flowChart = [...new Set(this.flowChart)];

    this.stringFlowChart = this.flowChart.join("\n");
  }

  onUpload(): void {
    if (!this.fileName?.length) {
      Swal.fire({
        title: 'Error!',
        text: 'Please select file',
        icon: 'error'
      })
    }

    this.type = this.fileName.split('.json');
    this.type = this.fileName.split('.txt');
    this.type = this.fileName.split('.unet');
    this.type = this.type[0];

    if (this.data?.network) {

      if (

        this.data?.network?.nodes?.length &&
        this.data?.network?.name
      ) {
        // Checking link array
        const linksValid = this.data?.network?.links?.every((x: any) => {
          return x?.name && x?.leftnode && x?.rightnode && x?.lprops?.length >= 0;
        });

        // Checking nodes array
        const nodesValid = this.data?.network?.nodes?.every((x1: any) => {
          return x1?.name;
        });



        if (nodesValid) {
          // calling function to make nettree and Drawn Network
          if (this.data) {
            this.links = [];
            this.oldlinks = [];
            this.nodes = [];
            this.treeArr = []
            this.upperArr = []
            this.lowerArr = []
            this.flowChart = []
            this.loading = true
            this.startpoint = '';
            this.jsonArr = {
              data: [],
              shapes: [],
              position: 'TB'
            }

            this.network = this.data.network
            this.nodes = this.network.nodes
            this.unetJson = this.network;
            if (this.network.links) {
              this.links = this.network.links
              this.oldlinks = JSON.parse(JSON.stringify(this.links));
              this.unetJson.links = this.oldlinks;
            }


            // sending current file netprops to navbar to display in properties
            this.dataService.sendnetProps(this.network.netprops)

            this.createMermaidJsonArr('test')
            this.maxNumberLinks(this.nodes, this.links, this.startpoint)
            this.fileName = '';
            this.getUnLinkedNodes();
            this.closeKnownNav();
            this.closeJson();
            localStorage.removeItem("showCustomJson");
          }

        } else {
          this.fileName = '';
          Swal.fire({
            title: 'Error!',
            text: 'Invalid JSON',
            icon: 'error'
          })
          return
        }
      } else {
        this.fileName = '';
        Swal.fire({
          title: 'Error!',
          text: 'Invalid JSON',
          icon: 'error'
        })
        return
      }
    } else {
      this.fileName = '';
      Swal.fire({
        title: 'Error!',
        text: 'Invalid JSON',
        icon: 'error'
      })
      return
    }
  }

  checksubnode(obj: any, arr: any, index: any) {
    let i = index + 1
    let j = index - 1
    let childobj

    while (!childobj && i <= arr.length) {
      if (arr[i] && arr[i].spaces == (obj.spaces - 1) && arr[i]['type'] == 'below' &&
        (arr[i]['parentName'] == obj.leftnode || arr[i]['parentName'] == obj.rightnode && obj.type == 'below')) childobj = arr[i]
      else if (arr[i] && arr[i].spaces >= (obj.spaces)) i = arr.length

      i++
    }
    while (!childobj && j >= 0) {
      if (arr[j] && arr[j].spaces == (obj.spaces - 1) && arr[j]['type'] == 'above' &&
        (arr[j]['parentName'] == obj.leftnode || arr[j]['parentName'] == obj.rightnode && obj.type == 'below')) childobj = arr[j]
      else if (arr[j] && arr[j].spaces >= (obj.spaces)) j = 0

      j--
    }
    return childobj ? '-' : ''
  }

  expandClick(index: number, type: string) {
    if (type == 'above') {
      this.upperArr[index].isExpand = !this.upperArr[index].isExpand
      this.findParent(this.upperArr, this.upperArr[index], index);
    } else {
      this.lowerArr[index].isExpand = !this.lowerArr[index].isExpand
      this.findParent(this.lowerArr, this.lowerArr[index], index);
    }
  }

  // expand and show function
  async findParent(data: any[], e: any, index: any) {
    let i = index + 1
    let j = index - 1

    while (i <= data.length) {
      if (data[i] && data[i].spaces == (e.spaces - 1) && data[i]['type'] == 'below' &&
        ((data[i]['parentName'] == e.leftnode && e.type == 'above') || (data[i]['parentName'] == e.rightnode && e.type == 'below'))) {
        data[i].hidden = !data[i].hidden
        let index2 = data.findIndex((l: any) => data[i]['name'] == l.name)
        if (data[i].isExpand) {
          await this.findParent(data, data[i], index2);
        }
      }
      else if (data[i] && data[i].spaces >= (e.spaces)) {
        i = data.length
      }
      i++
    }

    while (j >= 0) {
      if (data[j] && data[j].spaces == (e.spaces - 1) && data[j]['type'] == 'above' &&
        ((data[j]['parentName'] == e.leftnode && e.type == 'above') || (data[j]['parentName'] == e.rightnode && e.type == 'below'))) {
        data[j].hidden = !data[j].hidden
        let index2 = data.findIndex((l: any) => data[j]['name'] == l.name)
        if (data[j].isExpand) {
          await this.findParent(data, data[j], index2);
        }

      }
      else if (data[j] && data[j].spaces >= (e.spaces)) {
        j = 0
      }
      j--
    }
  }

  selectTemplate(data: any) {
    // getting template file data
    this.http.get(`assets/${data}.json`).subscribe({
      next: (res: any) => {
        if (res) {
          this.templateFileData = res;
          this.templateFileData.network.netprops.map((x: any) => {
            if (x?.NodeKnownAs) {
              this.templateName = x.NodeKnownAs;
            }
          })
          this.templateSelected = true;
          this.maxNumberLinks(this.nodes, this.links, ``);
        }
      },
      error: (err: any) => {
        Swal.fire({
          title: 'Error!',
          text: 'Template not found',
          icon: 'error'
        })
      }
    });
  }

  // sending string to merge with other string and show in html 
  showString(data: any, key: any, obj: any, string: any) {
    var showData: any;
    // if string then send string 
    if (string != undefined) {
      showData = string;
    } else if (data == 'LinkProp') {
      let text = ``
      for (let i = 0; i < obj?.lprops?.length; i++) {
        if (obj?.lprops[i][key] != undefined) {
          keyVal = obj?.lprops[i][key]
          text = keyVal + ' '
        } else {
          text = ` `
        }
      }
      showData = text
    } else {
      // if data is RightNode, LeftNode or LinkProp then get its node and on the basis of node finding its nprop key value
      var keyVal: any;
      var findNode = this.nodes.find((x: any) => x.name == data)

      for (let i = 0; i < findNode?.nprops?.length; i++) {
        if (findNode?.nprops[i][key] != undefined) {
          keyVal = findNode?.nprops[i][key]
        }
      }
      showData = keyVal;
    }

    // if any data is undefined then sending empty data else send string
    if (showData == undefined) {
      return showData = '';
    } else {
      return showData;
    }

  }

  checkTemplate(leftnode: any, arrow: any, obj: any, rightnode: any) {

    var stringData: any = ``;
    var abc: any;
    var mainNode: any;

    //  assigning left side node value to mainNode or according to below and above
    if (obj.type == "above") {
      mainNode = leftnode
    } else if (obj.type == "below") {
      mainNode = rightnode
    }

    // assigning left side node value to mainNode
    // console.log('mainNode = ', mainNode)

    // finding node whose name matches with mainNode
    var findNode = this.nodes.find((x: any) => x.name == mainNode)
    // console.log(findNode) //eg: John F. FITZGERALD

    // after finding Node we are finding that the findNode nprops element have the same key which is inside custom.json file object netprops -> NodeKnownAs key's value (this.templateName) and if we find it then we assign it to filteredVal
    var filteredVal: any;
    for (let i = 0; i < findNode?.nprops?.length; i++) {
      if (findNode?.nprops[i][this.templateName] != undefined) {
        filteredVal = findNode?.nprops[i][this.templateName]
      }
    }
    // console.log(filteredVal) // eg: FAM or IND

    // after getting filteredVal we are finding that if filteredVal matches with custom.json nodes name then push that element or index value into filterNode
    var filterNode = this.templateFileData?.network?.nodes?.filter((x: any) => x.name == filteredVal)
    // console.log(filterNode[0])

    var parts: any[];
    // then we are finding nprops for hypo or hypo on the basis of above or below
    if (filterNode?.length && filterNode[0]?.nprops?.length) {
      filterNode[0]?.nprops?.map((x: any) => {
        if (obj.type == "above") {
          if (x?.hyper != undefined) {
            // console.log('hyper = ', x.hyper)

            // Split the string using + as the delimiter
            parts = x?.hyper.split('+');
            // console.log('parts = ', parts)

            parts.map((x: any) => {
              var string;
              if (x.includes("'")) {
                // Use the replace method with a regular expression to remove single quotes
                string = x.replace(/'/g, '');
                // string = x;
              } else {
                var split = x.split('.')
                var nodeName: any;
                var key: any;
                if (split[0] == "LeftNode") {
                  nodeName = leftnode
                } else if (split[0] == "RightNode") {
                  nodeName = rightnode
                } else if (split[0] == "LinkProp") {
                  nodeName = "LinkProp"
                }
                key = split[1]
              }
              stringData = stringData + this.showString(nodeName, key, obj, string);
            })
            // console.log("stringData = ", stringData)
          }
        } else if (obj.type == "below") {
          if (x?.hypo != undefined) {
            // console.log('hypo = ', x.hypo)

            // Split the string using + as the delimiter
            parts = x?.hypo.split('+');
            // console.log('parts = ', parts)

            parts.map((x: any) => {
              var string;
              if (x.includes("'")) {
                // Use the replace method with a regular expression to remove single quotes
                string = x.replace(/'/g, '');
                // string = x;
              } else {
                var split = x.split('.')
                var nodeName: any;
                var key: any;
                if (split[0] == "LeftNode") {
                  nodeName = leftnode
                } else if (split[0] == "RightNode") {
                  nodeName = rightnode
                } else if (split[0] == "LinkProp") {
                  nodeName = "LinkProp"
                }
                key = split[1]
              }
              stringData = stringData + this.showString(nodeName, key, obj, string);
            })
            // console.log("stringData = ", stringData)
          }
        }
      })
      // if stringData is not empty then show custom string else if it is empty then show the same html string
      if (stringData) {
        abc = stringData
        return abc
      } else {
        if (obj.type == "above") {
          abc = `${leftnode} -> ${this.getLabel(obj)} (${rightnode})`
        } else if (obj.type == "below") {
          abc = `${rightnode} <- ${this.getLabel(obj)} (${leftnode})`
        }
        return abc
      }
    }
  }

  ngOnDestroy(): void {
    // localStorage.removeItem("exampleFileName")
    this.ngUnsubscribe.next();
    this.ngUnsubscribe.complete();
  }

  closeNetree() {
    this.showNettree = false;
  }

  closeMermaid() {
    this.showMermaid = false;
  }

  closeJson() {
    this.showUnet = false;
  }

  closeKnownNav() {
    this.showKnownNav = false;
  }

  getNettreeStatus() {
    this.dataService.getNettreeStatus().subscribe((res: any) => {
      this.showNettree = res;
    });
  }

  getMermaidStatus() {
    this.dataService.getMermaidStatus().subscribe((res: any) => {
      this.showMermaid = res;
    });
  }

  getJsonViewStatus() {

    // if showUnet is already opened or true else get cmd from nav
    if (this.showUnet) {
      this.unetJson = this.network;
      this.unetJson.links = this.oldlinks;
      this.dataService.sendUnetData(this.unetJson)
    } else {
      this.dataService.getJsonStatus().subscribe((res: any) => {
        this.showUnet = res;
        this.unetJson = this.network;
        this.unetJson.links = this.oldlinks;
        // if showUnet is already opened or true else get cmd from nav
        if (this.showUnet) {
          this.dataService.sendUnetData(this.unetJson)
        } else {
          this.dataService.getJsonStatus().subscribe((res: any) => {
            this.showUnet = res;
            this.dataService.sendUnetData(this.unetJson)
          })
        }
      })
    }
  }

  getKnownNavStatus() {
    this.dataService.getKnownNavStatus().subscribe((res: any) => {
      this.showKnownNav = res;
      if (this.showKnownNav == true) {
        this.dataService.sendDataViewToKnownNav(this.unetJson);
      }
    });
  }

  getDialogData() {


    this.dataService.sharedData$.subscribe((result: any) => {

      var currentUrl: any = this.location.path();
      if (currentUrl == "/home") {
        this.closeMenu();

        if (result?.action == "delete") {
          if (result?.data) {
            // **************** delete all linked nodes and subnodes start ****************
            // --------- Use the filter method to create a new array containing only elements with status: true ---------
            // var filteredArray = result.data.filter((item: { status: any; }) => item.status);
            // if (result.type == 'above') {
            //   this.upperArr = filteredArray;
            // } else {
            //   this.lowerArr = filteredArray;
            // }
            // **************** delete all linked nodes and subnodes end ****************


            // **************** delete only selected node start ****************

            // **************** delete only selected node end ****************
            this.treeArr = []
            this.upperArr = []
            this.lowerArr = []
            this.flowChart = []
            this.loading = true
            this.jsonArr = {
              data: [],
              shapes: [],
              position: 'TB'
            }
            this.network = this.data.network
            this.nodes = this.network.nodes
            this.links = result?.data
            this.oldlinks = JSON.parse(JSON.stringify(this.links));
            this.createMermaidJsonArr('test')
            this.maxNumberLinks(this.nodes, this.links, this.startpoint)
          }
        } else if (result?.action == "add") {
          this.treeArr = []
          this.upperArr = []
          this.lowerArr = []
          this.flowChart = []
          this.loading = true
          this.jsonArr = {
            data: [],
            shapes: [],
            position: 'TB'
          }
          this.network = this.data.network
          this.nodes = this.network.nodes
          this.links = result?.newLinks
          this.oldlinks = JSON.parse(JSON.stringify(this.links));
          this.createMermaidJsonArr('test')
          this.maxNumberLinks(this.nodes, this.links, this.startpoint)
        } else if (result?.action == "expandCollapse") {
          this.expandClick(result?.index, result?.type);
        } else if (result?.action == "changeFocus") {
          this.startpoint = result?.newStartPoint;
          // sending startPoint to navbar
          var obj = {
            data: this.data.network,
            focus: this.startpoint
          }
          this.dataService.sendFocus(obj)
          this.links = JSON.parse(JSON.stringify(this.oldlinks));
          this.treeArr = [];
          this.upperArr = [];
          this.lowerArr = [];
          this.maxNumberLinks(this.nodes, this.links, this.startpoint);
        } else if (result?.action == "addlProp") {
          this.treeArr = []
          this.upperArr = []
          this.lowerArr = []
          this.flowChart = []
          this.loading = true
          this.jsonArr = {
            data: [],
            shapes: [],
            position: 'TB'
          }
          this.network = this.data.network
          this.nodes = result?.newNodes
          this.links = result?.newLinks
          this.oldlinks = JSON.parse(JSON.stringify(this.links));
          this.createMermaidJsonArr('test')
          this.maxNumberLinks(this.nodes, this.links, this.startpoint)
        }
      }

    })
  }

  closeMenu() {
    // $event.preventDefault();
    this.menuTrigger.closeMenu();
  }

  doSomething($event: any) {
    $event.stopPropagation();
  }

  getUnLinkedNodes() {
    this.unLinkedNodes = [];

    for (const node of this.nodes) {
      const nodeName = node.name;
      const isNodeMatched = this.oldlinks.some((link: any) => link.leftnode === nodeName || link.rightnode === nodeName);
      if (!isNodeMatched) {
        this.unLinkedNodes.push(nodeName);
      }
    }

    // removing duplicate values inside unLinkedNodes array
    this.unLinkedNodes = [...new Set(this.unLinkedNodes)];

  }


}
