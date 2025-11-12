import { Component, inject, signal } from '@angular/core';
import { AuthService } from '../services/auth.service';
import{MatFormFieldModule} from '@angular/material/form-field';
import{MatInputModule} from '@angular/material/input';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import{MatSnackBar} from '@angular/material/snack-bar';
import { HttpErrorResponse } from '@angular/common/http';
import { ApiResponse } from '../models/api-response';
import { Router, RouterLink } from '@angular/router';
import { ButtonComponent } from '../components/button/button.component';
@Component({
  selector: 'app-register',
  imports: [MatFormFieldModule,FormsModule,MatIconModule,MatInputModule,MatButtonModule,RouterLink,ButtonComponent],
  templateUrl: './register.component.html',
  styleUrl: './register.component.css'
})
export class RegisterComponent {
  email!:string;
  password!:string;
  userName!:string;
  fullName!:string;
  profilePicture:string = 'comments.png';
  profileImage:File|null = null;

  authService = inject(AuthService);
  hide = signal(true);
  snackBar = inject(MatSnackBar);
  router = inject(Router);

  togglePassword(event:MouseEvent){
    this.hide.set(!this.hide());
  }

  onFileSelected(event:any){
    const file:File = event.target.files[0];

    if(file){
      this.profileImage = file;
      const reader = new FileReader();
      reader.onload=(e) =>{
        this.profilePicture = e.target!.result as string;
        console.log(e.target?.result);
      };
      reader.readAsDataURL(file);
      console.log(this.profilePicture);
    } 
  }

  register(){
    this.authService.isLOading.set(true);
    let formData = new FormData();
    formData.append('email',this.email);
    formData.append('password',this.password);
    formData.append('userName',this.userName);
    formData.append('fullName',this.fullName);
    formData.append('profileImage', this.profileImage!);
    this.authService.register(formData).subscribe({
      next:()=>{
        this.snackBar.open("Utilisateur enregistrer avec succes!","Fermer");
        this.authService.isLOading.set(false);
      },
      error:(error:HttpErrorResponse)=>{
         let err = error.error as ApiResponse<string>;
         console.log("ato @erreur tsija")
         this.snackBar.open(err.error,"fermer");
         this.authService.isLOading.set(false);
      },
      complete:()=>{
        this.router.navigate(['/']);
        console.log("metyy");
        this.authService.isLOading.set(false);
      },
    });
  }
}
