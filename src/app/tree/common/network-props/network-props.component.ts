import { HttpClient } from '@angular/common/http';
import { Component, ElementRef, QueryList, Renderer2, ViewChildren, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { find } from 'rxjs';
import { DataserviceService } from 'src/app/shared/dataservice.service';
import Swal from 'sweetalert2'

@Component({
  selector: 'app-network-props',
  templateUrl: './network-props.component.html',
  styleUrls: ['./network-props.component.scss']
})
export class NetworkPropsComponent {
  @ViewChildren('keyInput', { read: ElementRef }) keyInputs: QueryList<ElementRef>;
  @ViewChildren('npropInput') npropInputs: QueryList<ElementRef>;

  json: any = {
    "network": {}
  }
  networkName: any = "";
  propertyKey: any = "";
  propertyVal: any = "";

  // for adding net props
  inputNetProps: { id: any, key: any, value: any, required: boolean }[] = [];
  nextId = 1;

  netprops: any = [];

  deleteNetworkAndReadOnly: boolean = false;
  showNetworkFlow: boolean = false;
  networkFlow: any = "";
  networkFlowData: any = [];
  networkFlowFiltered: any = [];
  lineSpecData: any = [];
  lineSpec: any = "";
  tempSpecData: any = [];
  tempSpec: any = "";
  tempFileData: any = [];
  defaultAlternateView: any = "Mermaid";

  makingTemplateFile: boolean = false;

  update: boolean = false;
  mandatoryNetProps: any = [];

  property: boolean = false;
  propertyDetails: any;
  editPropertyKey: boolean = true;

  navbarAddNetwork: boolean = false;

  constructor(
    private http: HttpClient,
    private dataService: DataserviceService,
    private renderer: Renderer2,
    public dialogRef: MatDialogRef<NetworkPropsComponent>,
    @Inject(MAT_DIALOG_DATA) public data2: any,
  ) { }

  ngOnInit(): void {

    if (this.data2.action == "add") {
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

      this.addNetProps()
    } else if (this.data2.action == "edit") {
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
      this.editNetwork(this.data2);
    } else if (this.data2.action == "editProperty") {
      this.property = true;
      this.propertyDetails = this.data2;
      this.editProperty();
    } else if (this.data2.action == "addProperty") {
      this.property = true;
      this.propertyDetails = this.data2;
      this.json = this.propertyDetails.json;
    } else if (this.data2.action == "deleteProperty") {
      this.property = true;
      this.propertyDetails = this.data2;
      this.json = this.propertyDetails.json;
      this.propertyKey = this.propertyDetails.property.key;
      this.propertyVal = this.propertyDetails.property.value;
      var findTempSpec = this.json?.network?.netprops?.findIndex((obj: any) => obj.hasOwnProperty('tempSpec'));
      if (findTempSpec != -1) {
        this.tempSpec = this.json?.network?.netprops[findTempSpec].tempSpec;
        if (this.tempSpec) {
          this.http.get(`assets/templates/${this.tempSpec}.unet`).subscribe((data: any) => {
            this.tempFileData = data;
            if (this.property == true) {
              this.editNetworkProps();
            }
          })
        }
      }
    }
    else if (this.data2.action == "addNetwork") {
      this.navbarAddNetwork = true;
      this.addNetProps();
    } else if (this.data2.action == "deleteNetwork") {
      this.deleteNetworkAndReadOnly = true;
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
      this.editNetwork(this.data2);
    }
  }

  //  ----------------------- adding network name -----------------------
  addNetworkName() {
    this.json.network.name = this.networkName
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

  // network flow
  changeNetworkFlow() {
    // it only work when user is adding netprops when user change network flow then reset all netprops and add single input netprop field
    if (this.data2.action != "edit") {
      this.json.network.netprops = [];
      this.inputNetProps = [];
      this.tempSpec = "";
      this.defaultAlternateView = "Mermaid";
      this.addNetProps();
    }

    // if netProps are updating  then making inputProps empty
    if (this.update && this.inputNetProps.length) {
      this.json.network.netprops = [];
      this.inputNetProps = [];
      this.tempSpec = "";
      this.defaultAlternateView = "Mermaid";
      this.addNetProps();
    }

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

      if (this.update == false) {
        this.fillDataAccToTemplateFile();
      } else if (this.update == true) {
        this.editNetworkProps();
      }

    })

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

  }

  showNetworkFlowFn() {
    this.showNetworkFlow = true;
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

          // removing from json while updating
          var jsonIndex = this.json?.network?.netprops?.findIndex((obj: any) => obj.hasOwnProperty(this.inputNetProps[index].key));
          if (jsonIndex != -1) {
            // deleting for json
            this.json.network.netprops.splice(jsonIndex, 1);
          }

          // deleting for input type text field or inputNetProps
          this.inputNetProps.splice(index, 1);
        }
      }
    })
  }

  fillDataAccToTemplateFile() {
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
          var arr: any = {
            key: keys[0],
            required: true
          }
          this.mandatoryNetProps.push(arr)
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
          var arr: any = {
            key: keys[0],
            required: false
          }
          this.mandatoryNetProps.push(arr)
        })
      }
    })

    // adding netProps values coming from template file into json to display
    this.inputNetProps.map((item: any, index: any) => {
      this.submitNetProps(index)
    })

  }

  submitNetProps(index: any) {
    // checking if input field have value then add new input field else don't add
    if (this.inputNetProps[index].key?.length != 0) {
      var lastIndex = this.inputNetProps.length - 1
      if (this.inputNetProps[lastIndex].key?.length != 0) {
        this.addNetProps();
      }
    }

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

  }

  closeDialog() {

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

    // sending current netprops to navbar to display in properties
    this.dataService.sendnetProps(this.json.network.netprops)

    if (this.update === false) {
      if (!this.json.network.name.length) {
        this.showError("Network name is required");
        return;
      } else if (!this.defaultAlternateView.length) {
        this.showError("Default Alternate View is required");
        return;
      } else {

        this.changeDefaultAlternateView();

        let errorOccurred = false; // Initialize error flag
        // checking if inputnodes is empty but it is required then throw error  
        this.inputNetProps.map((x: any) => {
          if (x.required && !x.value.length) {
            this.showError(`${x.key} is required`);
            errorOccurred = true; // Set the error flag
            return; // Exit the loop early
          }
        });

        if (errorOccurred) {
          // An error occurred in the loop, don't close the dialog
          return;
        }
      }

      this.checkNetNodeLinkKnownAsKey();
    } else {
      this.changeDefaultAlternateView();

      if (!this.json.network.name.length) {
        this.showError("Network name is required");
        return;
      } else if (!this.defaultAlternateView.length) {
        this.showError("Default Alternate View is required");
        return;
      } else {
        let errorOccurred = false; // Initialize error flag
        // checking if inputnodes is empty but it is required then throw error  
        this.inputNetProps.map((x: any) => {
          if (x.required && !x.value.length) {
            this.showError(`${x.key} is required`);
            errorOccurred = true; // Set the error flag
            return; // Exit the loop early
          }
        });

        if (errorOccurred) {
          // An error occurred in the loop, don't close the dialog
          return;
        }
      }
      this.checkNetNodeLinkKnownAsKey();
      // this.dialogRef.close(this.json);
    }


  }

  // common error message for all
  showError(msg: any) {
    Swal.fire({
      title: 'Error!',
      text: msg,
      icon: 'error'
    })
  }

  editNetwork(data2: any) {
    var json = data2.json
    this.update = true;
    this.showNetworkFlow = true;
    this.json = json;

    // setting prefill network flow value
    this.json.network.netprops.map((nf: any) => {
      if (nf.networkFlow) {
        this.networkFlow = nf.networkFlow
      }
    })

    this.networkName = this.json.network.name;

    // predefining default alternate view value
    this.json?.network?.netprops?.map((x: any) => {
      const keys = Object.keys(x)[0];
      const value = x[keys];
      if (keys == "Default Alternate View") {
        this.defaultAlternateView = value;
        this.changeDefaultAlternateView();
      }
    })

    // if we have networkFlow or tempSpec then set networkFlow name
    for (const item of this.json?.network?.netprops) {
      const keys = Object.keys(item)[0];
      const value = item[keys];
      if (keys == "networkFlow") {
        this.networkFlow = value;
      }

      if (keys == "tempSpec") {
        this.tempSpec = value;
      }
    }

    if (this.networkFlow) {
      this.changeNetworkFlow();
    }

    if (this.tempSpec?.length > 0) {
      this.changeTempSpec();
    } else {
      // when template file is not selected
      for (const item of this.json?.network?.netprops) {
        const keys = Object.keys(item)[0];
        const value = item[keys];
        if (keys != "networkFlow" && keys != "tempSpec" && keys != "Default Alternate View") {
          this.inputNetProps.push({
            id: this.nextId++,
            key: keys,
            value: value,
            required: false
          });
        }
      }

    }
  }

  prefillUpdateNetprops() {

    for (const item of this.json.network.netprops) {
      const keys = Object.keys(item)[0];
      const value = item[keys];
      const mandatoryItem = this.mandatoryNetProps.find((m: any) => m.key === keys);

      // hiding these key from updating
      if (keys !== "networkFlow" && keys !== "tempSpec" && keys != "Default Alternate View") {
        if (mandatoryItem && mandatoryItem.required == true) {
          this.inputNetProps.push({
            id: this.nextId++,
            key: keys,
            value: value,
            required: true
          });
        } else {
          this.inputNetProps.push({
            id: this.nextId++,
            key: keys,
            value: value,
            required: false
          });
        }
      }
    }
  }

  // this function is using for getting optional and required netprops
  editNetworkProps() {
    this.tempFileData.network.nodes.map((x: any) => {
      // adding required netProp keys and values coming from template file
      if (x.name == "requiredNetprops") {
        x?.nprops?.forEach((obj: any) => {
          // Get the key name using Object.keys() and assuming there's only one key in each object
          var keys: any = Object.keys(obj);
          // var value: any = Object.values(obj);
          keys = keys[0];
          // value = value[0];

          this.mandatoryNetProps
          var obj: any = {
            key: keys,
            required: true
          }
          this.mandatoryNetProps.push(obj)
        })
      }
      // adding optional netProp keys and values coming from template file
      else if (x.name == "optionalNetprops") {
        x?.nprops?.forEach((obj: any) => {
          // Get the key name using Object.keys() and assuming there's only one key in each object
          var keys: any = Object.keys(obj);
          // var value: any = Object.values(obj);
          keys = keys[0];
          // value = value[0];
          this.mandatoryNetProps
          var obj: any = {
            key: keys,
            required: false
          }
          this.mandatoryNetProps.push(obj)
        })
      }
    })

    if (this.update == true) {
      this.prefillUpdateNetprops();
    }
    if (this.property == true) {
      this.checkReqiredProperty();
    }

  }

  // ***************** these function will called when user add, edit and delete property from navbar *****************

  editProperty() {
    this.propertyKey = this.propertyDetails.property.key
    this.propertyVal = this.propertyDetails.property.value
    this.json = this.propertyDetails.json;
    this.json.network.netprops.map((x: any) => {
      if (x.tempSpec) {
        this.tempSpec = x.tempSpec;

        if (this.tempSpec) {
          this.http.get(`assets/templates/${this.tempSpec}.unet`).subscribe((data: any) => {
            this.tempFileData = data;
            if (this.property == true) {
              this.editNetworkProps();
            }
          })
        }
      }
    })

  }

  updateProperty() {
    // checking if the property is required then check its value
    if (this.editPropertyKey = false) {
      if (!this.propertyVal.length) {
        this.showError("This field is required")
        return
      } else {
        // find and replace the old key with new key and value for updating
        var index = this.json.network.netprops.findIndex((obj: any) => obj.hasOwnProperty(this.propertyDetails.property.key));
        this.json.network.netprops.splice(index, 1);
        var obj: any = {}
        obj[this.propertyKey] = this.propertyVal;
        this.json.network.netprops.push(obj);
        this.dialogRef.close(this.json);
      }
    } else {
      // find and replace the old key with new key and value for updating
      var index = this.json.network.netprops.findIndex((obj: any) => obj.hasOwnProperty(this.propertyDetails.property.key));
      this.json.network.netprops.splice(index, 1);
      var obj: any = {}
      obj[this.propertyKey] = this.propertyVal;
      this.json.network.netprops.push(obj);
      this.dialogRef.close(this.json);
    }
  }

  checkReqiredProperty() {
    this.mandatoryNetProps.map((x: any) => {
      if (x.key == this.propertyKey) {
        if (x.required == true) {
          this.editPropertyKey = true;
        }
        return
      }
    });
  }

  addProperty(action: any) {
    if (action == "cancel") {
      this.dialogRef.close();
    } else if (action == "submit") {
      var same = this.json.network.netprops.findIndex((obj: any) => obj.hasOwnProperty(this.propertyKey));
      if (same == -1) {
        var obj: any = {};
        obj[this.propertyKey] = this.propertyVal;
        this.json.network.netprops.push(obj);
        this.dialogRef.close(this.json);
      } else {
        this.showError(`key already exist`)
      }
    }
  }

  deleteProperty(action: any) {
    var required: boolean;
    if (action == "cancel") {
      this.dialogRef.close();
    } else if (action == "yes") {
      this.mandatoryNetProps.map((x: any) => {
        if (x.key == this.propertyKey && x.required == true) {
          required = true;
        }
      })
      if (required == true) {
        this.showError("This key is mandatory");
        this.dialogRef.close();
      } else if (this.propertyKey == 'NetworkKnownAs' || this.propertyKey == 'NodeKnownAs' || this.propertyKey == 'LinkKnownAs') {
        this.showError("This key is mandatory");
        this.dialogRef.close();
      } else {
        var index = this.json.network.netprops.findIndex((obj: any) => obj.hasOwnProperty(this.propertyKey));
        if (index != -1) {
          this.json.network.netprops.splice(index, 1);
          this.dialogRef.close(this.json);
        }
      }
    }

  }

  changeDefaultAlternateView() {
    var index = this.json?.network?.netprops?.findIndex((obj: any) => obj.hasOwnProperty("Default Alternate View"));
    var oj: any = {
      "Default Alternate View": this.defaultAlternateView
    }

    // if "Default Alternate View" does not already exist then push else update its value
    if (index == -1 || index == undefined) {
      var arr: any = {
        "name": this.json.network.name,
        "netprops": [
          { "Default Alternate View": this.defaultAlternateView }
        ]
      }

      this.json.network = arr;
      // this.json?.network?.netprops?.push(arr);
    } else {
      this.json.network.netprops[index] = oj;
    }

  }

  // this function is used to check that currect unet/json file netProps have networkKnownAs , nodeKnownAs and linkKnonwAs key or not if it is not present then set the missing key on the basis or networkFlow/Area file 
  checkNetNodeLinkKnownAsKey() {
    var selectedNetworkFlowData = this.networkFlowData.find((item: any) => item.name == this.networkFlow)
    const keysToCheck = ["NetworkKnownAs", "NodeKnownAs", "LinkKnownAs"];

    this.json?.network?.netprops?.forEach((item: any) => {
      keysToCheck.forEach(key => {
        if (!item[key]) {
          selectedNetworkFlowData?.nprops?.map((prop: any) => {
            // Get the key name using Object.keys() and assuming there's only one key in each object
            var keys: any = Object.keys(prop);
            var value: any = Object.values(prop);
            keys = keys[0];
            value = value[0];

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
        }
      });
    });

    // checking networkFlow is present or not and if not present then also check networkFlow or area is selected or not if selected then add in json
    var ind = this.json?.network?.netprops.findIndex((obj: any) => obj.hasOwnProperty("networkFlow"));
    if (ind == -1 && this.networkFlow?.length) {
      var obj: any = {}
      obj['networkFlow'] = this.networkFlow
      this.json?.network?.netprops.push(obj);
    } else if (this.networkFlow?.length) {
      // if networkFlow key is already present then updating its value
      // Get the key name using Object.keys() and assuming there's only one key in each object
      var keys: any = Object.keys(this.json?.network?.netprops[ind]);
      var value: any = Object.values(this.json?.network?.netprops[ind]);
      keys = keys[0];
      value = value[0];
      this.json.network.netprops[ind] = { [keys]: this.networkFlow };
    }

    // checking if the tempSpec is selected then push its value in json
    this.json.network.netprops.push({ ["tempSpec"]: this.tempSpec });

    // ************ checking if the netprops does not contain any of the key NetworkKnownAs , NodeKnownAs and LinkKnownAs ************ 
    //  NetworkKnownAs
    var findNetworkKnownAsIndex = this.json?.network?.netprops?.findIndex((obj: any) => obj.hasOwnProperty("NetworkKnownAs"));
    if (findNetworkKnownAsIndex == -1) {
      var obj: any = {}
      obj["NetworkKnownAs"] = "Net";
      this.json?.network?.netprops?.push(obj)
    }

    //  NodeKnownAs
    var findNodeKnownAsIndex = this.json?.network?.netprops?.findIndex((obj: any) => obj.hasOwnProperty("NodeKnownAs"));
    if (findNodeKnownAsIndex == -1) {
      var obj: any = {}
      obj["NodeKnownAs"] = "Node";
      this.json?.network?.netprops?.push(obj)
    }

    //  LinkKnownAs
    var findLinkKnownAsIndex = this.json?.network?.netprops?.findIndex((obj: any) => obj.hasOwnProperty("LinkKnownAs"));
    if (findLinkKnownAsIndex == -1) {
      var obj: any = {}
      obj["LinkKnownAs"] = "Link";
      this.json?.network?.netprops?.push(obj)
    }

    // checking if NetworkKnownAs / NodeKnownAs / LinkKnownAs any of these key is present in inputNetProps then push that key value in json otherwise push the areafile or networkFlow file key value
    this.inputNetProps.map((x: any) => {
      if (x?.key == "NetworkKnownAs" && x?.value?.length > 0) {
        var find1 = this.json?.network?.netprops?.findIndex((obj: any) => obj.hasOwnProperty("NetworkKnownAs"));
        if (find1 != -1) {
          var jjj: any = {}
          jjj["NetworkKnownAs"] = x.value;
          this.json.network.netprops[find1] = jjj
        }
      }

      if (x?.key == "NodeKnownAs" && x?.value?.length > 0) {
        var find1 = this.json?.network?.netprops?.findIndex((obj: any) => obj.hasOwnProperty("NodeKnownAs"));
        if (find1 != -1) {
          var jjj: any = {}
          jjj["NodeKnownAs"] = x.value;
          this.json.network.netprops[find1] = jjj
        }
      }

      if (x?.key == "LinkKnownAs" && x?.value?.length > 0) {
        var find1 = this.json?.network?.netprops?.findIndex((obj: any) => obj.hasOwnProperty("LinkKnownAs"));
        if (find1 != -1) {
          var jjj: any = {}
          jjj["LinkKnownAs"] = x.value;
          this.json.network.netprops[find1] = jjj
        }
      }
    })

    // adding the missing keys which is inside inputNetProps but not in json
    this.inputNetProps.forEach(prop => {
      const inputNetPropskey = prop.key;
      const inputNetPropsvalue = prop.value;
      if (inputNetPropskey?.length > 0) {
        var index = this.json?.network?.netprops.findIndex((obj: any) => obj.hasOwnProperty(inputNetPropskey));
        if (index == -1) {
          this.json?.network?.netprops.push({ [inputNetPropskey]: inputNetPropsvalue });
        }
      }
    });

    // sending current netprops to navbar to display in properties
    this.dataService.sendnetProps(this.json.network.netprops);

    this.dialogRef.close(this.json);
  }

  // this fn called only when user send cmd to add nProp or add Network from menu or navbar
  submitNavbarNetworkProps(index: any) {

    if (this.inputNetProps[index].key.length) {

      var findTempSpec = this.data2?.json?.network?.netprops?.findIndex((obj: any) => obj.hasOwnProperty(this.inputNetProps[index].key));

      if (findTempSpec != -1) {
        this.showError("Key already exist");
        this.inputNetProps[index].key = "";
        this.inputNetProps[index].value = "";
      } else {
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

            const existingItemIndex = transformedArray.findIndex((obj: any) => obj.hasOwnProperty(item.key));
            if (existingItemIndex == -1) {
              const transformedItem: any = {};
              transformedItem[item.key] = item.value;
              if (item.key?.length) {
                transformedArray.push(transformedItem);
                //   // checking if input field have value then add new input field else don't add
                if (this.inputNetProps[index].key?.length != 0) {
                  var lastIndex = this.inputNetProps.length - 1
                  if (this.inputNetProps[lastIndex].key?.length != 0) {
                    this.addNetProps();
                  }
                }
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
        this.netprops = transformedArray;
      }


    }
  }

  submitAddedProperty() {
    this.netprops.map((x: any) => {
      // Get the key name using Object.keys() and assuming there's only one key in each object
      var keys: any = Object.keys(x);
      var value: any = Object.values(x);
      keys = keys[0];
      value = value[0];
      var obj: any = {}
      obj[keys] = value;
      this.data2.json.network.netprops.push(obj)
      this.dialogRef.close(this.data2.json);
    })
  }

  closePopUP() {
    this.dialogRef.close();
  }

}

