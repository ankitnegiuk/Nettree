import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import Swal from 'sweetalert2';
import { MatAccordion } from '@angular/material/expansion';
import { HttpClient } from '@angular/common/http';
import { AddNodeComponent } from '../common/add-node/add-node.component';
import { MatDialog } from '@angular/material/dialog';

@Component({
  selector: 'app-known-nav',
  templateUrl: './known-nav.component.html',
  styleUrls: ['./known-nav.component.scss']
})
export class TabFileComponent implements OnInit {
  @ViewChild(MatAccordion) accordion: MatAccordion;
  @ViewChild('multipleDots') multipleDots: ElementRef;


  constructor(
    private http: HttpClient,
    public dialog: MatDialog
  ) { }

  ngOnInit(): void {
    // getting network flow options from file
    this.http.get("assets/networkflow.unet").subscribe((data: any) => {
      data?.network?.nodes.map((x: any) => {
        x?.nprops?.map((x2: any) => {
          if (x2.nflow == true) {
            this.networkFlowData.push(x)
          }
        })
      })
    })
  }


  nodeName: any;

  nodesData: { name: any, nprops: any[], showNpropsList: boolean, link: any[] }[] = [];
  displayTemplate: any;
  links: any = [];
  oldlinks: any = [];

  unetFile: any = {
    "network": {}
  };

  // ****** temp spec start ******
  networkFlow: any = "";
  networkFlowData: any = [];
  networkFlowFiltered: any = [];
  lineSpecData: any = [];
  lineSpec: any = "";
  tempSpecData: any = [];
  tempSpec: any = "";
  tempFileData: any = [];
  makingTemplateFile: boolean = false;
  // ****** temp spec end ******



  // selectTemplate(index: any) {
  //   var name = this.template[index].templateName;
  //   this.selectedTemplateName = name;
  //   // console.log(this.template)
  //   this.displayTemplate = this.template.filter((x: any) => x.templateName == this.selectedTemplateName);
  // }

  addNode() {

    const dialogRef = this.dialog.open(AddNodeComponent, {
      data: { nodeArr: this.nodes, type: 'KnownNav' },
    });

    dialogRef.afterClosed().subscribe((result: any) => {
      if (result.nodes) {
        if (result.nodes[0].name) {
          this.nodes = result.nodes;
          this.nodes.map((m: any, index: any) => {
            this.nodesData.push({ name: m.name, nprops: [], showNpropsList: false, link: [] })
          })
          let links: any = result.link

          if (result.links.length) {
            result.links.map((m: any) => {

              this.links.push({
                name: `${m.from}-${m.to}`,
                leftnode: m.from,
                rightnode: m.to,
                parentName: m.from
              })
            })
          }
          this.oldlinks = this.links;
          // this.nodesData[0].link = result.links

          // sending related links nodeData by matching from with nodeData name
          this.nodesData.map((ndata: any) => {
            result.links.map((li: any) => {
              if (li.from == ndata.name) {
                ndata.link.push(li)
              }
            })
          })

          this.startpoint = this.nodesData[0].name;
        }
      }
      this.makeUnet()
    });

    // Swal.fire({
    //   title: 'Enter node name',
    //   input: 'text',
    //   inputAttributes: {
    //     autocapitalize: 'off'
    //   },
    //   showCancelButton: true,
    //   confirmButtonText: 'Submit',
    //   confirmButtonColor: 'rgb(138 213 154)',
    //   showLoaderOnConfirm: true,
    //   preConfirm: (login) => {
    //     this.nodeName = login.trim();
    //     if (this.nodeName?.length) {

    //       var duplicate = this.nodesData?.find((x: any) => x.name == this.nodeName);
    //       if (duplicate) {
    //         Swal.fire({
    //           icon: 'error',
    //           title: 'Error!',
    //           text: 'Node name already exist',
    //         })
    //       } else {
    //         this.nodesData.push({ name: this.nodeName, nprops: [], showNpropsList: false, link: [] })
    //         this.startpoint = this.nodesData[0].name;
    //       }

    //     }
    //     console.log(this.nodesData)
    //   }
    // })
  }

  showDots() {
    this.multipleDots.nativeElement.style.display = 'inline';
  }

  hideDots() {
    this.multipleDots.nativeElement.style.display = 'none';
  }

  addnprop(nodeIndex: any, nodeName: any) {
    Swal.fire({
      title: `Enter nprop of ${nodeName}`,
      html:
        '<input id="input-field-1" class="swal2-input" placeholder="key">' +
        '<input id="input-field-2" class="swal2-input" placeholder="Value">',
      showCancelButton: true,
      confirmButtonText: 'Submit',
      confirmButtonColor: 'rgb(138 213 154)',
      preConfirm: () => {
        const key = document.getElementById('input-field-1') as HTMLInputElement;
        const value = document.getElementById('input-field-2') as HTMLInputElement;
        const value1 = key.value.trim();
        const value2 = value.value.trim();

        if (!value1 || !value2) {
          Swal.showValidationMessage('Both fields are required');
        }

        return { key: value1, value: value2 };
      },
    }).then((result) => {
      if (result.isConfirmed) {
        const { key, value } = result.value;

        // Handle the input values here
        const existingItemIndex = this.nodesData[nodeIndex].nprops.findIndex(
          (obj: any) => obj.hasOwnProperty(key)
        );

        if (existingItemIndex == -1) {
          const obj: any = {};
          obj[key] = value;
          this.nodesData[nodeIndex].nprops.push(obj);
        } else {
          Swal.fire({
            icon: 'error',
            title: 'Error!',
            text: 'nprop already exists',
          });
        }
      }
    });

    // Add event listeners to handle Enter key press for input fields
    const keyInput = document.getElementById('input-field-1') as HTMLInputElement;
    const valueInput = document.getElementById('input-field-2') as HTMLInputElement;

    keyInput.addEventListener('keyup', (event) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        valueInput.focus();
      }
    });

    valueInput.addEventListener('keyup', (event) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        // Trigger the submit button click event
        const submitButton = document.querySelector('.swal2-confirm') as HTMLElement;
        if (submitButton) {
          const clickEvent = new MouseEvent('click', {
            bubbles: true,
            cancelable: true,
            view: window,
          });
          submitButton.dispatchEvent(clickEvent);
        }
      }
    });
  }

  makeLink(nodeName: any, positionType: any, nodeIndex: any) {
    var selectType: any;

    if (nodeIndex > 0 && positionType == "below") {
      selectType = "Link In"
    } else if (nodeIndex > 0 && positionType == "above") {
      selectType = "Link Out"
    }

    // this is for only when user add link in or out with first node
    if (nodeIndex == 0 && positionType == "below") {
      selectType = "Link Out"
    } else if (nodeIndex == 0 && positionType == "above") {
      selectType = "Link In"
    }

    if (this.nodesData) {
      // const nodes = this.nodesData.filter((x: any) => x.name !== nodeName);
      const nodes = this.nodesData;

      if (nodes.length === 0) {
        Swal.fire({
          icon: 'error',
          title: 'Error!',
          text: 'Minimum 2 nodes required to make a link',
        });
      } else {
        let selectedOption: any;
        Swal.fire({
          title: `Select a ${selectType} to ${nodeName}`,
          html: `
            <select id="swal-select" class="customSelect" style="margin-bottom: 10px;">
              ${nodes.map((option: any) => `<option>${option.name}</option>`).join('')}
            </select>
            <input id="label-input" class="customField" placeholder="Enter Label">
          `,
          showCancelButton: true,
          confirmButtonText: 'Submit',
          confirmButtonColor: 'rgb(138 213 154)',
          preConfirm: () => {
            selectedOption = (document.getElementById('swal-select') as HTMLSelectElement).value;
            const label = (document.getElementById('label-input') as HTMLInputElement).value;
            // var templateIndex = this.template.findIndex((x:any)=> x.templateName == templateName)
            // this.template[templateIndex].
            selectedOption = selectedOption.trim();

            // console.log('nodeName = ', nodeName)
            // console.log('selectType = ', selectType)
            // console.log('selectedOption = ', selectedOption)

            // sending nodename and type to display in dropdown
            this.setLinkToDisplay(nodeName, selectType, selectedOption)

            var linkName: any;
            var obj: any;
            var a = [{
              label: label
            }]
            if (positionType == "below") {
              linkName = selectedOption + "-" + nodeName;
              obj = {
                name: linkName,
                leftnode: selectedOption,
                rightnode: nodeName,
                lprops: a
              };
            } else if (positionType == "above") {
              linkName = nodeName + "-" + selectedOption;
              obj = {
                name: linkName,
                leftnode: nodeName,
                rightnode: selectedOption,
                lprops: a
              };
            }
            this.selectedNode = nodeName;
            const sameLink = this.oldlinks?.findIndex((x: any) => x?.name == linkName);
            if (sameLink == -1) {
              this.links.push(obj);
              this.oldlinks.push(obj);

              this.makeUnet();
            } else {
              // Swal.fire({
              //   icon: 'error',
              //   title: 'Error!',
              //   text: 'Link already exists',
              // });

              // ****** adding same link with different incremented name start *******
              let suffix = 1;
              let newName = this.oldlinks[sameLink].name + suffix;
              while (this.oldlinks.some((obj: any) => obj.name === newName)) {
                suffix++;
                newName = this.oldlinks[sameLink].name + suffix;
              }
              obj["name"] = newName;
              this.links.push(obj);
              this.oldlinks.push(obj);
              this.makeUnet();

            }
            // console.log(this.nodesData)
          },
        });

      }
    }
  }

  makeUnet() {

    this.unetFile.network = {}
    this.unetFile.network.nodes = this.nodesData;
    this.unetFile.network.links = this.oldlinks;

    this.network = this.unetFile.network;
    this.nodes = this.network.nodes;
    this.links = this.oldlinks;
    this.oldlinks = JSON.parse(JSON.stringify(this.links));
    // console.log("oldlinks= ", this.oldlinks)
    // console.log(this.unetFile)
    this.maxNumberLinks(this.nodes, this.links, ``);
  }


  // *************************************
  data: any
  network: any
  nodes: any
  treeArr: any = []
  maxLink: any
  lowerArr: any = []
  upperArr: any = []
  linknames: any = []
  startpoint = ``
  layer: any = []
  nextlayer: any = []
  maxLoop: any = 0
  currentType: any = '';
  selectedNode: any;

  maxNumberLinks(nodes: any, links: any, startpoint: any) {
    let maxcount = 0
    let nodeArr: any = []
    let arr: any = []
    // get start node and links
    nodes.map((node: any, index: any) => {
      let maxLinks: any = links.filter((link: any) => link.leftnode == node.name || link.rightnode == node.name)

      if (maxcount < maxLinks.length && !startpoint) {
        maxcount = maxLinks.length
        this.startpoint = this.nodesData[0].name;
        // this.startpoint = node.name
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
        var sameArr = this.treeArr.findIndex((x: any) => x.name == obj.name)
        if (sameArr != -1) {
          this.treeArr[sameArr] = obj
        } else {
          this.treeArr.push(obj)
        }

      })
      index++
    }
    // console.log("treeArr = ", this.treeArr)
    // get upper and lower arrays
    if (this.treeArr.length && index) {
      this.maxLoop = index - 1
      this.linknames = []

      // console.log("this.treeArr = ", this.treeArr)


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
    // console.log("currentType = ", this.currentType)
    // console.log("selectedNode = ", this.selectedNode)
    // console.log("layer = ", this.layer)
    // console.log("startpoint = ", startpoint)
    // console.log("a = ", a)

    if (a.leftnode == startpoint) {
      if (this.layer.indexOf(a.rightnode) == -1 && this.nextlayer.indexOf(a.rightnode) == -1)
        this.nextlayer.push(a.rightnode)
      obj.below.push(a)
    } else {
      if (this.layer.indexOf(a.leftnode) == -1 && this.nextlayer.indexOf(a.leftnode) == -1)
        this.nextlayer.push(a.leftnode)
      obj.above.push(a)
    }

    // if (this.currentType == "out") {
    //   obj.above.push(a)
    // } else if (this.currentType == "in") {
    //   obj.below.push(a)
    // }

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
    // console.log("this.currentType = ", this.currentType)
    // console.log("tr = ", tr)

    tr.parentName = parentName
    tr.type = type
    tr.spaces = maxIndex
    tr.hidden = false
    tr.isExpand = true;
    tr.status = true;

    if (arrtype == 'above') {
      var sameUppr = this.upperArr.findIndex((x: any) => x.name == tr.name);
      if (sameUppr == -1) {
        this.upperArr.push(tr)
      } else {
        this.upperArr.splice(sameUppr, 1);
        this.upperArr.push(tr);
      }
    } else {
      var sameUppr = this.lowerArr.findIndex((x: any) => x.name == tr.name);
      if (sameUppr == -1) {
        this.lowerArr.push(tr)
      } else {
        this.lowerArr.splice(sameUppr, 1);
        this.lowerArr.push(tr);
      }
    }

    // (arrtype == 'above') ? this.upperArr.push(tr) : this.lowerArr.push(tr)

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

  getItemKeyValue(item: any): any {
    let key = Object.keys(item)[0]; // Get the key from the object
    let value = item[key];          // Get the corresponding value
    let obj = [];
    obj.push({ key: key, value: value });
    return obj
  }

  // In your component.ts file
  toggleNpropsList(node: any) {
    node.showNpropsList = !node.showNpropsList;
  }

  // settimg links to display into dropdown
  setLinkToDisplay(from: any, positionType: any, to: any) {
    // console.log("from = ", from)
    // console.log("positionType = ", positionType)
    // console.log("to = ", to)
    var arrow: any;
    if (positionType == "Link In") {
      arrow = "<-"
    } else {
      arrow = "->"
    }

    var obj = {
      from: from,
      to: to,
      arrow: arrow,
      positionType: positionType
    }

    this.nodesData.find((x: any) => {
      if (x.name == from) {
        x.link.push(obj)
      }
    })

  }

  // ***** netprops temp spec start*****
  changeNetworkFlow() {
    // console.log(this.networkFlow)
    var networkFlowPresent = this.unetFile?.network?.netprops?.findIndex((obj: any) => obj.hasOwnProperty('networkFlow'));
    if (networkFlowPresent != undefined) {
      this.unetFile.network.netprops.map((x: any) => {
        if (x.networkFlow) {
          x.networkFlow = this.networkFlow
        }
      })

      this.unetFile.network.netprops.map((x: any) => {
        if (x?.lineSpec) {
          x.lineSpec = "";
        }
        if (x?.tempSpec) {
          x.tempSpec = "";
        }
      })
      this.lineSpecData = [];
      this.tempSpecData = [];

    } else {
      var obj = [{
        networkFlow: this.networkFlow
      }]
      if (this.unetFile.network?.netprops) {
        this.unetFile.network.netprops.push(obj)
      } else {
        this.unetFile.network.netprops = obj;
      }
    }

    // getting network flow options from file for line spec dropdown
    if (this.networkFlow) {
      this.http.get("assets/networkflow.unet").subscribe((data: any) => {
        var alllinks = data?.network?.links;
        var data: any = [];
        alllinks.map((x: any) => {
          if (x.leftnode == this.networkFlow) {
            x?.lprops?.map((item: any) => {
              if (item.tempSpec == false) {
                data.push(x)
              } else if (item.tempSpec == true) {
                // filtering template spec
                this.tempSpecData.push(x.rightnode)
              }
            })
          }
        });

        // filtering line spec
        var filterLinks: any = [];
        data.map((x: any) => {
          filterLinks.push(x.rightnode)
        })

        alllinks.forEach((item2: any) => {
          if (filterLinks.includes(item2.leftnode)) {
            this.lineSpecData.push(item2.rightnode);
          }
        });
      })
    }
    this.makeTemplateFile();
  }

  makeTemplateFile() {
    if (this.networkFlow == "Template spec" && this.lineSpec == "Template spec") {
      this.makingTemplateFile = true;
    } else {
      this.makingTemplateFile = false;
    }
  }

  changeLineSpec() {
    var obj = {
      lineSpec: this.lineSpec
    }
    var networkFlowPresent = this.unetFile?.network?.netprops?.findIndex((obj: any) => obj.hasOwnProperty('lineSpec'));
    if (networkFlowPresent == -1) {
      this.unetFile.network.netprops.push(obj)
    } else {
      for (const obj of this.unetFile?.network?.netprops) {
        if ("lineSpec" in obj) {
          obj.lineSpec = this.lineSpec;
        }
      }
    }
    this.makeTemplateFile();
  }

  changeTempSpec() {
    var obj = {
      tempSpec: this.tempSpec
    }
    var templateSepcPresent = this.unetFile?.network?.netprops?.findIndex((obj: any) => obj.hasOwnProperty('tempSpec'));
    if (templateSepcPresent == -1) {
      this.unetFile.network.netprops.push(obj)
    } else {
      for (const obj of this.unetFile?.network?.netprops) {
        if ("tempSpec" in obj) {
          obj.tempSpec = this.tempSpec;
        }
      }
    }

    this.http.get(`assets/templates/${this.tempSpec}.unet`).subscribe((data: any) => {
      this.tempFileData = data;
    })

  }

  // ***** netprops temp spec end *****

}

