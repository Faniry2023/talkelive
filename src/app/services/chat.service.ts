import { inject, Injectable, signal } from '@angular/core';
import { User } from '../models/user';
import { AuthService } from './auth.service';
import{HubConnection, HubConnectionBuilder, HubConnectionState} from '@microsoft/signalr';
import { Message } from '../models/message';
@Injectable({
  providedIn: 'root'
})
export class ChatService {
  private authService = inject(AuthService);
  // private hubUrl = 'https://localhost:7095/hubs/chat';
  private hubUrl = 'https://talkinglive.runasp.net/hubs/chat';
  private hubConnection? : HubConnection;
  onlineUsers = signal<User[]>([]);
  chatMessages = signal<Message[]>([])
  currentOpenedChat = signal<User | null>(null);
  isLoading = signal<boolean>(true);
  nvMsg=0;
  autoScrollEnable = signal<boolean>(true);

  startConnection(token:string, senderId?:string){
    if(this.hubConnection?.state === HubConnectionState.Connected) return;
    this.nvMsg = 1;
    if(this.hubConnection){
      this.hubConnection.off('ReceiveNewMessage');
      this.hubConnection.off('ReceiveMessageList');
      this.hubConnection.off('OnlineUsers');
      this.hubConnection.off('NotifyTypingToUser');
      this.hubConnection.off('Notify');
    }
    this.hubConnection = new HubConnectionBuilder()
    .withUrl(`${this.hubUrl}?senderId=${senderId || ''}`,{
      accessTokenFactory:() => token
    }).withAutomaticReconnect()
    .build();

    this.hubConnection.start()
    .then(() =>{
      console.log('connection started');
    })
    .catch((error) =>{
      console.log('Connection or login error', error);
    });

    this.hubConnection!.on('Notify',(user:User) =>{
      Notification.requestPermission().then((result) =>{
        if(result == "granted"){
          new Notification('Active now',{
            body:user.fullName + 'est en ligne',
            icon:user.profileImage
          });
        }
        
      })
    })

    this.hubConnection!.on('OnlineUsers',(user:User[]) =>{
      console.log(user);
      this.onlineUsers.update(() =>
        user.filter(
          (user) =>
            user.userName !== this.authService.currentLoggedUser!.userName
      ));
    });

    this.hubConnection!.on("NotifyTypingToUser",(senderUserName)=>{
      this.onlineUsers.update((users) =>
        users.map((user)=>{
          if(user.userName === senderUserName){
            user.isTyping = true;
          }
          return user;
        })
      )
      setTimeout(()=>{
      this.onlineUsers.update((users)=> 
        users.map((user)=>{
          if(user.userName === senderUserName){
            user.isTyping = false;
          }
          return user;
        })
      )
    } ,6000);
    });

    

    this.hubConnection!.on("ReceiveMessageList",(message) =>{
      this.isLoading.update(()=>true)
      this.chatMessages.update(messages=>[...message,...messages]);
      this.isLoading.update(() => false);
    });
    this.hubConnection!.on('ReceiveNewMessage',(message:Message)=>{

      let audio = new Audio('assets/notification.wav');
      audio.play();
      document.title = '('+this.nvMsg+') nouveau méssage';
      this.nvMsg++;
      this.chatMessages.update((messages)=>[...messages,message]);
    }); 

  }



  disconnectConnection(){
    if(this.hubConnection?.state === HubConnectionState.Connected){
      this.hubConnection.stop().catch(error => console.log(error));
    }
  }

  sendMessage(message:string){
    this.chatMessages.update((messages) =>[
      ...messages,
      {
        content:message,
        senderId:this.authService.currentLoggedUser!.id,
        receiverId:this.currentOpenedChat()?.id!,
        createdDate : new Date().toString(),
        isRead :false,
        id:0
      }
    ])
    this.hubConnection?.invoke("SendMessage",{
      receiverId:this.currentOpenedChat()?.id,
      content:message
    }).then((id) =>{
      let audio = new Audio('assets/envoyer.wav');
      audio.play();
      console.log("message envoyer à id : " + id);
    }).catch((error) =>{
      console.log(error);
    });
  }

  status(userName : string) : string{
    const currentChatUser = this.currentOpenedChat();
    if(!currentChatUser){
      return 'offline';
    }
    const onlineUser = this.onlineUsers().find(
      (user) => user.userName === userName
    );
    return onlineUser?.isTyping ? 'Typing...' : this.isUserOnline();
  }

  isUserOnline() : string{
    let onlineUser = this.onlineUsers().find(user =>user.userName === this.currentOpenedChat()?.userName);
    return onlineUser?.isOnline ? 'online' : this.currentOpenedChat()!.userName;
  }

  loadMessages(pageNumber:number){
    this.isLoading.update(()=>true);
    this.hubConnection?.invoke("LoadMessages",this.currentOpenedChat()?.id,pageNumber)
    .then()
    .catch()
    .finally(() =>{
      this.isLoading.update(() => false);
    });
  }

  notifyTyping(){
    this.hubConnection!.invoke('NotifyTyping',this.currentOpenedChat()?.userName)
    .then((x)=>{
      console.log("notify for ", x )
    }).catch((error)=>{
      console.log(error);
    })
  }
}
