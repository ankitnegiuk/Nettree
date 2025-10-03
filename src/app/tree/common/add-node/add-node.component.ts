import { Component, Renderer2, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import Swal from 'sweetalert2'
@Component({
  selector: 'app-add-node',
  templateUrl: './add-node.component.html',
  styleUrls: ['./add-node.component.scss']
})
export class AddNodeComponent {

  // for adding node
  inputNodes: { name: any, editNode: boolean, nprops: { key: any, value: any, required: boolean }[] }[] = [];
  nodeProps: any = [];

  nodes: any = [];
  type: any
  nodeLink: any = []
  links: any = []
  nodeArr: any

  constructor(
    public dialogRef: MatDialogRef<AddNodeComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private renderer: Renderer2
  ) { }

  ngOnInit(): void {
    this.addNode();
    this.nodes = this.data.node;
    this.nodeArr = this.data.nodeArr
    this.type = this.data.type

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

    if (this.type == 'KnownNav' && this.inputNodes.length - 1 > 1) {
      this.addLink()
    }

  }

  changeLink(index: any) {

    let find: any = this.links[index]

    if (find.positionType == 'Link Out') {
      this.links[index].from = find.from
      this.links[index].to = find.to
      this.links[index].arrow = '<-',
        this.links[index].positionType = 'Link In'
    } else {
      this.links[index].from = find.from
      this.links[index].to = find.to
      this.links[index].arrow = '->',
        this.links[index].positionType = 'Link Out'
    }
  }

  addLink() {
    // this.inputNodes = []
    this.nodeLink = []
    let links: any = []
    this.links = []
    for (let i = 1; i <= this.inputNodes.length - 1; i++) {
      if (this.inputNodes[i].name) {

        // checking link already exist or not
        var sameLink = this.links.findIndex((x: any) => x.from == this.inputNodes[0].name && x.to == this.inputNodes[i].name)
        if (sameLink == -1) {
          this.links.push({
            from: this.inputNodes[0].name,
            to: this.inputNodes[i].name,
            arrow: '->',
            positionType: 'Link Out'
          })
        }

      }
    }


  }

  removeNode(index: any) {
    let ind: any = this.inputNodes[index];

    // DELETING LINK FROM LINKS
    if (this.links.length) {
      let findIndex: any = this.links.findIndex((f: any) => f.to == ind.name)
      if (findIndex != -1) this.links.splice(findIndex, 1)
    }
    Swal.fire({
      title: 'Are you sure you want to delete this node?',
      showDenyButton: true,
      showCancelButton: false,
      confirmButtonText: 'Yes',
      denyButtonText: `No`,
    }).then((result) => {
      /* Read more about isConfirmed, isDenied below */
      if (result.isConfirmed) {
        // deleting selected node
        this.inputNodes?.splice(index, 1);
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

  closeDialog() {
    this.inputNodes.map((x: any, index: any) => {

      delete x['editNode'];
      // removing empty nodes
      if (!x.name.length) {
        this.inputNodes.splice(index, 1)
      }
    })

    if (this.nodes?.length) {
      for (const inputNode of this.inputNodes) {
        const exists = this.nodes.findIndex((node: any) => node.name === inputNode.name);
        if (exists == -1) {
          this.nodes.push(inputNode);
        }
      }
    } else {
      this.nodes = this.inputNodes;
    }

    this.nodes = this.nodes.filter((x: any) => x.name.length > 0)

    // updating links on the basis of arrow
    this.links.map((check: any) => {
      var L: any = check.from;
      var R: any = check.to;
      if (check.arrow == "<-") {
        check.from = R;
        check.to = L;
        check.arrow = "->";
        check.positionType = "Link Out"
      }
    })

    this.dialogRef.close({ nodes: this.nodes, links: this.links });

  }

  // common error message for all
  showError(msg: any) {
    Swal.fire({
      title: 'Error!',
      text: msg,
      icon: 'error'
    })
  }

  closePopUP() {
    this.dialogRef.close();
  }

}
