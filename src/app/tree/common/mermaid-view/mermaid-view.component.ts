import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { DataserviceService } from 'src/app/shared/dataservice.service';
import mermaid from 'mermaid';

@Component({
  selector: 'app-mermaid-view',
  templateUrl: './mermaid-view.component.html',
  styleUrls: ['./mermaid-view.component.scss']
})
export class MermaidViewComponent implements OnInit {

  @ViewChild("mermaid", { static: true }) mermaid: ElementRef;


  flowChart: any = [];

  jsonArr: any = {
    data: [], // Start with an empty array, explicitly typed
    shapes: [],
    position: 'TB'
  }

  stringFlowChart: any = "";
  config: any = { startOnLoad: false };
  nodes: any = []
  oldlinks: any = []

  constructor(
    private dataservice: DataserviceService
  ) { }

  ngOnInit(): void {
    this.getMermaidViewStatus();
  }

  getMermaidViewStatus() {
    this.dataservice.getmermaidData().subscribe((res: any) => {
      this.oldlinks = res?.network?.links;
      this.nodes = res?.network?.nodes;
      if (this.oldlinks.length && this.nodes?.length) {
        this.createMermaidJsonArr()
      }
    })
  }


  createMermaidJsonArr() {
    this.jsonArr = {
      data: [], // Start with an empty array, explicitly typed
      shapes: [],
      position: 'TB'
    }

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

    // this.createFlowChart()
    this.createFlowchart()

    setTimeout(() => {
      mermaid.initialize(this.config);
      this.renderDidagram();
    }, 100)
  }

  async renderDidagram() {
    const { svg } = await mermaid.render(`graphDiv`, this.stringFlowChart);
    this.mermaid.nativeElement.innerHTML = svg;
  }

  createFlowchart() {
    this.flowChart = [];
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

}
