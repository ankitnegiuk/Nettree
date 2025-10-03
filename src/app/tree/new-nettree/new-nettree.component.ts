import { HttpClient } from '@angular/common/http';
import { Component, ElementRef, ViewChild } from '@angular/core';
import Swal from 'sweetalert2';
import mermaid from 'mermaid';
import { DataserviceService } from 'src/app/shared/dataservice.service';
import { MatDialog } from '@angular/material/dialog';
import { AddNodeComponent } from '../common/add-node/add-node.component';
import { NetworkPropsComponent } from '../common/network-props/network-props.component';
import { AddDataComponent } from '../add-data/add-data.component';
import { Location } from '@angular/common';

@Component({
  selector: 'app-new-nettree',
  templateUrl: './new-nettree.component.html',
  styleUrls: ['./new-nettree.component.scss']
})
export class NewNettreeComponent {

  @ViewChild("mermaid", { static: true }) mermaid: ElementRef;

  selectedLinkToEdit: any = "";
  mainIndex: any;
  networkName: any = "";
  templateFileName: any = "";
  // NetworkKnownAs: any = "";
  // NodeKnownAs: any = "";
  // LinkKnownAs: any = "";
  nodes: any = []
  links: any = []
  json: any = {
    "network": {}
  };

  // for single nodes mermaid
  flowChart: any = [];
  config: any = { startOnLoad: false };
  stringFlowChart: any = "";

  unLinkedNodes: any = [];

  // for tree structure 
  upperArr: any = []
  maxLoop: any = 0
  lowerArr: any = []
  network: any
  oldlinks: any = []
  showDialog: boolean = false;
  startpoint = ``
  treeArr: any = []
  loading: boolean = true
  data: any
  linknames: any = []
  layer: any = []
  nextlayer: any = []
  layer2: any = []
  nextlayer2: any = []
  maxLoopArr: any = []

  // template selected
  templateSelected: boolean = false;

  // checking template
  templateFileData: any = [];
  templateName: any;

  unknownLinks: any = []
  changeFocus: any = false
  focusNode: any

  // mermaid
  jsonArr: any = {
    data: [], // Start with an empty array, explicitly typed
    shapes: [],
    position: 'TB'
  }

  // dynamic network key's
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
  showMermaid: boolean = true;
  showUnet: any = false;
  unetArray: any = [];

  showKnownNav: boolean = false;
  unetJson: any = [];

  constructor(
    private http: HttpClient,
    private dataService: DataserviceService,
    public dialog: MatDialog,
    private location: Location,
  ) {
    // this.getAllAssetFiles();


  }

  ngOnInit(): void {
    this.dataService.getRefreshData().subscribe((res: any) => {
      var reload = localStorage.getItem('reload');
      if (reload == "true") {
        // window.location.reload();
        window.location.reload();
      }
    })
    localStorage.setItem('reload', 'true')
    // getting network flow options from dropdown in swal
    this.getNetworkFlowList();

    // Getting data from the dialog box
    this.getDialogData();

    // getting action to add or edit or delete from navbar
    this.gettingActionfromNav();

    this.dataService.getEditPropperty().subscribe((x: any) => {
      if (x[0]) {
        this.crudProperty(x[0])
      }
    })

    // getting default view type from navbar
    this.getDefaultViewFromNav();
    this.getMermaidStatus();
    this.getJsonStatus();
    this.getNettreeStatus();
    this.getKnownNavStatus();

  }

  // sending network props to navbar to display in navbar eg: NetworkKnownAs , NodeKnownAs and LinkKnownAs
  sendNetworkPropsToNavbar() {
    this.dataService.sendnetProps(this.json.network.netprops)
  }

  // ******* updating node *******
  editNode() {
    let selectedNodeName = "";
    Swal.fire({
      title: ``,
      html: `
        <div style="margin-bottom: 10px;">Select node to edit</div>
        <select id="swal-select1" class="customSelect blueBG" style="margin-bottom: 10px;">
          <option value="">Select Option</option>
          ${this.nodes.map((option: any) => `<option>${option.name}</option>`).join('')}
        </select>
        <input id="input-field-1" class="swal2-input yellowBG" placeholder="Enter New Node Name">`,
      showCancelButton: true,
      confirmButtonText: 'Submit',
      confirmButtonColor: 'rgb(138 213 154)',
      preConfirm: () => {
        var oldNode: any = selectedNodeName.trim();
        var newNode: any = document.getElementById('input-field-1') as HTMLInputElement;
        newNode = newNode.value.trim();

        if (oldNode.length == 0 || newNode?.length == 0) {
          Swal.showValidationMessage('All fields are required');
        }

        return { newNode: newNode, oldNode: oldNode };
      },
    }).then((result) => {
      if (result.isConfirmed) {
        const { newNode } = result.value;
        const { oldNode } = result.value;

        // updating node name
        this.nodes.find((x: any, index: any) => {
          if (x.name == oldNode) {
            x.name = newNode;
          }

          if (this.startpoint == oldNode) {
            this.startpoint = newNode;
          }
        })

        this.changeType();
      }
    });

    // prefilling the selcted old node value/name in input field to update new node value
    // Add an event listener to the select element to update the input field
    const selectElement = document.getElementById('swal-select1') as HTMLSelectElement;
    const inputField = document.getElementById('input-field-1') as HTMLInputElement;

    selectElement.addEventListener('change', (event: any) => {
      selectedNodeName = event.target.value; // Store the selected node name
      inputField.value = selectedNodeName; // Prefill the input field
    });
  }

  // ******* delete node *******
  deleteNode() {
    Swal.fire({
      title: ``,
      html: `
      <div style="margin-bottom: 10px;">Select node to delete</div>
      <select id="swal-select1" class="customSelect blueBG" style="margin-bottom: 10px;">
        <option value="">Select Option</option>
        ${this.nodes.map((option: any) => `<option>${option.name}</option>`).join('')}
      </select>`,
      showCancelButton: true,
      confirmButtonText: 'Submit',
      confirmButtonColor: 'rgb(138 213 154)',
      preConfirm: () => {
        var selectedNode = (document.getElementById('swal-select1') as HTMLSelectElement).value;
        selectedNode = selectedNode.trim();

        if (selectedNode.length == 0) {
          Swal.showValidationMessage('All fields are required');
        }

        return { selectedNode: selectedNode };
      },
    }).then((result) => {
      if (result.isConfirmed) {
        const { selectedNode } = result.value;
        // deleting selected node from nodes list
        var index = this.nodes.findIndex((x: any) => x.name == selectedNode)
        this.nodes.splice(index, 1)

        // filtering all the links where the deleted node is not used
        this.oldlinks = this.oldlinks.filter((x: any) => x.leftnode != selectedNode && x.rightnode != selectedNode)

        // updating startpoint if deleted node is first node from node list
        this.startpoint = this?.nodes[0]?.name;
        this.changeType();
      }
    });
  }

  // ******* adding links *******
  addLink() {
    // Swal.fire({
    //   title: ``,
    //   html:
    //     `<select id="swal-select1" class="customSelect greenBG" style="margin-bottom: 10px;">
    //       ${this.nodes.map((option: any) => `<option>${option.name}</option>`).join('')}
    //     </select>
    //     <select id="swal-select2" class="customSelect greenBG">
    //       ${this.nodes.map((option: any) => `<option>${option.name}</option>`).join('')}
    //     </select>`,
    //   showCancelButton: true,
    //   confirmButtonText: 'Submit',
    //   confirmButtonColor: 'rgb(138 213 154)',
    //   preConfirm: () => {

    //     var leftnode = (document.getElementById('swal-select1') as HTMLSelectElement).value;
    //     var rightnode = (document.getElementById('swal-select2') as HTMLSelectElement).value;
    //     leftnode = leftnode.trim();
    //     rightnode = rightnode.trim();

    //     // const label = document.getElementById('input-field-1') as HTMLInputElement;
    //     // const value1 = label.value.trim();

    //     if (!leftnode && !rightnode) {
    //       Swal.showValidationMessage('All fields are required');
    //     }

    //     return { leftnode: leftnode, rightnode: rightnode };
    //   },
    // }).then((result) => {
    //   if (result.isConfirmed) {
    //     // const { label } = result.value;
    //     const { leftnode } = result.value;
    //     const { rightnode } = result.value;

    //     var obj: any = {
    //       "name": `${leftnode}-${rightnode}`,
    //       "leftnode": leftnode,
    //       "rightnode": rightnode,
    //       "lprops": [

    //       ]
    //     }

    //     // checking if same link is exist then modify its name and push into link array
    //     var sameLink = this.oldlinks.findIndex((x: any) => x.leftnode && x.rightnode && x.name == obj.name)
    //     if (sameLink == -1) {
    //       this.links.push(obj);
    //       this.oldlinks.push(obj);
    //     } else {
    //       // ****** adding same link with different incremented name start *******
    //       let suffix = 1;
    //       let newName = obj.name + suffix;
    //       while (this.oldlinks.some((obj: any) => obj.name === newName)) {
    //         suffix++;
    //         newName = obj.name + suffix;
    //       }
    //       obj.name = newName;
    //       this.links.push(obj);
    //       this.oldlinks.push(obj);
    //     }
    //     this.changeType();
    //   }
    // });

    var ob: any = {
      nodes: this.nodes,
      links: this.oldlinks
    }

    var obj = {
      action: 'addLink',
      data: ob
    }
    const dialogRef = this.dialog.open(AddDataComponent, {
      data: obj
    })
    dialogRef.afterClosed().subscribe((result: any) => {
      if (result) {
        // console.log(result)
        this.oldlinks = result.newLinks;
        this.changeType();
      }
    });


  }

  deleteLink() {
    Swal.fire({
      title: `Select link to delete`,
      html:
        `<select id="swal-select1" class="customSelect blueBG" style="margin-bottom: 10px;">
          ${this.oldlinks.map((option: any) => `<option>${option.name}</option>`).join('')}
        </select>`,
      showCancelButton: true,
      confirmButtonText: 'Submit',
      confirmButtonColor: 'rgb(138 213 154)',
      preConfirm: () => {

        var selectedLink = (document.getElementById('swal-select1') as HTMLSelectElement).value;

        selectedLink = selectedLink.trim();

        if (!selectedLink) {
          Swal.showValidationMessage('Please select link');
        }

        return { selectedLink: selectedLink };
      },
    }).then((result) => {
      if (result.isConfirmed) {
        const { selectedLink } = result.value;

        var deleteLinkIndex = this.json.network.links.findIndex((link: any) => link.name == selectedLink)
        if (deleteLinkIndex != -1) {
          this.json.network.links.splice(deleteLinkIndex, 1);
          this.changeType();

        }

      }
    });
  }

  editLink() {
    Swal.fire({
      title: `Select link to edit`,
      html:
        `<select id="swal-select1" class="customSelect blueBG" style="margin-bottom: 10px;">
          ${this.oldlinks.map((option: any) => `<option>${option.name}</option>`).join('')}
        </select>`,
      showCancelButton: true,
      confirmButtonText: 'Submit',
      confirmButtonColor: 'rgb(138 213 154)',
      preConfirm: () => {

        var selectedLink = (document.getElementById('swal-select1') as HTMLSelectElement).value;

        selectedLink = selectedLink.trim();

        if (!selectedLink) {
          Swal.showValidationMessage('Please select link');
        }

        return { selectedLink: selectedLink };
      },
    }).then((result) => {
      if (result.isConfirmed) {
        const { selectedLink } = result.value;
        this.selectedLinkToEdit = selectedLink;
        var matchLinkIndex = this.oldlinks.findIndex((link: any) => link.name == this.selectedLinkToEdit)
        // console.log(this.oldlinks[matchLinkIndex])
        this.editParticularLink(this.oldlinks[matchLinkIndex], matchLinkIndex)
      }
    });
  }

  editParticularLink(link: any, linkIndex: any) {
    // Swal.fire({
    //   title: `Edit link`,
    //   html:
    //     `<select id="swal-select1" class="customSelect blueBG" style="margin-bottom: 10px">
    //     ${this.nodes.map((option: any) => `<option ${option.name === link.leftnode ? 'selected' : ''}>${option.name}</option>`).join('')}
    //   </select>
    //   <select id="swal-select2" class="customSelect blueBG">
    //     ${this.nodes.map((option: any) => `<option ${option.name === link.rightnode ? 'selected' : ''}>${option.name}</option>`).join('')}
    //   </select>`,
    //   showCancelButton: true,
    //   confirmButtonText: 'Submit',
    //   confirmButtonColor: 'rgb(138 213 154)',
    //   preConfirm: () => {

    //     var leftnode = (document.getElementById('swal-select1') as HTMLSelectElement).value;
    //     var rightnode = (document.getElementById('swal-select2') as HTMLSelectElement).value;
    //     leftnode = leftnode.trim();
    //     rightnode = rightnode.trim();

    //     // const label = document.getElementById('input-field-1') as HTMLInputElement;
    //     // const value1 = label.value.trim();

    //     if (!leftnode && !rightnode) {
    //       Swal.showValidationMessage('All fields are required');
    //     }

    //     return { leftnode: leftnode, rightnode: rightnode };
    //   },
    // }).then((result) => {
    //   if (result.isConfirmed) {
    //     // const { label } = result.value;
    //     const { leftnode } = result.value;
    //     const { rightnode } = result.value;

    //     var obj: any = {
    //       "name": `${leftnode}-${rightnode}`,
    //       "leftnode": leftnode,
    //       "rightnode": rightnode,
    //       "lprops": [

    //       ]
    //     }

    //     this.oldlinks.splice(linkIndex, 1)
    //     setTimeout(() => {
    //       this.oldlinks.push(obj);
    //       this.changeType();
    //     }, 200);

    //   }
    // });

    var ob = {
      action: 'edit',
      data: {
        obj: link,
        links: this.oldlinks,
        nodes: this.nodes
      }
    }
    const dialogRef = this.dialog.open(AddDataComponent, {
      data: ob
    })
    dialogRef.afterClosed().subscribe((result: any) => {
      if (result) {
        this.oldlinks = result.newLinks;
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
        this.getData();
      }
    });

  }

  // adding nprops
  addnprop(nodeName: any) {
    Swal.fire({
      title: `Enter nprop of ${nodeName}`,
      html:
        '<input id="input-field-1" class="swal2-input" placeholder="key">' +
        '<input id="input-field-2" class="swal2-input" placeholder="Value">',
      showCancelButton: true,
      confirmButtonText: 'Submit',
      confirmButtonColor: 'rgb(138 213 154)',
      didOpen: () => {
        // Add focus to the first input field when the modal opens
        const keyInput = document.getElementById('input-field-1') as HTMLInputElement;
        keyInput.focus();
        keyInput.addEventListener('keyup', (event) => {
          if (event.key === 'Enter') {
            event.preventDefault();
            const valueInput = document.getElementById('input-field-2') as HTMLInputElement;
            valueInput.focus();
          }
        });
        const valueInput = document.getElementById('input-field-2') as HTMLInputElement;
        valueInput.addEventListener('keyup', (event) => {
          if (event.key === 'Enter') {
            event.preventDefault();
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
      },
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
        var nodeIndex = this.nodes.findIndex((x: any) => x.name == nodeName);
        // Handle the input values here
        const existingItemIndex = this.nodes[nodeIndex].nprops.findIndex(
          (obj: any) => obj.hasOwnProperty(key)
        );
        if (existingItemIndex == -1) {
          const obj: any = {};
          obj[key] = value;
          this.nodes[nodeIndex].nprops.push(obj);
        } else {
          Swal.fire({
            icon: 'error',
            title: 'Error!',
            text: 'nprop already exists',
          });
        }
      }
    });
  }

  // ***************** for tree structure ******************
  changeType() {
    this.startpoint = this.nodes[0]?.name;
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
    this.mainUpperLower = [];
    this.templateSelected = false;

    this.getData();
  }

  getData() {
    // console.log('delete')
    // console.log('links', this.oldlinks)
    this.data = this.json;
    this.json.network.nodes = this.nodes;
    this.json.network.links = this.oldlinks;
    this.network = this.json.network;

    this.links = this.oldlinks;
    this.oldlinks = JSON.parse(JSON.stringify(this.oldlinks));
    this.unetArray = this.json;
    this.unetArray.network.links = this.oldlinks;
    this.getUnLinkedNodes();
    this.createMermaidJsonArr();

    // if showKnownNav view is opened / true
    if (this.showKnownNav == true) {
      this.getKnownNavStatus();
    }

    if (this.changeFocus) {

      this.mainUpperLower = [];
      this.superArray.map((x: any, mind: any) => {
        let findd: any = x.network.nodes.find((f: any) => f.name == this.focusNode)
        let findIndex: any = x.network.nodes.findIndex((ff: any) => ff.name == this.focusNode)
        // removed the matched node from nodes 
        if (findIndex != -1) {
          x.network.nodes.splice(findIndex, 1)
        }

        // pushing or adding focused node in the first index so that we can use that focused node as startPoint
        if (findd) {
          x.network.nodes.unshift({ name: this.focusNode, nprops: [] })
        }
        let links: any = []

        x.network.nodes.map((m: any) => {
          let filterlinks: any = this.oldlinks.filter((flinks: any) => flinks.leftnode == m.name || flinks.rightnode == m.name)
          // console.log("filterlinks = ", filterlinks)
          filterlinks.map((link: any) => {
            // link.parentName = this.focusNode
            // console.log('linssss', link)

            // checking link already exist or not
            let index: any = links.findIndex((ff: any) => ff.name == link.name)
            if (index == -1) {
              links.push(link)
            }
          })
        })
        this.links = links
        // console.log('nodes = ', x.network.nodes)
        // console.log('linss = ', links)
        this.maxNumberLinks(x.network.nodes, links, ``);
        this.getDiffMaxLoops(x.network.nodes, mind);
      })
      this.changeFocus = false
    }
    else {
      // console.log("this.superArray = ", this.superArray)

      this.mainUpperLower = [];
      this.superArray.map((x: any, ind: any) => {
        this.links = x.network.links;
        this.maxNumberLinks(x.network.nodes, x.network.links, ``);
        this.getDiffMaxLoops(x.network.nodes, ind);
      })
    }

    // this.maxNumberLinks(this.nodes, this.links, ``);

  }

  maxNumberLinks(nodes: any, links: any, startpoint: any) {

    // console.log(  nodes, 'nodes')
    // console.log(startpoint, 'startpoint')
    // this.getUnLinkedNodes();
    // console.log(this.superArray, 'superArray')
    if (this.superArray.length > 1) {
      this.treeArr = [];
      this.upperArr = [];
      this.lowerArr = [];

      this.startpoint = nodes[0].name;
    }
    else {
      this.mainUpperLower = []
      this.startpoint = nodes[0].name
    }
    // console.log(this.startpoint)
    let maxcount = 0;
    let nodeArr: any = [];
    let arr: any = [];
    // get start node and links
    nodes.map((node: any, index: any) => {
      let maxLinks: any = links.filter((link: any) => link.leftnode == node.name || link.rightnode == node.name)
      if (maxcount < maxLinks.length && !startpoint) {
        maxcount = maxLinks.length;
      }

      nodeArr.push(node.name)
      arr.push({ name: node.name, links: maxLinks, linkCount: maxLinks.length })
    })

    if (startpoint) {
      this.startpoint = startpoint;
    }

    let obj: any = {};
    this.nextlayer = [this.startpoint];
    let allLinks: any;
    let index = 0;

    // console.log(this.nextlayer, 'this.nextlayer');
    // get link connections and max count of layer from start


    while (this.links.length) {
      this.layer = JSON.parse(JSON.stringify(this.nextlayer));
      // console.log(this.layer, 'layer')
      this.nextlayer = []
      if (this.layer.length) {
        this.layer.map((name: any) => {
          obj = {
            name: name,
            above: [],
            below: []
          }
          allLinks = this.links?.filter((link: any) => link?.leftnode == name || link?.rightnode == name)

          allLinks.map((a: any) => {
            this.checktree(a, name, obj)
          })

          // console.log('objjjjjj', obj)

          // updating obj inside treeArr if same obj is present 
          // console.log(this.treeArr, 'this.treeArr')
          if (this.treeArr.length) {
            var ind = this.treeArr.findIndex((tr: any) => tr.name == obj.name)
            // console.log(ind)

            if (ind == -1) {
              this.treeArr.push(obj)
            } else {
              this.treeArr[ind] = obj;
            }
          } else {
            this.treeArr.push(obj)
          }
        })
      } else {
        // exiting from loop when unlinked nodes are linked without sequence
        this.links = [];
      }

      index++
    }
    // console.log('treeArr', this.treeArr)
    // get upper and lower arrays
    if (this.treeArr.length && index) {
      this.maxLoop = index - 1
      // console.log("index = ", index)
      // console.log("this.maxLoop = ", this.maxLoop)
      this.linknames = []
      let tree = this.treeArr.find((t: any) => t.name == this.startpoint)
      tree.above.map((tr: any) => {
        this.createLinkArray(tr.leftnode, tr, index, this.startpoint, 'above', 'above')
      })
      tree.below.map((tr: any) => {
        this.createLinkArray(tr.rightnode, tr, index, this.startpoint, 'below', 'below')
      })

      // console.log(this.upperArr, 'upper', this.lowerArr, 'lower')

      if (this.superArray.length > 1) {
        // console.log('aaaaa')
        var obj2: any = {
          "upperArr": this.upperArr,
          "lowerArr": this.lowerArr,
          "startpoint": this.startpoint
        }
        this.mainUpperLower.push(obj2)
      } else {
        this.mainUpperLower = [];
        var obj2: any = {
          "upperArr": this.upperArr,
          "lowerArr": this.lowerArr,
          "startpoint": this.startpoint
        }
        this.mainUpperLower.push(obj2)
      }


      // console.log(this.mainUpperLower, 'mainUpperLower')
      // console.log(this.superArray)
    }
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

    // (arrtype == 'above') ? this.upperArr.push(tr) : this.lowerArr.push(tr)

    if (arrtype == 'above') {
      // updating tr inside upperArr if same tr is present 
      if (this.upperArr.length) {
        var ind = this.upperArr.findIndex((tr2: any) => tr2.name == tr.name)
        if (ind == -1) {
          this.upperArr.push(tr)
        } else {
          // removing old tr and pushing new tr
          this.upperArr.splice(ind, 1)
          this.upperArr.push(tr)
        }
      } else {
        this.upperArr.push(tr)
      }
    } else {
      // updating tr inside upperArr if same tr is present 
      if (this.lowerArr.length) {
        var ind = this.lowerArr.findIndex((tr3: any) => tr3.name == tr.name)
        if (ind == -1) {
          this.lowerArr.push(tr)
        } else {
          // removing old tr and pushing new tr
          this.lowerArr.splice(ind, 1)
          this.lowerArr.push(tr)
        }
      } else {
        this.lowerArr.push(tr)
      }
    }

    if (ob && ob.below && ob.below.length && maxIndex > 0) {
      ob.below.map((a: any) => {
        if (this.linknames.indexOf(a.name) == -1)
          this.createLinkArray(a.rightnode, a, maxIndex, name, 'below', arrtype)
      })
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

  checkLineConnect(obj: any, index: number, arr: any, ins: number, maxLoop: any) {

    let symbol = ``
    let parentobj: any
    let i = index
    let j = index
    let checktype = ``
    let spacecount = maxLoop - (obj.spaces + ins)

    if (obj.type == 'above') {
      i++
      while (!parentobj && i <= arr.length) {
        if (arr[i] && arr[i].spaces == (obj.spaces + spacecount)) {
          parentobj = arr[i]
        }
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

    if (!parentobj && obj.type == 'above') {
      return true
    }
    else if (!parentobj && obj.type == 'below') {
      return false
    }
    else if (!checktype.length && obj.type != parentobj.type) {
      if (ins == 0 && maxLoop == 1) {
      }
      return true
    }
    else if (checktype.length && obj.type == parentobj.type) {
      return true
    }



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

  expandClick(index: number, type: string, mainIndex: any) {
    // console.log(this.upperArr[index])
    // console.log(this.lowerArr[index])
    // console.log(type)

    if (type == 'above') {
      // this.upperArr[index].isExpand = !this.upperArr[index].isExpand
      this.mainUpperLower[mainIndex].upperArr[index].isExpand = !this.mainUpperLower[mainIndex].upperArr[index].isExpand
      this.findParent(this.mainUpperLower[mainIndex].upperArr, this.mainUpperLower[mainIndex].upperArr[index], index);
    } else {
      this.mainUpperLower[mainIndex].lowerArr[index].isExpand = !this.mainUpperLower[mainIndex].lowerArr[index].isExpand
      this.findParent(this.mainUpperLower[mainIndex].lowerArr, this.mainUpperLower[mainIndex].lowerArr[index], index);
    }
  }

  // expand and show function
  async findParent(data: any[], e: any, index: any) {
    // console.log(data);
    // console.log(e);
    // console.log(index);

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

  checkExtended(obj: any, mainIndex: any) {

    // console.log(this.mainUpperLower[mainIndex].upperArr.find((ua: any) => (ua.leftnode == checkName || ua.rightnode == checkName) && ua.spaces > obj.spaces))
    this.mainIndex = mainIndex;
    let checkName = obj.type == 'above' ? obj.leftnode : obj.rightnode

    let checkUpperArr = this.mainUpperLower[mainIndex].upperArr.find((ua: any) => (ua.leftnode == checkName || ua.rightnode == checkName) && ua.spaces > obj.spaces)
    if (!checkUpperArr || checkUpperArr == undefined) {
      checkUpperArr = this.mainUpperLower[mainIndex].lowerArr.find((ua: any) => (ua.leftnode == checkName || ua.rightnode == checkName) && ua.spaces > obj.spaces)
    }

    return checkUpperArr
  }

  openDialog(obj: any, arr: any, index: any, type: any, mainIndex: any) {
    this.mainIndex = mainIndex;
    var sendingData: any = {
      obj, arr,
      network: this.network,
      nodes: this.nodes,
      index: index,
      type: type,
      upperArr: arr,
      lowerArr: arr,
      links: this.oldlinks
    }
    this.dataService.transferDialogData(sendingData);
    this.showDialog = true;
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


  // mermaid flow
  createMermaidJsonArr() {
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
    }, 400)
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

  // THIS FUNCTION IS COMMON FOR ALL THIS FUNCTION GIVING DATA WHICH IS COMING FROM POPUP COMPONENT
  getDialogData() {
    this.dataService.sharedData$
      .subscribe({
        next: (result: any) => {
          var currentUrl: any = this.location.path();
          if (currentUrl == "/newNettree") {

            if (result?.action == "delete") {
              if (result?.data) {
                // console.log(result, 'link is getting deleted')
                // console.log('this.oldlink', this.oldlinks)
                // console.log('this.linkss', this.links)
                // let findIndex: any = this.oldlinks.findIndex((f: any) => f.name == result.link.name)
                // this.oldlinks.splice(findIndex, 1)
                // return
                // console.log('linkkkk', this.oldlinks)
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
                this.unetArray = this.data;
                this.unetArray.network.links = this.oldlinks;

                // return
                this.createMermaidJsonArr()
                this.getData()
                //   this.maxNumberLinks(this.nodes, this.links, this.startpoint)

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
              this.unetArray = this.data;
              this.unetArray.network.links = this.oldlinks;
              this.getData()
              // this.createMermaidJsonArr()
              // this.maxNumberLinks(this.nodes, this.links, this.startpoint)

            } else if (result?.action == "expandCollapse") {
              this.expandClick(result?.index, result?.type, this.mainIndex);
            } else if (result?.action == "changeFocus") {
              this.startpoint = result?.newStartPoint;
              this.focusNode = this.startpoint
              this.changeFocus = true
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
              //   this.maxNumberLinks(this.nodes, this.links, this.startpoint);
              this.getData()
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
              this.unetArray = this.data;
              this.unetArray.network.links = this.oldlinks;
              this.createMermaidJsonArr()
              this.maxNumberLinks(this.nodes, this.links, this.startpoint)
            }
          }

        },
        error: (error: any) => {
          console.error('Error in subscription:', error);
        }

      })
  }


  closeMenu() {
    // $event.preventDefault();
    // this.menuTrigger.closeMenu();
  }

  doSomething($event: any) {
    $event.stopPropagation();
  }

  // getting command to add, edit and delete from navbar
  gettingActionfromNav() {
    this.dataService.getActionFromNavbar().subscribe((res: any) => {
      var action = res;
      if (action == "addNode") {
        this.AddNodeDialog();
      }
      else if (action == "editNode") {
        if (this.nodes?.length) {
          this.editNode();
        } else {
          Swal.fire({
            title: 'Error!',
            text: 'Please add nodes to edit node value',
            icon: 'error'
          })
        }
      }
      else if (action == "deleteNode") {
        if (this.nodes?.length) {
          this.deleteNode();
        } else {
          Swal.fire({
            title: 'Error!',
            text: 'Please add nodes to delete',
            icon: 'error'
          })
        }
      }
      else if (action == "addLink") {
        if (this.nodes?.length) {
          this.addLink();
        } else {
          Swal.fire({
            title: 'Error!',
            text: 'Please add nodes to make links',
            icon: 'error'
          })
        }
      }
      else if (action == "deleteLink") {
        if (this.oldlinks?.length) {
          this.deleteLink();
        } else {
          Swal.fire({
            title: 'Error!',
            text: 'No links available',
            icon: 'error'
          })
        }
      }
      else if (action == "editLink") {
        if (this.oldlinks?.length) {
          this.editLink();
        } else {
          Swal.fire({
            title: 'Error!',
            text: 'No links available',
            icon: 'error'
          })
        }
      }
      else if (action == "addNetwork") {
        const dialogRef = this.dialog.open(NetworkPropsComponent, {
          data: {
            action: "addNetwork",
            json: this.json
          },
          disableClose: true, // This prevents closing when clicking outside
        });

        dialogRef.afterClosed().subscribe(result => {
          if (result) {
            this.json.network.name = result.network.name;
            this.networkName = result.network.name;
            this.json.network.netprops = result.network.netprops;
          }
        });
      }
      else if (action == "editNetwork") {
        this.editNetwork();
      }
      else if (action == "deleteNetwork") {
        const dialogRef = this.dialog.open(NetworkPropsComponent, {
          data: {
            action: "deleteNetwork",
            json: this.json
          },
          disableClose: true, // This prevents closing when clicking outside
        });

        dialogRef.afterClosed().subscribe(result => {
          if (result) {
            this.json.network.name = result.network.name;
            this.networkName = result.network.name;
            this.json.network.netprops = result.network.netprops;
          }
        });
      }
    });
  }

  // checking if any node is not selected with any other node than push that node into unLinkedNode array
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

    // console.log("unlinkednodes = ", this.unLinkedNodes);
    // console.log("oldlinks = ", this.oldlinks);



    // ********************
    let links: any
    let foundd: any
    var mainArr: any = [];
    var newArr: any = []
    let found: any
    let foundInd: any
    this.superArray = []

    // console.log('ddddddddddddd', this.oldlinks)
    // console.log("mainarr = ", mainArr)
    this.oldlinks.forEach((link: any) => {

      let found = false;

      for (const arr of mainArr) {
        if (arr.some((item: any) => ((link.leftnode == item.leftnode || (link.leftnode == item.rightnode)) || ((link.rightnode == item.leftnode) || (link.rightnode == item.rightnode))))) {
          arr.push(link);
          //  console.log(arr)
          found = true;
          break;
        }
      }
      if (!found) {
        mainArr.push([link]);
        // console.log('-------------------------', mainArr)
      }
      links = link
    });
    var ultimateArray: any = []
    var compareArray: any = []
    var currentArray: any = []
    for (let i = 0; i < mainArr.length; i++) {
      currentArray = mainArr[i];
      // console.log('currentArray', currentArray)

      for (let j = i + 1; j < mainArr.length; j++) {
        compareArray = mainArr[j];
        // console.log('compareArray', compareArray)
        if (currentArray && currentArray.length) {
          currentArray.forEach((item1: any) => {
            if (compareArray && compareArray.length) {
              compareArray.forEach((item2: any) => {
                if ((item1.leftnode === item2.leftnode || item1.leftnode === item2.rightnode) || (item1.rightnode === item2.leftnode || item1.rightnode === item2.rightnode)) {
                  // Merge arrays if leftnode or rightnode match
                  currentArray.push(...compareArray);
                  ultimateArray.push(currentArray);

                  // Remove the compared array
                  // console.log('mainnnn', mainArr)
                  // console.log('j', mainArr[j])
                  mainArr.splice(j, 1);
                  // Decrement j to account for the removed array
                  j--;
                  // Break out of the inner loop since we found a match
                  return;
                }
              });
            }
          });
        }
      }
    }

    // console.log(ultimateArray, 'ultimateArray');


    const uniqueMainArr: any[][] = Array.from(new Set(ultimateArray.map((arr: any) => JSON.stringify(arr))))
      .map((str: any) => JSON.parse(str));
    // console.log(uniqueMainArr, 'uniqueMainArr');
    if (uniqueMainArr.length > 0) {
      const uniqueArrays = uniqueMainArr.map(subArr => {
        const uniqueObjects = Array.from(new Set(subArr.map((obj: any) => JSON.stringify(obj))))
          .map((str: any) => JSON.parse(str));
        return uniqueObjects;
      });

      uniqueArrays.forEach(uniqueArray => {
        // console.log(uniqueArray);
        mainArr.push(uniqueArray);
      });

      // console.log(uniqueArrays);

    }
    mainArr = Array.from(new Set(mainArr.map((arr: any) => JSON.stringify(arr))))
      .map((str: any) => JSON.parse(str));


    // console.log('mainnnn', mainArr);



    //  console.log('0000000000000000000', links)
    // console.log('mainArrLenght', mainArr)
    // making super array to show the structure of all links in html
    if (this.oldlinks.length) {
      this.superArray = [];

      // console.log('latest mainarr = ', mainArr)

      mainArr.map((item: any, index: any) => {
        // console.log('itemm', item)
        // removing nodes which hare not used in links
        var nodes: any = [];
        // console.log('json', this.json.network)
        this.json.network.nodes.map((x: any) => {
          item.map((obj: any) => {
            // console.log('obj', obj)
            newArr.push
            if (x.name == obj.leftnode || x.name == obj.rightnode) {
              // if already exist then dont push same node
              var sameIndex = nodes.findIndex((arr: any) => arr.name == x.name);
              if (sameIndex == -1) {
                nodes.push(x)
              }
            }
          })
        })
        // console.log(nodes, 'nodes')
        // this.superArray.map((m: any, index: any) => {
        //   foundInd = index
        //   foundd = m.network.nodes.find((f: any) => f.name == links.leftnode || f.name == links.rightnode)
        //   if (foundd) {
        //     if (foundd.name == links.leftnode) {
        //       var sameIndex = m.network.nodes.findIndex((arr: any) => arr.name == foundd.name);
        //       // if (sameIndex == -1) {
        //       //   nodes.push({ name: links.rightnode })
        //       // }
        //     } else if (foundd.name == links.rightnode) {
        //       var sameIndex = m.network.nodes.findIndex((arr: any) => arr.name == foundd.name);
        //       // if (sameIndex == -1) {
        //       //  nodes.push({ name: links.leftnode })
        //       // }

        //     }


        //   }
        // })
        // console.log('nodess', nodes)
        found = {
          "network": {
            "name": this.json.network.name,
            "netprops": this.json.network.netprops,
            "nodes": nodes,
            "links": item
          }
        }

        // console.log(found);

        // return

        this.superArray.push(found)
        // console.log('superArray', this.superArray)


        // console.log('foundd', foundd)
        // if (!foundd) {
        // 
        // } else {
        //   console.log(foundInd)
        //   console.log(this.superArray)
        //   this.superArray[foundInd].network.nodes = nodes
        // }

      })


    }

    // console.log("superArray = ", this.superArray);


    // ********************
  }

  makeLink(nodeName: any, positionType: any, nodeCenterOrOther: any) {
    // console.log(nodeName, 'nodeName');
    // console.log(positionType, 'positionType');
    // console.log(nodeCenterOrOther, 'nodeCenterOrOther');
    var selectType: any;
    if (positionType == "below") {
      selectType = "Link Out"
    } else if (positionType == "above") {
      selectType = "Link In"
    }
    // if (positionType == "below") {
    //   selectType = "Link In"
    // } else if (positionType == "above") {
    //   selectType = "Link Out"
    // }

    // this is for only when user add link in or out with first node
    // if (nodeCenterOrOther == "centerNode" && positionType == "below") {
    //   selectType = "Link Out"
    // } else if (nodeCenterOrOther == "centerNode" && positionType == "above") {
    //   selectType = "Link In"
    // }

    if (this.nodes) {
      // showing all nodes except selected node
      // const nodes = this.nodes.filter((x: any) => x.name !== nodeName);
      const nodes = this.nodes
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
          didOpen: () => {
            const key = document.getElementById('label-input') as HTMLInputElement;
            key.addEventListener('keyup', (event) => {
              if (event.key === 'Enter') {
                Swal.clickConfirm();
              }
            });
            // Set focus to the input field when the modal opens
            key.focus();
          },
          focusConfirm: false, // Disable the default focus on the "Confirm" button
          preConfirm: () => {
            // Handle Enter key press navigation
            selectedOption = (document.getElementById('swal-select') as HTMLSelectElement).value;
            var label = (document.getElementById('label-input') as HTMLInputElement).value;
            selectedOption = selectedOption.trim();
            label = label.trim();

            if (!selectedOption) {
              Swal.showValidationMessage('Node must be selected');
              return;
            }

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

            // checking if same link is exist then modify its name and push into link array
            var sameLink = this.oldlinks.findIndex((x: any) => x.name == linkName)
            if (sameLink == -1) {
              this.oldlinks.push(obj);
              // this.getData();
              this.changeType();
            } else {
              // ****** adding same link with different incremented name start *******
              let suffix = 1;
              let newName = obj.name + suffix;
              while (this.oldlinks.some((obj: any) => obj.name === newName)) {
                suffix++;
                newName = obj.name + suffix;
              }
              obj.name = newName;
              this.oldlinks.push(obj);
              // this.getData();
              this.changeType();
            }

          },
        });
      }
    }
  }

  getNetworkFlowList() {
    // getting network flow options from file
    this.http.get("assets/networkflow.unet").subscribe((data: any) => {
      data?.network?.nodes.map((x: any) => {
        x?.nprops?.map((x2: any) => {
          if (x2.nflow == true) {
            this.networkFlowData.push(x)
          }
        })
      })
      this.addNetwork();
    })

  }

  // network flow
  changeNetworkFlow() {
    // console.log(this.networkFlow)
    var networkFlowPresent = this.json?.network?.netprops?.findIndex((obj: any) => obj.hasOwnProperty('networkFlow'));
    if (networkFlowPresent != undefined) {
      this.json.network.netprops.map((x: any) => {
        if (x.networkFlow) {
          x.networkFlow = this.networkFlow
        }
      })

      this.json.network.netprops.map((x: any) => {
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
      if (this.json.network.netprops) {
        this.json.network.netprops.push(obj)
      } else {
        this.json.network.netprops = obj;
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
              } else {
                // filtering template spec
                this.tempSpecData.push(x.rightnode)
              }
            })
          }
        });
      })
    }

  }

  changeTempSpec() {
    var obj = {
      tempSpec: this.tempSpec
    }
    var templateSepcPresent = this.json?.network?.netprops?.findIndex((obj: any) => obj.hasOwnProperty('tempSpec'));
    if (templateSepcPresent == -1) {
      this.json.network.netprops.push(obj)
    } else {
      for (const obj of this.json?.network?.netprops) {
        if ("tempSpec" in obj) {
          obj.tempSpec = this.tempSpec;
        }
      }
    }

    this.http.get(`assets/templates/${this.tempSpec}.unet`).subscribe((data: any) => {
      this.tempFileData = data;
      this.fillnetPropAccToTemplateFile();
    })
  }


  // making netProps according to template file data
  fillnetPropAccToTemplateFile() {
    this.mandatoryNetProps = [];
    this.tempFileData.network.nodes.map((x: any) => {
      // adding required netProp keys and values coming from template file
      if (x.name == "requiredNetprops") {
        x?.nprops?.forEach((obj: any, index: any) => {
          // Get the key name using Object.keys() and assuming there's only one key in each object
          var keys: any = Object.keys(obj);
          var value: any = Object.values(obj);
          keys = keys[0];
          value = value[0];
          var obj: any = {
            "key": keys,
            "value": value,
            "required": true
          }
          this.mandatoryNetProps.push(obj)
        })
      }
      // adding optional netProp keys and values coming from template file
      else if (x.name == "optionalNetprops") {
        x?.nprops?.forEach((obj: any) => {
          // Get the key name using Object.keys() and assuming there's only one key in each object
          var keys: any = Object.keys(obj);
          var value: any = Object.values(obj);
          keys = keys[0];
          value = value[0];
          var obj: any = {
            "key": keys,
            "value": value,
            "required": false
          }
          this.mandatoryNetProps.push(obj)
        })
      }
    })

  }

  AddNodeDialog(): void {
    const dialogRef = this.dialog.open(AddNodeComponent, {
      data: { node: this.nodes, type: 'NewTree' },

    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        if (result.nodes) {
          this.nodes = result.nodes;
          this.changeType();
        }
      }
    });
  }

  addNetwork(): void {
    const dialogRef = this.dialog.open(NetworkPropsComponent, {
      data: {
        action: "add",
        json: this.json
      },
      disableClose: true, // This prevents closing when clicking outside
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        // showing view on right panel on the basis of default alternate view key value
        if (result.network.netprops) {
          result.network.netprops.map((prop: any) => {
            let key = Object.keys(prop)[0]; // Get the key from the object
            let value = prop[key];          // Get the corresponding value
            if (key == "Default Alternate View") {

              if (value == "Network File") {
                this.showNetworkFile = true;
                this.showMermaid = false;
                this.showUnet = false;
                this.showKnownNav = false;
              }
              else if (value == "Mermaid") {
                this.showMermaid = true;
                this.showNetworkFile = false;
                this.showUnet = false;
                this.showKnownNav = false;
              }
            }
          })
        }
        this.json.network.name = result.network.name;
        this.networkName = result.network.name;
        this.json.network.netprops = result.network.netprops;
        this.AddNodeDialog();
      }
    });
  }

  editNetwork() {
    const dialogRef = this.dialog.open(NetworkPropsComponent, {
      data: {
        action: "edit",
        json: this.json
      },
      disableClose: true, // This prevents closing when clicking outside
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {

        result.network.netprops.map((prop: any) => {
          let key = Object.keys(prop)[0]; // Get the key from the object
          let value = prop[key];          // Get the corresponding value
          if (key == "Default Alternate View") {

            if (value == "Network File") {
              this.showNetworkFile = true;
              this.showMermaid = false;
              this.showUnet = false;
              this.showKnownNav = false;
            }
            else if (value == "Mermaid") {
              this.showMermaid = true;
              this.showNetworkFile = false;
              this.showUnet = false;
              this.showKnownNav = false;
            }
          }
        })

        this.json.network.name = result.network.name;
        this.networkName = result.network.name;
        this.json.network.netprops = result.network.netprops;
        // if showKnownNav view is opened / true
        if (this.showKnownNav == true) {
          this.getKnownNavStatus();
        }
      }
    });
  }

  crudProperty(property: any) {
    var action: any;
    if (property.action == "add") {
      action = "addProperty";
    } else if (property.action == "edit") {
      action = "editProperty";
    } else if (property.action == "delete") {
      action = "deleteProperty";
    }

    const dialogRef = this.dialog.open(NetworkPropsComponent, {
      data: {
        action: action,
        json: this.json,
        property: property
      },
      disableClose: true, // This prevents closing when clicking outside
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        // console.log(result)
        // console.log(this.json)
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

  getDefaultViewFromNav() {
    this.dataService.getDefaultView().subscribe((res: any) => {
      if (res == "Network File") {
        this.showNetworkFile = true;
        if (this.showNetworkFile) {
          this.showMermaid = false;
          this.showUnet = false;
        }
      } else if (res == "Mermaid") {
        this.showMermaid = true;
        if (this.showMermaid) {
          this.showNetworkFile = false;
          this.showUnet = false;
        }
      }
    })
  }

  // closeNettreeFile() {
  //   this.showNetworkFile = false;
  // }

  // closeMermaid() {
  //   this.showMermaid = false;
  // }

  closeKnownNav() {
    this.showKnownNav = false;
  }

  getNettreeStatus() {
    this.dataService.getNettreeStatus().subscribe((res: any) => {
      this.showNetworkFile = res;
      // console.log('showNetworkFile = ', this.showNetworkFile)
      if (this.showNetworkFile) {
        this.showMermaid = false;
        this.showUnet = false;
        this.showKnownNav = false;
      }
    });
  }

  getMermaidStatus() {
    this.dataService.getMermaidStatus().subscribe((res: any) => {
      this.showMermaid = res;
      // console.log('showMermaid = ', this.showMermaid)
      if (this.showMermaid) {
        this.showNetworkFile = false;
        this.showUnet = false;
        this.showKnownNav = false;
      }
    });
  }

  getJsonStatus() {
    this.dataService.getJsonStatus().subscribe((res: any) => {
      this.showUnet = res;
      this.unetArray = this.json
      this.unetArray.network.links = this.oldlinks;
      if (this.showUnet) {
        this.showNetworkFile = false;
        this.showMermaid = false;
        this.showKnownNav = false;
      }
    })
  }

  getKnownNavStatus() {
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

  getDiffMaxLoops(nodes: any, ind: any) {
    // console.log("****************************************")

    var startpoint: any = "";
    var links: any = [];

    let nodeArr: any = [];
    let arr: any = [];
    this.layer = [];

    // getting links matching with nodes
    links = this.oldlinks.filter((link: any) => nodes.some((node: any) => node.name === link.leftnode) &&
      nodes.some((node: any) => node.name === link.rightnode))

    // console.log("links = ", links)

    if (this.superArray.length > 1) {
      this.startpoint = nodes[0].name;
    }
    else {
      this.startpoint = nodes[0].name
    }

    // console.log("this.startpoint 2 = ", this.startpoint)

    // get start node and links
    nodes.map((node: any) => {
      let maxLinks: any = links.filter((link: any) => link.leftnode == node.name || link.rightnode == node.name);
      nodeArr.push(node.name);
      arr.push({ name: node.name, links: maxLinks, linkCount: maxLinks.length });
    })

    if (startpoint) {
      this.startpoint = startpoint;
    }

    let obj: any = {};
    this.nextlayer2 = [this.startpoint];
    let allLinks: any;
    let index = 0;

    // console.log('nextlayer 2 = ', nextlayer);

    // get link connections and max count of layer from start
    // console.log(links, 'links');

    var treeArr: any = []


    var maxLoop: any = 0

    // get link connections and max count of layer from start

    while (links.length) {
      this.layer2 = JSON.parse(JSON.stringify(this.nextlayer2));
      // console.log('layer 2 = ', this.layer2)
      this.nextlayer2 = []
      if (this.layer2.length) {
        this.layer2.map((name: any) => {
          obj = {
            name: name,
            above: [],
            below: []
          }
          allLinks = links?.filter((link: any) => link?.leftnode == name || link?.rightnode == name)

          allLinks.map((a: any) => {
            this.checktree2(a, name, obj, links)
          })

          // console.log('objjjjjj', obj)

          // updating obj inside treeArr if same obj is present 
          // console.log(treeArr, 'treeArr')
          if (treeArr.length) {
            var ind = treeArr.findIndex((tr: any) => tr.name == obj.name)
            // console.log(ind)

            if (ind == -1) {
              treeArr.push(obj)
            } else {
              treeArr[ind] = obj;
            }
          } else {
            treeArr.push(obj)
          }
        })
      } else {
        // exiting from loop when unlinked nodes are linked without sequence
        links = [];
      }

      index++
    }
    // console.log('treeArr', treeArr)
    // get upper and lower arrays
    if (treeArr.length && index) {
      maxLoop = index - 1

      // console.log("maxLoop = ", maxLoop)

      this.mainUpperLower[ind]["maxLoop"] = maxLoop;
      // console.log(this.mainUpperLower)
    }

  }

  checktree2(a: any, startpoint: string, obj: any, links: any) {
    if (a.leftnode == startpoint) {
      if (this.layer2.indexOf(a.rightnode) == -1 && this.nextlayer2.indexOf(a.rightnode) == -1)
        this.nextlayer2.push(a.rightnode)
      obj.below.push(a)
    } else {
      if (this.layer2.indexOf(a.leftnode) == -1 && this.nextlayer2.indexOf(a.leftnode) == -1)
        this.nextlayer2.push(a.leftnode)
      obj.above.push(a)
    }
    let index = links.findIndex((l: any) => l.name == a.name)
    links.splice(index, 1)
    return obj
  }

  ngOnDestroy() {
    localStorage.removeItem('reload')
  }



}

