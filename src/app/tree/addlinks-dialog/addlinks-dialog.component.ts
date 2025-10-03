import { Component, Inject, OnInit } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialog } from '@angular/material/dialog';
import { KeyValue } from '@angular/common';
import { AddDataComponent } from '../add-data/add-data.component';
import { DataserviceService } from 'src/app/shared/dataservice.service';
@Component({
  selector: 'app-addlinks-dialog',
  templateUrl: './addlinks-dialog.component.html',
  styleUrls: ['./addlinks-dialog.component.scss']
})
export class AddlinksDialogComponent implements OnInit {

  leftNodesData: any
  rightNodesData: any
  leftNode: any
  rightNode: any
  showModal: boolean = true
  nodes: any
  upperArr: any;
  lowerArr: any;
  type: any;
  newLinks: any;
  showExpandCollapse: boolean = true;
  data: any;
  private onCompare(_left: KeyValue<any, any>, _right: KeyValue<any, any>): number { return -1; }
  constructor(
    // public dialogRef: MatDialogRef<AddlinksDialogComponent>,
    // @Inject(MAT_DIALOG_DATA) public data: any,
    public dialog: MatDialog,
    private dataService: DataserviceService
  ) {

    this.dataService.ddd.subscribe((res: any) => {
      if (res) {
        this.data = res;
        this.type = this.data.type;
        this.upperArr = this.data.upperArr;
        this.lowerArr = this.data.lowerArr;
        this.leftNode = this.data.obj.leftnode;
        this.rightNode = this.data.obj.rightnode;
        this.nodes = this.data.nodes
        this.leftNodesData = this.nodes.find((d: any) => d.name == this.leftNode).nprops;
        this.rightNodesData = this.nodes.find((d: any) => d.name == this.rightNode).nprops;

        if (this.type == 'above') {
          this.checksubnode(this.data?.obj, this.data?.upperArr, this.data?.index)
        } else {
          this.checksubnode(this.data?.obj, this.data?.lowerArr, this.data?.index)
        }

      }
    })


  }

  ngOnInit(): void {



  }

  getItemKeyValue(item: any): any {
    let key = Object.keys(item)[0]; // Get the key from the object
    let value = item[key];          // Get the corresponding value
    let obj = [];
    obj.push({ key: key, value: value });
    return obj
  }

  // close() {
  //   this.dialogRef.close();
  // }


  // delete node with its sub nodes
  delete() {
    this.expandClick(this.data?.index, this.data?.type)
  }

  expandClick(index: number, type: string) {
    // console.log("index = ", index)
    // console.log("type = ", type)
    if (type == 'above') {
      // this.upperArr[index].isExpand = !this.upperArr[index].isExpand
      this.findParent(this.upperArr, this.upperArr[index], index);
    } else {

      // this.lowerArr[index].isExpand = !this.lowerArr[index].isExpand
      this.findParent(this.lowerArr, this.lowerArr[index], index);
    }
  }

  // delete function 
  async findParent(data: any[], e: any, index: any) {
    // console.log("e = ", e)
    // **************** delete only selected node start ****************
    var filteredArray = this.data?.links?.filter((item: any) => item?.name != e?.name);
    var obj = {
      data: filteredArray,
      action: "delete",
      link: e
    }
    // console.log(obj, 'obj')
    // this.dialogRef.close(obj);

    // this.dataService.sendDialogData(obj)
    this.dataService.setData(obj);
    // **************** delete only selected node end ****************


    // **************** delete all linked nodes and subnodes start ****************
    // let i = index + 1
    // let j = index - 1
    // e.status = false;
    // while (i <= data.length) {
    //   if (data[i] && data[i].spaces == (e.spaces - 1) && data[i]['type'] == 'below' &&
    //     ((data[i]['parentName'] == e.leftnode && e.type == 'above') || (data[i]['parentName'] == e.rightnode && e.type == 'below'))) {

    //     data[i].status = false;

    //     let index2 = data.findIndex((l: any) => data[i]['name'] == l.name)
    //     if (data[i].isExpand) {
    //       await this.findParent(data, data[i], index2);
    //     }
    //   }
    //   else if (data[i] && data[i].spaces >= (e.spaces)) {
    //     i = data.length
    //   }
    //   i++
    // }

    // while (j >= 0) {
    //   if (data[j] && data[j].spaces == (e.spaces - 1) && data[j]['type'] == 'above' &&
    //     ((data[j]['parentName'] == e.leftnode && e.type == 'above') || (data[j]['parentName'] == e.rightnode && e.type == 'below'))) {

    //     data[j].status = false;

    //     let index2 = data.findIndex((l: any) => data[j]['name'] == l.name)
    //     if (data[j].isExpand) {
    //       await this.findParent(data, data[j], index2);
    //     }

    //   }
    //   else if (data[j] && data[j].spaces >= (e.spaces)) {
    //     j = 0
    //   }
    //   j--
    // }
    // var obj = {
    //   data: data,
    //   type: this.type,
    //   action: "delete"
    // }
    // this.dialogRef.close(obj);
    // **************** delete all linked nodes and subnodes end ****************


  }

  // adding new links
  add() {

    var obj = {
      action: 'add',
      data: this.data
    }
    const dialogRef = this.dialog.open(AddDataComponent, {
      data: obj
    })
    dialogRef.afterClosed().subscribe((result: any) => {
      if (result) {
        this.newLinks = result.newLinks;
        var obj = {
          newLinks: this.newLinks,
          action: "add"
        }

        // this.dialogRef.close(obj);
        // this.dataService.sendDialogData(obj)
        this.dataService.setData(obj);
      }
    });
  }

  // expand and collapse 
  expand() {
    var obj = {
      index: this.data.index,
      type: this.type,
      action: "expandCollapse"
    }
    // this.dialogRef.close(obj);
    // this.dataService.sendDialogData(obj)
    this.dataService.setData(obj);
  }

  // change focus
  changeFocus() {
    var obj = {
      action: "changeFocus",
      newStartPoint: this.data?.obj?.type == "above" ? this.data?.obj?.leftnode : this.data?.obj?.rightnode
    }

    // console.log(obj)
    // this.dialogRef.close(obj);
    // this.dataService.sendDialogData(obj)
    this.dataService.setData(obj);
  }

  // checking last node of the array
  checksubnode(obj: any, arr: any, index: any) {
    let i = index + 1
    let j = index - 1
    let childobj: any;

    while (!childobj && i <= arr?.length) {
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
    if (childobj == undefined) {
      this.showExpandCollapse = false;
    } else {
      this.showExpandCollapse = true;
    }

  }

  edit() {
    var obj = {
      action: 'edit',
      data: this.data
    }
    const dialogRef = this.dialog.open(AddDataComponent, {
      data: obj
    })
    dialogRef.afterClosed().subscribe((result: any) => {
      if (result) {
        this.newLinks = result.newLinks;
        var obj = {
          newLinks: this.newLinks,
          action: "add"
        }
        // this.dialogRef.close(obj);
        // this.dataService.sendDialogData(obj)
        this.dataService.setData(obj);
      }
    });
  }

  addLprop() {
    var obj = {
      action: 'addlProp',
      data: this.data
    }
    const dialogRef = this.dialog.open(AddDataComponent, {
      data: obj
    })
    dialogRef.afterClosed().subscribe((result: any) => {
      if (result) {
        this.newLinks = result.newLinks;
        var obj = {
          newLinks: this.newLinks,
          action: "add"
        }
        // this.dialogRef.close(obj);
        // this.dataService.sendDialogData(obj)
        this.dataService.setData(obj);
      }
    });
  }

  checkHyperLinkAndRedirect(key: any, val: any) {
    if (key == "hyperlink") {
      window.open(val, "_blank")
    }
  }

  // add edit delete nProp
  addNProp(node: any) {
    var obj = {
      action: 'addNProp',
      data: this.data,
      selectedNodeName: node
    }

    const dialogRef = this.dialog.open(AddDataComponent, {
      data: obj
    })
    dialogRef.afterClosed().subscribe((result: any) => {
      if (result) {
        var obj = {
          newNodes: result.newNodes,
          action: "addNProp"
        }
        // this.dataService.sendDialogData(obj)
        this.dataService.setData(obj);
      }
    });
  }

  editNProp(node: any) {
    var obj = {
      action: 'editNProp',
      data: this.data,
      selectedNodeName: node
    }

    const dialogRef = this.dialog.open(AddDataComponent, {
      data: obj
    })
    dialogRef.afterClosed().subscribe((result: any) => {
      if (result) {
        var obj = {
          newNodes: result.newNodes,
          action: "addNProp"
        }
        // this.dataService.sendDialogData(obj)
        this.dataService.setData(obj);
      }
    });
  }

}
