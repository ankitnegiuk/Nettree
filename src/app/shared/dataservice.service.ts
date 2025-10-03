import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, Subject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class DataserviceService {

  private dataSubject = new Subject<any>();
  private templateData = new Subject<any>();
  private url = new Subject<any>();
  private jsonData = new Subject<any>();
  private exampleName = new Subject<any>();
  private downloadFile = new Subject<any>();
  private showDownloadBtn = new Subject<any>();
  private focusName = new Subject<any>();
  private showNettree = new Subject<any>();
  private showMermaid = new Subject<any>();
  private showJson = new Subject<any>();
  private netprops = new Subject<any>();
  private sendDataOfDialog = new Subject<any>();
  private addDelEditNewNetTree = new Subject<any>();
  private editProperties = new Subject<any>();
  private defaultView = new Subject<any>();
  private showKnownNav = new Subject<any>();
  private viewKnownNavData = new Subject<any>();
  private viewUnetJsonData = new Subject<any>();
  private viewMermaidData = new Subject<any>();
  private refreshNetTree = new Subject<any>();

  public externalJson: any = '';
  private extrJsn = new BehaviorSubject(this.externalJson);
  jsndata = this.extrJsn.asObservable();

  transferJson(data: any) {
    this.extrJsn.next(data)
  }

  public externalJson2: any = '';
  private extrJsn2 = new BehaviorSubject(this.externalJson);
  jsndata2 = this.extrJsn2.asObservable();

  transferJson2(data: any) {
    this.extrJsn2.next(data)
  }

  // for assets files sending to nettree only 
  public assetsJson1: any = '';
  private assetsJsn1 = new BehaviorSubject(this.externalJson);
  assetsjsndata1 = this.assetsJsn1.asObservable();

  sendAssetsJson1(data: any) {
    this.assetsJsn1.next(data)
  }

  public assetsJson2: any = '';
  private assetsJsn2 = new BehaviorSubject(this.externalJson);
  assetsjsndata2 = this.assetsJsn2.asObservable();

  sendAssetsJson2(data: any) {
    this.assetsJsn2.next(data)
  }

  // example new sending way
  private exampleNewName = new BehaviorSubject<any>(null);
  exampledata$ = this.exampleNewName.asObservable();

  sendNewExample(data: any) {
    this.exampleNewName.next(data);
  }

  constructor(
    private http: HttpClient
  ) {

  }

  sendData(data: any) {
    this.dataSubject.next(data);
  }

  getData(): Observable<any> {
    return this.dataSubject.asObservable();
  }

  sendTemplate(data: any) {
    this.templateData.next(data);
  }

  getTemplate(): Observable<any> {
    return this.templateData.asObservable();
  }

  sendUrl(data: any) {
    this.url.next(data);
  }

  getUrl(): Observable<any> {
    return this.url.asObservable();
  }

  sendJsonFile(data: any) {
    this.jsonData.next(data);
  }

  getJsonFile(): Observable<any> {
    return this.jsonData.asObservable();
  }

  sendExampleName(data: any) {
    this.exampleName.next(data);
  }

  getExampleName(): Observable<any> {
    return this.exampleName.asObservable();
  }

  sendDownloadCmd(data: any) {
    this.downloadFile.next(data);
  }

  getDownloadCmd(): Observable<any> {
    return this.downloadFile.asObservable();
  }

  sendFocus(data: any) {
    this.focusName.next(data);
  }

  getFocus(): Observable<any> {
    return this.focusName.asObservable();
  }

  sendNettreeStatus(data: any) {
    this.showNettree.next(data);
  }

  getNettreeStatus(): Observable<any> {
    return this.showNettree.asObservable();
  }

  sendMermaidStatus(data: any) {
    this.showMermaid.next(data);
  }

  getMermaidStatus(): Observable<any> {
    return this.showMermaid.asObservable();
  }

  sendJsonStatus(data: any) {
    this.showJson?.next(data);
  }

  getJsonStatus(): Observable<any> {
    return this.showJson.asObservable();
  }

  sendnetProps(data: any) {
    this.netprops.next(data);
  }

  getnetProps(): Observable<any> {
    return this.netprops.asObservable();
  }

  public dialogData: any = '';
  private ddata = new BehaviorSubject(this.dialogData);
  ddd = this.ddata.asObservable();

  transferDialogData(data: any) {
    this.ddata.next(data)
  }

  // sending data from one component to another component using this service function
  private sharedData: Subject<any> = new Subject<any>();
  sharedData$: Observable<any> = this.sharedData.asObservable();
  setData(data: any) {
    this.sharedData.next(data);
  }

  sendDialogData(data: any) {
    this.sendDataOfDialog.next(data);
  }

  getDialogData(): Observable<any> {
    return this.sendDataOfDialog.asObservable();
  }

  sendActionToNetTree(data: any) {
    this.addDelEditNewNetTree.next(data);
  }

  getActionFromNavbar(): Observable<any> {
    return this.addDelEditNewNetTree.asObservable();
  }

  sendEditPropperty(data: any) {
    this.editProperties.next(data);
  }

  getEditPropperty() {
    return this.editProperties.asObservable();
  }

  sendDefaultView(data: any) {
    this.defaultView.next(data);
  }

  getDefaultView() {
    return this.defaultView.asObservable();
  }

  // getting asset folder files names list
  getAssetFiles(): Observable<any> {
    return this.http.get('assets/assetsFiles.unet');
  }

  // this function for when "nProp" key of "Link" and a value of a URL/URI and an extension of .unet
  fetchLinkFileData(link: any) {
    return this.http.get(link);
  }

  sendKnownNavStatus(data: any) {
    this.showKnownNav.next(data);
  }

  getKnownNavStatus(): Observable<any> {
    return this.showKnownNav.asObservable();
  }

  sendDataViewToKnownNav(data: any) {
    this.viewKnownNavData.next(data);
  }

  getDataViewToKnownNav() {
    return this.viewKnownNavData.asObservable();
  }

  sendUnetData(data: any) {
    this.viewUnetJsonData.next(data);
  }

  getUnetData() {
    return this.viewUnetJsonData.asObservable();
  }

  sendMermaidData(data: any) {
    this.viewMermaidData.next(data);
  }

  getmermaidData() {
    return this.viewMermaidData.asObservable();
  }

  sendRefreshData(data: any) {
    this.refreshNetTree.next(data);
  }
  getRefreshData() {
    return this.refreshNetTree.asObservable();
  }


}
