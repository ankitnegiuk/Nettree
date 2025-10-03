import { Component, OnInit, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import Swal from 'sweetalert2'
@Component({
  selector: 'app-add-data',
  templateUrl: './add-data.component.html',
  styleUrls: ['./add-data.component.scss']
})
export class AddDataComponent implements OnInit {

  showAddLink: boolean = false;
  links: any;
  nodes: any;
  left: any = "";
  right: any = "";
  name: any = "";
  label: any = "";
  inputFields: { id: number, key: string, value: string, required: boolean }[] = [];
  nextId = 1;

  constructor(
    public dialogRef: MatDialogRef<AddDataComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
  ) { }

  action: any;
  editLinkName: boolean = false;
  showLpropOnly: boolean = false;
  showNpropOnly: boolean = false;
  selectedNodeName: any = "";

  ngOnInit(): void {

    this.selectedNodeName = this.data.selectedNodeName;
    this.action = this.data.action;
    this.data = this.data.data;
    this.nodes = this.data.nodes;
    this.links = this.data.links;

    if (this.action == "edit") {

      this.left = this.data.obj.leftnode;
      this.right = this.data.obj.rightnode;
      this.name = this.data.obj.name;
      this.data.obj.lprops.map((x: any, index: any) => {
        let key = Object.keys(x)[0]; // Get the key from the object
        let value = x[key];          // Get the corresponding value

        // If key's value is "Name" then make it required
        if (key == "Name") {
          this.inputFields.push({ id: index, key: key, value: value, required: true });
        } else {
          this.inputFields.push({ id: index, key: key, value: value, required: false });
        }
      })
      this.editLinkName = true;
    }
    // when adding link from popup component or addLinks-dialog component
    else if (this.action == "add") {
      this.left = this.data.obj.leftnode;
    }
    else if (this.action == "addlProp") {
      this.showLpropOnly = true;
      this.addInputField();
    } else if (this.action == "addNProp") {
      this.showNpropOnly = true;
      this.addInputField();
    } else if (this.action == "editNProp") {
      this.showNpropOnly = true;
      var selectedNodeData = this.nodes.find((node: any) => node.name == this.selectedNodeName)
      selectedNodeData.nprops.map((x: any, index: any) => {
        let key = Object.keys(x)[0]; // Get the key from the object
        let value = x[key];          // Get the corresponding value
        // If key's value is "Name" then make it required
        if (key == "Name") {
          this.inputFields.push({ id: index, key: key, value: value, required: true });
        } else {
          this.inputFields.push({ id: index, key: key, value: value, required: false });
        }
      })
    } else if (this.action == "addLink") {
      this.showAddLink = true;

    }

  }

  close() {
    this.dialogRef.close();
  }

  changeNode() {

    if (this.left?.length && this.right?.length) {
      this.name = this.left + "-" + this.right;
    }

    if (this.left == this.right) {
      let tree = this.links.find((t: any) => t.name == this.name)
      if (tree) {
        // ****** adding same link with different incremented name *******
        let suffix = 1;
        let newName = this.name + suffix;
        while (this.links.some((obj: any) => obj.name === newName)) {
          suffix++;
          newName = this.name + suffix;
        }
        this.name = newName;
        this.editLinkName = true;
      }
    } else {
      this.editLinkName = false;
    }

  }

  addInputField() {
    this.inputFields.push({ id: this.nextId++, key: '', value: '', required: false });
  }

  removeInputField(id: number) {
    const index = this.inputFields.findIndex(field => field.id === id);
    if (index !== -1) {
      this.inputFields.splice(index, 1);
    }
  }

  submit() {
    if (this.name?.length == 0 || this.left?.length == 0 || this.right?.length == 0) {
      Swal.fire({
        title: 'Error!',
        text: 'All fields are required',
        icon: 'error'
      })
      return;
    }

    if (this.action == "add" || this.action == "addLink") {
      const transformedArray: any = [];
      for (const item of this.inputFields) {
        const transformedItem: any = {};
        transformedItem[item.key] = item.value;
        transformedArray.push(transformedItem);
      }

      var obj = {
        "name": this.name,
        "leftnode": this.left,
        "rightnode": this.right,
        "lprops": transformedArray
      }

      // checking if same link is exist then modify its name and push into link array
      var sameLink = this.links.findIndex((x: any) => x.leftnode && x.rightnode && x.name == obj.name)
      if (sameLink == -1) {
        this.links.push(obj);
        var arr = {
          newLinks: this.links
        }
        this.dialogRef.close(arr);
      } else {
        // ****** adding same link with different incremented name start *******
        let suffix = 1;
        let newName = obj.name + suffix;
        while (this.links.some((obj: any) => obj.name === newName)) {
          suffix++;
          newName = obj.name + suffix;
        }
        obj.name = newName;
        this.links.push(obj);

        var arr = {
          newLinks: this.links
        }
        this.dialogRef.close(arr);
      }
    } else if (this.action == "edit") {
      let tree = this.links.find((t: any) => t.name == this.name && this.data.obj.name != t.name)
      if (tree) {
        Swal.fire({
          title: 'Error!',
          text: 'Link already Exist',
          icon: 'error'
        })
        return
      } else {
        const transformedArray: any = [];
        for (const item of this.inputFields) {
          const transformedItem: any = {};
          transformedItem[item.key] = item.value;
          transformedArray.push(transformedItem);
        }

        this.links.map((x: any) => {
          if (x.name == this.data.obj.name) {
            x.name = this.name;
            x.leftnode = this.left;
            x.rightnode = this.right;
            x.lprops = transformedArray;
          }
        })

        var arr = {
          newLinks: this.links
        }
        this.dialogRef.close(arr);
      }
    }
  }

  // this function if for submitting lprops only when user select add lProps option from popup component
  submitLprops() {
    if (this.inputFields?.length > 0) {

      let errorOccurred = false;

      this.inputFields.forEach((x: any) => {
        if (x.key.length > 0) {
          const keyPresent = this.data.obj.lprops.findIndex((obj: any) => obj.hasOwnProperty(x.key));
          if (keyPresent == -1) {
            const ob: any = {};
            ob[x.key] = x.value;
            this.data.obj.lprops.push(ob);
          } else {
            this.showError("Key already exists");
            errorOccurred = true;
            return; // Exit the loop when an error occurs
          }
        }
      });

      if (errorOccurred) {
        return; // Exit the function when an error occurs
      }

      // Continue with the rest of the code
      const linkIndex = this.links.findIndex((link: any) => link.name == this.data.obj.name);
      if (linkIndex != -1) {
        this.links[linkIndex].lprops = this.data.obj.lprops;
      }
      const arr = {
        newLinks: this.links,
      };
      this.dialogRef.close(arr);
    }
  }


  // common error function with dynamic message
  showError(msg: any) {
    Swal.fire({
      title: 'Error!',
      text: msg,
      icon: 'error'
    })
  }

  // add, edit and delete nProp
  submitNProp() {

    if (this.inputFields?.length > 0) {
      let errorOccurred = false;
      if (this.action == "addNProp") {
        this.inputFields.forEach((x: any) => {
          if (x.key.length > 0) {
            const nodeIndex = this.nodes.findIndex((node: any) => node.name == this.selectedNodeName);
            if (nodeIndex != -1) {
              var sameNprop = this.nodes[nodeIndex].nprops.findIndex((obj: any) => obj.hasOwnProperty(x.key));
              if (sameNprop == -1) {
                var ob: any = {}
                ob[x.key] = x.value
                this.nodes[nodeIndex].nprops.push(ob)
              } else {
                this.showError("Key already exists");
                errorOccurred = true;
                return; // Exit the loop when an error occurs
              }
            }
          }
        });

        if (errorOccurred) {
          return; // Exit the function when an error occurs
        }

        // Continue with the rest of the code
        // console.log(this.nodes)
        const arr = {
          newNodes: this.nodes,
        };
        this.dialogRef.close(arr);
      } else if (this.action == "editNProp") {
        const nodeIndex = this.nodes.findIndex((node: any) => node.name == this.selectedNodeName);
        this.nodes[nodeIndex].nprops = [];
        this.inputFields.map((x: any) => {
          var obj: any = {}
          obj[x.key] = x.value
          this.nodes[nodeIndex].nprops.push(obj);
        })
      }
      const arr = {
        newNodes: this.nodes,
      };
      this.dialogRef.close(arr);
    }

  }




}
