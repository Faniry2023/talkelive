import { inject, Injectable } from '@angular/core';
import { HubConnection, HubConnectionBuilder } from '@microsoft/signalr';
import { AuthService } from './auth.service';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class VideoChatService {
  hubUrl = 'https://talkinglive.runasp.net/hubs/video';
  // hubUrl = 'https://localhost:7095/hubs/video';
  hubConnection!:HubConnection;
  private authService = inject(AuthService);
  public offerReceived = new BehaviorSubject<{senderId:string,offer:RTCSessionDescriptionInit} | null>(null);
  public answerReceived = new BehaviorSubject<{senderId:string,answer:RTCSessionDescription} | null>(null);
  public iceCandidateReceived = new BehaviorSubject<{senderId:string,candidate:RTCIceCandidate} | null>(null);
  incomingCall = false;
  isCallActive = false;
  remoteUserId = '';
  peerConnectio!:RTCPeerConnection;
  startConnection(){
    this.hubConnection = new HubConnectionBuilder()
    .withUrl(this.hubUrl,{
      accessTokenFactory:()=> this.authService.getAccessToken!
    })
    .withAutomaticReconnect()
    .build();

    this.hubConnection.start().catch((err) => console.error("Erreur de connection de SignalR : " , err));
    this.hubConnection.on("ReceiverOffer", (senderId,offer)=>{
      this.offerReceived.next({senderId, offer:JSON.parse(offer)});
    });

    this.hubConnection.on("ReceiveAnswer",(senderId,answer) =>{
      this.answerReceived.next({senderId, answer:JSON.parse(answer)});
    }) 

    this.hubConnection.on("ReceiveIceCandidate",(senderId,candidate) =>{
      this.iceCandidateReceived.next({senderId, candidate:JSON.parse(candidate)})
    })
  }

  SendOffer(receiverId:string,offer:RTCSessionDescriptionInit){
    this.hubConnection.invoke("SendOffer", receiverId, JSON.stringify(offer));
  }
  
  SendAnswer(receiverId:string, answer:RTCSessionDescriptionInit){
    this.hubConnection.invoke("SendAnswer", receiverId, JSON.stringify(answer));
  }

  SendIceCandidate(receiverId:string, candidate:RTCIceCandidate){
    this.hubConnection.invoke("SendIceCandidate", receiverId, JSON.stringify(candidate));
  }

  SendEndCall(receiverId:string){
    this.hubConnection.invoke("EndCall", receiverId)
  }
}
