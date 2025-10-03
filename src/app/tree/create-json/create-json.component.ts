import { HttpClient } from '@angular/common/http';
import { Component, ElementRef, OnInit, QueryList, Renderer2, ViewChild, ViewChildren } from '@angular/core';
import { DataserviceService } from 'src/app/shared/dataservice.service';
import Swal from 'sweetalert2'
@Component({
  selector: 'app-create-json',
  templateUrl: './create-json.component.html',
  styleUrls: ['./create-json.component.scss']
})
export class CreateJsonComponent implements OnInit {

  @ViewChildren('keyInput', { read: ElementRef }) keyInputs: QueryList<ElementRef>;
  @ViewChildren('npropInput') npropInputs: QueryList<ElementRef>;
  @ViewChildren('linkpropInput') linkpropInputs: QueryList<ElementRef>;

  nodeUrl: any = "";
  nodes: any = [];
  links: any = [];
  networkName: any = "";
  netprops: any = [];

  // for adding net props
  inputNetProps: { id: any, key: any, value: any, required: boolean }[] = [];
  nextId = 1;

  // for adding node
  inputNodes: { name: any, editNode: boolean, nprops: { key: any, value: any, required: boolean }[] }[] = [];
  nodeProps: any = [];

  // for adding node props
  inputNodeProps: { id: any, key: any, value: any }[] = [];
  nextId3 = 1;

  // for adding link
  inputLinks: { leftnode: any, rightnode: any, name: any, editName: boolean, lprops: { key: any, value: any, required: false }[] }[] = [];
  linksProps: any = [];

  networkFlow: any = "";
  networkFlowData: any = [];

  showNetworkFlow: boolean = false;

  networkFlowFiltered: any = [];
  lineSpecData: any = [];
  lineSpec: any = "";
  tempSpecData: any = [];
  tempSpec: any = "";
  tempFileData: any = [];
  nodeAdd: boolean = false

  makingTemplateFile: boolean = false;

  constructor(
    private http: HttpClient,
    private dataService: DataserviceService,
    private renderer: Renderer2
  ) { }

  json: any = {
    "network": {}
  }

  ngOnInit(): void {

    // testing
    // this.convertDotToUnet();
    // this.createXDotToUnet();

    // console.log(this.json)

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

    // getting command from menu to download unet file
    this.dataService.getDownloadCmd().subscribe((res: any) => {
      if (res == true) {
        this.downloadJson();
      }
    })

  }

  //  ----------------------- adding network name -----------------------
  addNetworkName() {
    this.json.network.name = this.networkName
    if (!this.nodeAdd) this.addNode()
    this.nodeAdd = true



  }

  // ----------------------- net props -----------------------
  addNetProps() {
    this.showNetworkFlowFn();
    this.inputNetProps.push({ id: this.nextId++, key: '', value: '', required: false });


    // Set focus on the newly created input fields
    setTimeout(() => {
      const lastIndex = this.inputNetProps.length - 1;
      const keyInput = this.keyInputs.toArray()[lastIndex];

      if (keyInput && keyInput.nativeElement) {
        keyInput.nativeElement.focus();
      }

    });

  }

  removeNetProps(index: any) {
    Swal.fire({
      title: 'Are you sure you want to delete this net prop?',
      showDenyButton: true,
      showCancelButton: false,
      confirmButtonText: 'Yes',
      denyButtonText: `No`,
    }).then((result) => {
      /* Read more about isConfirmed, isDenied below */
      if (result.isConfirmed) {
        // Swal.fire('Net prop deleted successfully!', '', 'success')
        if (index != -1) {
          // deleting from netProps array of object
          var existingItemIndex = this.netprops.findIndex((obj: any) => obj.hasOwnProperty(this.inputNetProps[index].key));
          if (existingItemIndex != -1) {
            // deleting for json
            this.netprops.splice(existingItemIndex, 1);
          }
          // deleting for input type text field or inputNetProps
          this.inputNetProps.splice(index, 1);
        }
      }
    })
  }

  submitNetProps(index: any) {
    const transformedArray: any = [];
    for (const item of this.inputNetProps) {
      // Check if the key already exists in the transformedArray array
      const sameNameNetworkFlow = transformedArray.findIndex((obj: any) => item.key == "networkFlow");
      if (sameNameNetworkFlow != -1) {
        Swal.fire({
          title: 'Error!',
          text: 'Key name cannot be set "networkFlow"',
          icon: 'error'
        })
        this.inputNetProps[index].key = "";
        this.inputNetProps[index].value = "";
      } else {

        // checking mandatory key value must required
        if (this.inputNetProps[index].required == true && !this.inputNetProps[index].value) {
          Swal.fire({
            title: 'Error!',
            text: `${this.inputNetProps[index].key} value is required`,
            icon: 'error'
          })
          return
        }
        const existingItemIndex = transformedArray.findIndex((obj: any) => obj.hasOwnProperty(item.key));
        if (existingItemIndex == -1) {
          const transformedItem: any = {};
          transformedItem[item.key] = item.value;
          if (item.key?.length) {
            transformedArray.push(transformedItem);
          }
        } else {
          //  if the key value already exists in the inputNetProps array then making its index key value empty
          Swal.fire({
            title: 'Error!',
            text: 'Key name already exist',
            icon: 'error'
          })
          this.inputNetProps[index].key = "";
          this.inputNetProps[index].value = "";
        }
      }

    }
    this.netprops = transformedArray
    this.json.network.netprops = this.netprops;
    if (this.networkFlow) {
      var obj = {
        networkFlow: this.networkFlow
      }
      this.json.network.netprops.push(obj)
    }

    if (this.lineSpec) {
      var obj1 = {
        lineSpec: this.lineSpec
      }
      this.json.network.netprops.push(obj1)
    }
    if (this.tempSpec) {
      var obj2 = {
        tempSpec: this.tempSpec
      }
      this.json.network.netprops.push(obj2)
    }

    // this.checkNetNodeLinkKnownAsKey();

    // sending current netprops to navbar to display in properties
    this.dataService.sendnetProps(this.json.network.netprops)

  }

  // ----------------------- Nodes -----------------------
  addNode() {

    this.inputNodes.push({ name: '', editNode: true, nprops: [] });
    const newIndex = this.inputNodes.length - 1;
    setTimeout(() => {
      const inputField = document.getElementById(`inputField-${newIndex}`);
      if (inputField) {
        this.renderer.selectRootElement(inputField).focus();
      }
    });

  }


  removeNode(index: any) {
    Swal.fire({
      title: 'Are you sure you want to delete this node?',
      showDenyButton: true,
      showCancelButton: false,
      confirmButtonText: 'Yes',
      denyButtonText: `No`,
    }).then((result) => {
      /* Read more about isConfirmed, isDenied below */
      if (result.isConfirmed) {
        // removing d eleted node from every array where it is present
        this.json.network.links = this.json?.network?.links?.filter((x: any) => x.leftnode != this.inputNodes[index].name && x.rightnode != this.inputNodes[index].name);
        this.inputLinks = this.inputLinks.filter((x: any) => x.leftnode != this.inputNodes[index].name && x.rightnode != this.inputNodes[index].name);
        // making new linksProps according to new inputLinks to store lprops value of each link
        this.linksProps = [];
        this.inputLinks.map((x: any, index: any) => {
          var obj = {
            parentIndex: index,
            data: x.lprops,
            parentName: x.name,
            leftnode: x.leftnode,
            rightnode: x.rightnode,
          }
          this.linksProps.push(obj);
        })

        // deleting selected node
        this.inputNodes?.splice(index, 1);
        this.json?.network?.nodes?.splice(index, 1);
      }
    })
  }

  submitNode(val: any, index: any) {
    var addNextNode: boolean = false;

    // checking same name exist or not 
    const transformedArray: any = [];
    for (const item of this.inputNodes) {
      // Check if the name already exists in the transformedArray array and name is not empty
      const existingItemIndex = transformedArray.findIndex((obj: any) => obj.name == item.name && item.name?.length);
      if (existingItemIndex == -1) {
        var transformedItem: any = {};
        transformedItem = item;
        transformedArray.push(transformedItem);

        // this.addTempFileNprops(transformedItem.name)
        addNextNode = true;

      } else {
        //  if the name already exists in the inputNodes array then show error and empty selected node
        Swal.fire({
          title: 'Error!',
          text: 'Node name already exist',
          icon: 'error'
        })
        this.inputNodes[index].nprops = [];
        this.inputNodes[index].name = "";
        // also removing from nodeProps array
        var i = this.nodeProps.findIndex((x: any) => x.parentIndex == index)
        this.nodeProps.splice(i, 1)

        addNextNode = false;

      }
    }

    // removing index which have empty name
    var abc = this.inputNodes.filter((x: any) => x.name != '')

    var data: any = [];
    abc.map((x: any) => {
      var obj: any = {
        "name": x?.name,
        "nprops": []
      }
      data.push(obj)
    })
    this.nodes = data
    this.json.network.nodes = this.nodes;

    // if we selected template spec from dropdown option then this fn call
    if (this.tempSpec && addNextNode) {
      this.fillNodeNpropAccToTempFile(val, index);
    }

    // Note: we are using nodeProps because we want to save nprops of every particular node while maping inside abc array where we are making new nodes and modifying existing node
    // putting data of particular node which matches the condition i.e. "matching name of nodeProps with name of json.network.name if match then pass its nprops"
    if (this.nodeProps.length) {
      this.nodeProps.map((x: any) => {
        this.json.network.nodes.map((item: any, index: any) => {
          if (x.parentName == item.name || x.parentIndex == index) {
            this.json.network.nodes[index].nprops = x.data;
          }
        })
      })
    }

    // checking if any inputnode is empty then making addNextNode value false for dont add new node to display
    this.inputNodes.map((data: any) => {
      if (data.name.length == 0) {
        addNextNode = false;
      }
    })
    // for adding another node to enter value
    if (addNextNode == true) {
      this.addNode();
    }
  }

  // ----------------------- node props -----------------------
  addNodeProps(index: any) {
    this.inputNodes[index].nprops.push({ key: '', value: '', required: false });

    // Set focus on the newly created input field
    setTimeout(() => {
      if (this.npropInputs && this.npropInputs.length > 0) {
        const inputElements = this.npropInputs.toArray();
        inputElements[inputElements.length - 1].nativeElement.focus();
      }
    });

  }

  removeNodeProps(index: any, parentIndex: any) {
    Swal.fire({
      title: 'Are you sure you want to delete this node prop?',
      showDenyButton: true,
      showCancelButton: false,
      confirmButtonText: 'Yes',
      denyButtonText: `No`,
    }).then((result) => {
      /* Read more about isConfirmed, isDenied below */
      if (result.isConfirmed) {
        // Swal.fire('Node prop deleted successfully!', '', 'success')
        // finding selected inputNodeProps and delete it
        if (this.nodes[parentIndex]?.nprops != undefined) {
          this.nodes[parentIndex]?.nprops.splice(index, 1);
        }
        this.inputNodes[parentIndex].nprops.splice(index, 1);
      }
    })
  }

  submitNodeProps(index: any, parentObj: any, parentIndex: any) {

    // checking mandatory key value must required
    if (this.inputNodes[parentIndex].nprops[index].required == true && !this.inputNodes[parentIndex].nprops[index].value) {
      Swal.fire({
        title: 'Error!',
        text: `${this.inputNodes[parentIndex].nprops[index].key} value is required`,
        icon: 'error'
      })
      return
    }

    var transformedArray: any = [];
    for (const item of parentObj?.nprops) {
      // Check if the key already exists in the transformedArray array
      const existingItemIndex = transformedArray.findIndex((obj: any) => obj.hasOwnProperty(item.key));
      if (existingItemIndex == -1) {
        const transformedItem: any = {};
        transformedItem[item.key] = item.value;
        if (item.key?.length) {
          transformedArray.push(transformedItem);
        }
      } else {
        //  if the key value already exists in the inputNodeProps array then making its index key value empty and deleting from nodes array
        Swal.fire({
          title: 'Error!',
          text: 'Key name already exist',
          icon: 'error'
        })
        this.inputNodes[parentIndex].nprops[index].key = "";
        this.inputNodes[parentIndex].nprops[index].value = "";
        this.nodes[parentIndex].nprops.splice(index, 1);
      }
    }

    // checking node is present or not if not then show alert and making nprops empty
    if (this.inputNodes[parentIndex]?.name.length) {
      this.nodes[parentIndex].nprops = transformedArray;
      var obj = {
        data: transformedArray,
        parentName: parentObj.name,
        parentIndex: parentIndex
      }
      // Note: we are using nodeProps because we want to save nprops of every particular link while maping above in add node function inside abc array where we are making new nodes and modifying existing node
      // checking arr if parentObj.name is already present in nodeProps then modify its nprops else push in nodeProps
      var arr = this.nodeProps.findIndex((x: any) => {
        return x.parentIndex == parentIndex
      });

      if (arr != -1) {
        this.nodeProps[arr].data = transformedArray;
      } else {
        this.nodeProps.push(obj)
      }

    } else {
      this.inputNodes[parentIndex].nprops = [];
      Swal.fire({
        title: 'Error!',
        text: 'Please enter node name',
        icon: 'error'
      })
    }

  }

  // ----------------------- Links -----------------------
  addLink() {
    this.inputLinks.push({ leftnode: '', rightnode: '', name: '', editName: false, lprops: [] });
  }

  removeLink(index: any) {
    Swal.fire({
      title: 'Are you sure you want to delete this link?',
      showDenyButton: true,
      showCancelButton: false,
      confirmButtonText: 'Yes',
      denyButtonText: `No`,
    }).then((result) => {
      /* Read more about isConfirmed, isDenied below */
      if (result.isConfirmed) {
        // Swal.fire('Link deleted successfully!', '', 'success')
        // finding selected link and delete it
        this.links.splice(index, 1);
        this.inputLinks.splice(index, 1);
      }
    })
  }

  changeType(type: any, val: any, index: any) {
    this.disableEditName(index)
    var addNextLink: boolean = false;

    // if (type == "leftnode") {
    //   // checking left node and right node same or not if not then assign to left
    //   if (this.inputLinks[index].leftnode == this.inputLinks[index].rightnode && this.inputLinks[index].leftnode?.length && this.inputLinks[index].rightnode?.length) {
    //     Swal.fire({
    //       title: 'Error!',
    //       text: 'Left node and right node cannot be same',
    //       icon: 'error'
    //     });
    //     this.inputLinks[index].leftnode = "";
    //   }
    // } else if (type == "rightnode") {
    //   // checking right node and left node same or not if not then assign to right
    //   if (this.inputLinks[index].leftnode == this.inputLinks[index].rightnode && this.inputLinks[index].leftnode?.length && this.inputLinks[index].rightnode?.length) {
    //     Swal.fire({
    //       title: 'Error!',
    //       text: 'Left node and right node cannot be same',
    //       icon: 'error'
    //     });
    //     this.inputLinks[index].rightnode = "";
    //   }
    // }

    if (this.inputLinks[index].leftnode?.length || this.inputLinks[index].rightnode?.length) {
      this.inputLinks[index].name = this.inputLinks[index].leftnode + "-" + this.inputLinks[index].rightnode;
    } else {
      // we are using else condition to remove "-" from name when we don't have leftnode and rightnode
      this.inputLinks[index].name = "";
    }

    const transformedArray: any = [];
    for (const item of this.inputLinks) {
      // Check if the key already exists in the transformedArray array and name is not empty
      const existingItemIndex = transformedArray.findIndex((obj: any) => obj.name == item.name && item.name?.length);
      if (existingItemIndex == -1) {
        var transformedItem: any = {};
        transformedItem = item;
        transformedArray.push(transformedItem);
        addNextLink = true;
      } else {
        // //  if the name already exists in the inputLinks array then show error and empty selected link
        // Swal.fire({
        //   title: 'Error!',
        //   text: 'link already exist',
        //   icon: 'error'
        // })

        // ****** adding same link with different incremented name start *******
        let suffix = 1;
        let newName = this.inputLinks[index].name + suffix;
        while (transformedArray.some((obj: any) => obj.name === newName)) {
          suffix++;
          newName = this.inputLinks[index].name + suffix;
        }
        this.inputLinks[index].name = newName;
        this.inputLinks[index].editName = true;
        var newObj = {
          leftnode: this.inputLinks[index].leftnode,
          rightnode: this.inputLinks[index].rightnode,
          name: this.inputLinks[index].name,
          editName: this.inputLinks[index].editName,
          lprops: Array(0)
        }
        transformedArray.push(newObj);
        // ****** adding same link with different incremented name end *******

        // addNextLink = false;
        // // this.inputLinks[index].leftnode = "";
        // // this.inputLinks[index].rightnode = "";
        // // this.inputLinks[index].name = "";
        // // this.inputLinks[index].lprops = [];

        // // deleting same link from view and also adding new link to view i am doing this because it is solving the issue of select box value same exist in html view Despite reseting the values
        // this.inputLinks.splice(index, 1)
        // this.addLink();

        // // also removing from linksProps array
        // var i = this.linksProps.findIndex((x: any) => x.parentIndex == index)
        // this.linksProps.splice(i, 1)

      }
    }

    // removing index which have empty rightnode/leftnode and name
    var abc = this.inputLinks.filter((x: any) => (x.leftnode != '' || x.rightnode != '') && x.name != '')
    var data: any = [];
    abc.map((x: any) => {
      var obj: any = {
        "leftnode": x?.leftnode,
        "rightnode": x?.rightnode,
        "name": x?.name,
        "lprops": []
      }
      data.push(obj)
    })
    // console.log('linksProps', this.linksProps)
    this.links = data;
    this.json.network.links = this.links

    if (this.tempSpec && addNextLink == true) {
      this.fillLinkLpropAccToTempFile(index)
    }

    // Note: we are using linksProps because we want to save lprops of every particular link while maping above in changeType function inside abc array where we are making new links and modifying e xisting link
    // putting data of particular parentIndex lprops of json.network.links
    if (this.linksProps.length) {
      // this.linksProps.map((x: any) => {
      //   this.json.network.links[x.parentIndex].lprops = x.data;
      // })
      this.linksProps.map((x: any) => {
        this.json.network.links.map((item: any, index: any) => {
          if (x.parentName == item.name || x.parentIndex == index) {
            this.json.network.links[index].lprops = x.data;
          }
        })
      })
    }

    // checking if any inputLinks is empty then making addNextLink value false for dont add new link to display
    this.inputLinks.map((lData: any) => {
      if (lData.name.length == 0) {
        addNextLink = false
      }
    })

    // adding next link
    if (addNextLink == true) {
      // cheking if link is created i mean if both left and right node is selected then add new link
      if (this.inputLinks[index].leftnode?.length && this.inputLinks[index].rightnode?.length) {
        this.addLink();
      }
    }
  }

  submitLinkName(index: any, linkname: any) {
    this.json.network.links[index].name = linkname;
  }

  disableEditName(index: any) {
    this.inputLinks[index].editName = false;
  }

  // ----------------------- link props -----------------------
  addLinkProps(index: any) {
    this.inputLinks[index].lprops.push({ key: '', value: '', required: false });

    // Set focus on the newly created input field
    setTimeout(() => {
      if (this.linkpropInputs && this.linkpropInputs.length > 0) {
        const inputElements = this.linkpropInputs.toArray();
        inputElements[inputElements.length - 1].nativeElement.focus();
      }
    });

  }

  removeLinkProps(index: any, parentIndex: any) {
    Swal.fire({
      title: 'Are you sure you want to delete this link prop?',
      showDenyButton: true,
      showCancelButton: false,
      confirmButtonText: 'Yes',
      denyButtonText: `No`,
    }).then((result) => {
      /* Read more about isConfirmed, isDenied below */
      if (result.isConfirmed) {
        // Swal.fire('Link prop deleted successfully!', '', 'success')
        // finding selected inputNodeProps and delete it
        this.inputLinks[parentIndex].lprops.splice(index, 1);
        this.json.network.links[parentIndex].lprops.splice(index, 1);
      }
    })
  }

  submitLinkProps(index: any, parentIndex: any) {

    // checking mandatory key value must required
    if (this.inputLinks[parentIndex].lprops[index].required && !this.inputLinks[parentIndex].lprops[index].value) {
      Swal.fire({
        title: 'Error!',
        text: `${this.inputLinks[parentIndex].lprops[index].key} value is required`,
        icon: 'error'
      })
      return
    }

    var transformedArray: any = [];
    for (const item of this.inputLinks[parentIndex].lprops) {
      // Check if the key already exists in the transformedArray array
      const existingItemIndex = transformedArray.findIndex((obj: any) => obj.hasOwnProperty(item.key));
      if (existingItemIndex == -1) {
        const transformedItem: any = {};
        transformedItem[item.key] = item.value;
        if (item.key?.length) {
          transformedArray.push(transformedItem);
        }
      } else {
        //  if the key value already exists in the inputNodeProps array then making its index key value empty and deleting from nodes array
        Swal.fire({
          title: 'Error!',
          text: 'Key name already exist',
          icon: 'error'
        })
        this.inputLinks[parentIndex].lprops[index].key = "";
        this.inputLinks[parentIndex].lprops[index].value = "";
      }
    }

    // checking link is present or not if not then show alert and making lprops empty
    if (this.inputLinks[parentIndex].leftnode?.length && this.inputLinks[parentIndex].rightnode?.length) {
      this.links[parentIndex].lprops = transformedArray;
      var obj = {
        parentIndex: parentIndex,
        data: transformedArray,
        parentName: this.inputLinks[parentIndex].name,
        leftnode: this.inputLinks[parentIndex].leftnode,
        rightnode: this.inputLinks[parentIndex].rightnode
      }
      // Note: we are using linksProps because we want to save lprops of every particular link while maping above in changeType function inside abc array where we are making new links and modifying existing link
      // checking arr if parentIndex is already present in linksProps then modify its lprops else push in linksProps
      var arr = this.linksProps.findIndex((x: any) => {
        return x.parentIndex == parentIndex
      });

      if (arr != -1) {
        this.linksProps[arr].data = transformedArray;
      } else {
        this.linksProps.push(obj)
      }

    } else {
      this.inputLinks[parentIndex].lprops = [];
      Swal.fire({
        title: 'Error!',
        text: 'Please make link',
        icon: 'error'
      })
    }
  }


  // download json
  downloadJson() {

    // if we are not making template file then first condition work else second condition work that mean we are making template file 
    if (this.makingTemplateFile == false) {
      // checking network name , nodes and links are present or not
      if (this.json?.network?.name?.length && this.json?.network?.nodes?.length && this.json?.network?.links?.length) {
        var sJson = JSON.stringify(this.json);
        var element = document.createElement('a');
        element.setAttribute('href', "data:text/json;charset=UTF-8," + encodeURIComponent(sJson));
        element.setAttribute('download', "nettree.unet");
        element.style.display = 'none';
        document.body.appendChild(element);
        element.click(); // simulate click
        document.body.removeChild(element);
      } else {
        Swal.fire({
          title: 'Error!',
          text: 'Network name , network nodes and network links are mandatory',
          icon: 'error'
        })
      }
    } else if (this.makingTemplateFile == true) {
      if (this.json?.network?.name?.length && this.json?.network?.nodes?.length) {
        var sJson = JSON.stringify(this.json);
        var element = document.createElement('a');
        element.setAttribute('href', "data:text/json;charset=UTF-8," + encodeURIComponent(sJson));
        element.setAttribute('download', "nettree.unet");
        element.style.display = 'none';
        document.body.appendChild(element);
        element.click(); // simulate click
        document.body.removeChild(element);
      } else {
        Swal.fire({
          title: 'Error!',
          text: 'Network name and network nodes are mandatory',
          icon: 'error'
        })
      }
    }


  }

  // network flow
  changeNetworkFlow() {

    this.json.network.netprops = [];
    this.inputNetProps = [];
    this.tempSpec = "";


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
                data.push(x);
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

    if (!this.tempSpec?.length) {
      this.checkNetNodeLinkKnownAsKey();
    }

    this.makeTemplateFile();
  }

  showNetworkFlowFn() {
    this.showNetworkFlow = true;
  }

  changeLineSpec() {
    var obj = {
      lineSpec: this.lineSpec
    }
    var networkFlowPresent = this.json?.network?.netprops?.findIndex((obj: any) => obj.hasOwnProperty('lineSpec'));
    if (networkFlowPresent == -1) {
      this.json.network.netprops.push(obj)
    } else {
      for (const obj of this.json?.network?.netprops) {
        if ("lineSpec" in obj) {
          obj.lineSpec = this.lineSpec;
        }
      }
    }
    this.makeTemplateFile();
  }

  changeTempSpec() {

    // if we change template spec then clearing all inputNetProps
    this.inputNetProps = [];
    this.inputNetProps.push({ id: this.nextId++, key: '', value: '', required: false });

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
      this.fillDataAccToTemplateFile();
    })
  }

  addTempFileNprops(nodeName: any) {
    if (this.tempSpec) {
      // checking if the node is already exist or not because this fn called in loop so there are some chances that same node come again
      var sameNode = this.json?.network?.nodes?.find((data: any) => data.name == nodeName)
      if (sameNode == undefined) {
        // adding nprops which is inside temspec file
        var index = this.inputNodes.findIndex((x: any) => x.name == nodeName)

        var matchedNode = this.tempFileData?.network?.nodes?.filter((x: any) => x.name == nodeName);

        if (matchedNode) {
          matchedNode[0]?.nprops?.forEach((obj: any) => {

            // Get the key name using Object.keys() and assuming there's only one key in each object
            var keys: any = Object.keys(obj);
            var value: any = Object.values(obj);

            // Check if there's a key, and if so, push it into the keyNames array
            if (keys.length > 0) {
              // console.log(keys)
              if (value == "true") {
                value = true;
              } else if (value == "false") {
                value = false;
              }
              this.inputNodes[index]?.nprops?.push({ key: keys, value: '', required: false });
              setTimeout(() => {
                var obj: any = {}
                obj[keys] = ''
                this.json?.network?.nodes[index]?.nprops?.push(obj)
              }, 500);
            }
          });
        }
      }
    }
  }

  makeTemplateFile() {
    if (this.networkFlow == "Template spec" && this.lineSpec == "Template spec") {
      this.makingTemplateFile = true;
    } else {
      this.makingTemplateFile = false;
    }

    if (this.makingTemplateFile == true) {
      var data: any = [
        {
          name: "requiredNetprops",
        },
        {
          name: "optionalNetprops",
        },
        {
          name: "requiredNprops",
        },
        {
          name: "optionalNprops",
        },
        {
          name: "requiredLprops",
        },
        {
          name: "optionalLprops",
        }
      ]

      // prefill node names with above values
      data.map((x: any, index: any) => {
        this.inputNodes.push({ name: x.name, editNode: false, nprops: [] });
        this.submitNode(x.name, index)
      })

      // this is used to remove extra node without name 
      this.inputNodes.map((x2: any, index: any) => {
        if (!x2.name.length) {
          this.inputNodes.splice(index, 1);
        }
      })
    }

  }

  fillDataAccToTemplateFile() {

    // making values empty when user start making acc to tempspec 
    this.inputNodes = []
    this.json.network.nodes = []
    this.inputLinks = []
    this.json.network.links = []

    // console.log(this.tempFileData)
    this.tempFileData.network.nodes.map((x: any) => {
      // adding required netProp keys and values coming from template file
      if (x.name == "requiredNetprops") {
        x?.nprops?.forEach((obj: any) => {
          // Get the key name using Object.keys() and assuming there's only one key in each object
          var keys: any = Object.keys(obj);
          var value: any = Object.values(obj);
          keys = keys[0];
          value = value[0];
          this.inputNetProps.push({ id: this.nextId++, key: keys, value: value, required: true });
        })

        // this is used to remove extra netprop without key  
        this.inputNetProps.map((x2: any, index: any) => {
          if (!x2.key.length) {
            this.inputNetProps.splice(index, 1);
          }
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
          this.inputNetProps.push({ id: this.nextId++, key: keys, value: value, required: false });
        })
      } else if (x.name == "requiredLprops") {

      }
      else if (x.name == "optionalLprops") {

      }
    })

    // adding netProps values coming from template file into json to display
    this.inputNetProps.map((item: any, index: any) => {
      this.submitNetProps(index)
    })

  }

  fillNodeNpropAccToTempFile(nodeName: any, index: any) {
    var required: any;
    var optional: any;
    var nprops: any = [];
    this.tempFileData.network.nodes.map((x: any) => {
      // adding required nProps keys and values of every node coming from template file
      if (x.name == "requiredNprops") {
        required = x;
      }
      // adding optional nProps keys and values of every node coming from template file
      else if (x.name == "optionalNprops") {
        optional = x;
      }
    })

    if (required) {
      required.nprops.forEach((obj: any) => {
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
        nprops.push(obj)
      })
    }

    if (optional) {
      optional.nprops.forEach((obj: any) => {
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
        nprops.push(obj)
      })
    }

    if (nprops) {
      nprops.map((x: any) => {
        // checking if we already have value of nprop in node 
        var jsonNodeIndex = this.json?.network?.nodes?.findIndex((ind: any) => ind.name == nodeName)
        var existingKeyIndex = this.json?.network?.nodes[jsonNodeIndex].nprops.findIndex((obj: any) => obj.hasOwnProperty(x.key));
        if (existingKeyIndex == -1) {
          var newobj: any = {};
          newobj[x.key] = x.value
          this.json?.network?.nodes[jsonNodeIndex].nprops.push(newobj);
          // checking if inputNodes nprops contain same key then dont push this case occur when we update node name
          var sameKey = this.inputNodes[index]?.nprops.some(item => item.key === x.key)
          if (!sameKey) {
            this.inputNodes[index]?.nprops?.push(x);
          }
        }
      })
    }
  }

  fillLinkLpropAccToTempFile(index: any) {
    var required: any;
    var optional: any;
    var lprops: any = [];
    this.tempFileData.network.nodes.map((x: any) => {
      // adding required lProps keys and values of every node coming from template file
      if (x.name == "requiredLprops") {
        required = x;
      }
      // adding optional lProps keys and values of every node coming from template file
      else if (x.name == "optionalLprops") {
        optional = x;
      }
    })

    if (required) {
      required.nprops.forEach((obj: any) => {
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
        lprops.push(obj)
      })
    }

    if (optional) {
      optional.nprops.forEach((obj: any) => {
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
        lprops.push(obj)
      })
    }

    // console.log(this.inputLinks[index].name)
    // adding check if the link have both leftnode or rightnode in its name
    var moveForward: boolean = false;
    const parts = this.inputLinks[index].name.split('-');
    if (parts.length === 2 && parts[0].trim() !== '' && parts[1].trim() !== '') {
      moveForward = true;
    } else {
      moveForward = false;
    }

    if (lprops && moveForward == true) {
      // console.log(lprops)
      lprops.map((x: any) => {
        // checking if we already have value of nprop in node 
        var jsonLinkIndex = this.json?.network?.links?.findIndex((ind: any) => ind.name == this.inputLinks[index].name)
        var existingKeyIndex = this.json?.network?.links[jsonLinkIndex]?.lprops.findIndex((obj: any) => obj.hasOwnProperty(x.key));
        if (existingKeyIndex == -1) {
          var newobj: any = {};
          newobj[x.key] = x.value
          this.json?.network?.links[jsonLinkIndex].lprops.push(newobj);
          this.inputLinks[index].lprops.push(x)
        }
      })
    }

  }

  // this function is used to check that currect unet/json file netProps have networkKnownAs , nodeKnownAs and linkKnonwAs key or not if it is not present then set the missing key on the basis or networkFlow/Area file 
  checkNetNodeLinkKnownAsKey() {
    var selectedNetworkFlowData = this.networkFlowData.find((item: any) => item.name == this.networkFlow)
    const keysToCheck = ["NetworkKnownAs", "NodeKnownAs", "LinkKnownAs"];

    selectedNetworkFlowData.nprops.map((prop: any) => {
      // Get the key name using Object.keys() and assuming there's only one key in each object
      var keys: any = Object.keys(prop);
      var value: any = Object.values(prop);
      keys = keys[0];
      value = value[0];
      keysToCheck.forEach(key => {
        if (key == keys) {
          var obj: any = {}
          obj[keys] = value;
          // checking if the key is already present or not if not then push
          var findKeyIndex = this.json?.network?.netprops?.findIndex((obj: any) => obj.hasOwnProperty(keys));
          if (findKeyIndex == -1) {
            this.json?.network?.netprops.push(obj)
          }
        }
      })

    })

    // checking if the key is already present in inputNetprops or not if not then push
    this.json?.network?.netprops.map((item: any) => {
      // Get the key name using Object.keys() and assuming there's only one key in each object
      var keys: any = Object.keys(item);
      var value: any = Object.values(item);
      keys = keys[0];
      value = value[0];
      keysToCheck.forEach(key => {
        if (key == keys) {
          // checking if the key is already present or not if not then push
          var objInputProps: any = {
            id: this.nextId++,
            key: keys,
            value: value,
            required: false
          }
          var findKeyIndex2 = this.inputNetProps?.findIndex((obj2: any) => obj2.hasOwnProperty(keys));
          if (findKeyIndex2 == -1) {
            this.inputNetProps?.push(objInputProps)
          }
        }
      })

    })

    // this is used to remove extra inputNetProps without key  
    this.inputNetProps.map((x2: any, index: any) => {
      if (!x2.key.length) {
        this.inputNetProps.splice(index, 1);
      }
    })

    // filling network flow value in json
    var findNetworkFlowIndex = this.json?.network?.netprops?.findIndex((obj: any) => obj.hasOwnProperty("networkFlow"));

    if (findNetworkFlowIndex == -1) {
      var obj: any = {}
      obj["networkFlow"] = this.networkFlow
      this.json?.network?.netprops.push(obj)
    } else {
      this.json.network.netprops.splice(findNetworkFlowIndex, 1)
      var obj: any = {}
      obj["networkFlow"] = this.networkFlow
      this.json?.network?.netprops.push(obj)
      // console.log(this.json.network.netprops)
    }

    // if (this.json?.network?.netprops?.length) {
    //   this.json?.network?.netprops.forEach((item: any) => {
    //     keysToCheck.forEach(key => {
    //       if (!item[key]) {
    //         selectedNetworkFlowData.nprops.map((prop: any) => {
    //           // Get the key name using Object.keys() and assuming there's only one key in each object
    //           var keys: any = Object.keys(prop);
    //           var value: any = Object.values(prop);
    //           keys = keys[0];
    //           value = value[0];

    //           if (key == keys) {
    //             var obj: any = {}
    //             obj[keys] = value;
    //             // checking if the key is already present or not if not then push
    //             var findKeyIndex = this.json?.network?.netprops?.findIndex((obj: any) => obj.hasOwnProperty(keys));
    //             if (findKeyIndex == -1) {
    //               this.json?.network?.netprops.push(obj)
    //             }
    //           }
    //         })
    //       }
    //     });
    //   });
    // }
    // else {

    //   // filling network flow value in json
    //   this.json.network.netprops.map((ind: any) => {
    //     console.log(ind.networkFlow)
    //     ind.networkFlow = this.networkFlow
    //   })

    //   var networkFlowIndex: any = this.json?.network?.netprops?.findIndex((obj: any) => obj.hasOwnProperty("networkFlow"));
    //   if (networkFlowIndex == -1) {
    //     var arr: any = {}
    //     arr["networkFlow"] = this.networkFlow;
    //     this.json?.network?.netprops.push(arr)
    //   } else {
    //     this.json.network.netprops[networkFlowIndex] = this.networkFlow;
    //   }

    //   selectedNetworkFlowData?.nprops.map((prop: any, index: any) => {
    //     // Get the key name using Object.keys() and assuming there's only one key in each object
    //     var keys: any = Object.keys(prop);
    //     var value: any = Object.values(prop);
    //     keys = keys[0];
    //     value = value[0];

    //     var obj: any = {}
    //     obj[keys] = value;
    //     // checking if the key is already present in json or not if not then push
    //     var findKeyIndex = this.json?.network?.netprops?.findIndex((obj: any) => obj.hasOwnProperty(keys));
    //     if (findKeyIndex == -1) {
    //       this.json?.network?.netprops.push(obj)
    //     }

    //     // checking if the key is already present in inputNetprops or not if not then push
    //     var objInputProps: any = {
    //       id: this.nextId++,
    //       key: keys,
    //       value: value,
    //       required: false
    //     }
    //     var findKeyIndex2 = this.inputNetProps?.findIndex((obj2: any) => obj2.hasOwnProperty(keys));
    //     if (findKeyIndex2 == -1) {
    //       this.inputNetProps?.push(objInputProps)
    //     }

    //   })

    //   // this is used to remove extra inputNetProps without key  
    //   this.inputNetProps.map((x2: any, index: any) => {
    //     if (!x2.key.length) {
    //       this.inputNetProps.splice(index, 1);
    //     }
    //   })

    // }

    // console.log("selectedNetworkFlowData = ", selectedNetworkFlowData)
    // console.log(this.json)
    // console.log(this.inputNetProps)

  }

  // convertDotToUnet() {
  //   var dotNet = [
  //     `CreateUnet -> RenameNetwork`,
  //     `CreateUnet -> FocusOnEditing`,
  //     `CreateUnet -> DeleteCreateTemplateFile`,
  //     `CreateUnet -> BlankLine4NodesNLinks`,
  //     `CreateUnet -> AddNetPropFinal`,
  //     `CreateUnet -> LoopLinksFinal`,
  //     `SourceProperties -> PropertiesLast`,
  //     `KnowNav -> SpellKnowNav`,
  //     `KnowNav -> Add2Source`,
  //     `KnowNav -> Elipses2PullDownList`,
  //     `Examples -> WhereMaintained`
  //   ];

  //   console.log(dotNet)

  //   var result = dotNet.map((line: any) => {
  //     const parts = line.split(' -> ');
  //     return {
  //       beforeArrow: parts[0].trim(),
  //       afterArrow: parts[1].trim()
  //     };
  //   });

  //   // console.log(result);

  //   var nodes: any = [];
  //   var nodesArr: any = [];
  //   var links: any = [];

  //   result.map((x: any) => {
  //     nodesArr.push(x.beforeArrow)
  //     nodesArr.push(x.afterArrow)

  //     var obj: any = {
  //       "name": `${x.beforeArrow}-${x.afterArrow}`,
  //       "leftnode": x.beforeArrow,
  //       "rightnode": x.afterArrow,
  //       "lprops": []
  //     }
  //     links.push(obj)

  //   })

  //   // removing duplicates
  //   nodesArr = [...new Set(nodesArr)];

  //   nodesArr.map((x3: any) => {
  //     var obj: any = {
  //       "name": x3,
  //       "nprops": []
  //     }
  //     nodes.push(obj)
  //   })

  //   // console.log("nodes = ", nodes)
  //   // console.log("links = ", links)

  //   var json: any = {
  //     "network": {}
  //   }
  //   json.network.nodes = nodes;
  //   json.network.links = links;
  //   console.log("json = ", json)
  // }

  // createXDotToUnet() {
  //   var obj: any = {
  //     "name": "tasks",
  //     "directed": true,
  //     "strict": false,
  //     "bb": "0 0 1984 108",
  //     "_subgraph_cnt": 0,
  //     "objects": [
  //       {
  //         "_gvid": 0,
  //         "name": "CreateUnet",
  //         "label": "\\N"
  //       },
  //       {
  //         "_gvid": 1,
  //         "name": "RenameNetwork",
  //         "label": "\\N"
  //       },
  //       {
  //         "_gvid": 2,
  //         "name": "FocusOnEditing",
  //         "label": "\\N"
  //       },
  //       {
  //         "_gvid": 3,
  //         "name": "DeleteCreateTemplateFile",
  //         "label": "\\N"
  //       },
  //       {
  //         "_gvid": 4,
  //         "name": "BlankLine4NodesNLinks",
  //         "label": "\\N"
  //       },
  //       {
  //         "_gvid": 5,
  //         "name": "AddNetPropFinal",
  //         "label": "\\N"
  //       },
  //       {
  //         "_gvid": 6,
  //         "name": "LoopLinksFinal",
  //         "label": "\\N"
  //       },
  //       {
  //         "_gvid": 7,
  //         "name": "SourceProperties",
  //         "label": "\\N"
  //       },
  //       {
  //         "_gvid": 8,
  //         "name": "PropertiesLast",
  //         "label": "\\N"
  //       },
  //       {
  //         "_gvid": 9,
  //         "name": "KnowNav",
  //         "label": "\\N"
  //       },
  //       {
  //         "_gvid": 10,
  //         "name": "SpellKnowNav",
  //         "label": "\\N"
  //       },
  //       {
  //         "_gvid": 11,
  //         "name": "Add2Source",
  //         "label": "\\N"
  //       },
  //       {
  //         "_gvid": 12,
  //         "name": "Elipses2PullDownList",
  //         "label": "\\N"
  //       },
  //       {
  //         "_gvid": 13,
  //         "name": "Examples",
  //         "label": "\\N"
  //       },
  //       {
  //         "_gvid": 14,
  //         "name": "WhereMaintained",
  //         "label": "\\N"
  //       }
  //     ],
  //     "edges": [
  //       {
  //         "_gvid": 0,
  //         "tail": 0,
  //         "head": 1
  //       },
  //       {
  //         "_gvid": 1,
  //         "tail": 0,
  //         "head": 2
  //       },
  //       {
  //         "_gvid": 2,
  //         "tail": 0,
  //         "head": 3
  //       },
  //       {
  //         "_gvid": 3,
  //         "tail": 0,
  //         "head": 4
  //       },
  //       {
  //         "_gvid": 4,
  //         "tail": 0,
  //         "head": 5
  //       },
  //       {
  //         "_gvid": 5,
  //         "tail": 0,
  //         "head": 6
  //       },
  //       {
  //         "_gvid": 6,
  //         "tail": 7,
  //         "head": 8
  //       },
  //       {
  //         "_gvid": 7,
  //         "tail": 9,
  //         "head": 10
  //       },
  //       {
  //         "_gvid": 8,
  //         "tail": 9,
  //         "head": 11
  //       },
  //       {
  //         "_gvid": 9,
  //         "tail": 9,
  //         "head": 12
  //       },
  //       {
  //         "_gvid": 10,
  //         "tail": 13,
  //         "head": 14
  //       }
  //     ]
  //   }

  //   // console.log(obj)

  //   var nodes: any = [];
  //   var links: any = [];

  //   obj.objects.map((x: any) => {
  //     var index = nodes.findIndex((x2: any) => x2.name == x.name);
  //     if (index == -1) {
  //       var obj: any = {
  //         "name": x.name,
  //         "nprops": []
  //       }
  //       nodes.push(obj)
  //     }
  //   })
  //   // console.log("nodes = ", nodes)

  //   obj.edges.map((x3: any) => {

  //     var left: any = "";
  //     var right: any = "";


  //     left = obj.objects.find((x4: any) => x4._gvid == x3.tail);
  //     right = obj.objects.find((x4: any) => x4._gvid == x3.head);

  //     var data: any = {
  //       "name": `${left.name}-${right.name}`,
  //       "leftnode": left.name,
  //       "rightnode": right.name,
  //       "lprops": []
  //     }

  //     links.push(data)

  //   })


  //   // console.log("links = ", links)

  //   var json: any = {
  //     "network": {}
  //   }
  //   json.network.name = obj.name;
  //   json.network.nodes = nodes;
  //   json.network.links = links;
  //   // console.log("json = ", json)

  // }


}


