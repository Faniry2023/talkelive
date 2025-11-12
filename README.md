#Installation des packages
```
npm install
```

#--------------Installation mannuel------------------#

#Vérifier la version de votre angular est a jours, si non, met le à jours, dans mon cas on est sur la version 19.2.4
```
ng update @angular/core@19 @angular/cli@19
```

#installation de Tailwindcss
```
npm install tailwindcss @tailwindcss/postcss postcss --force
```

#dans le projet, creer un fichier appelé : ".postcssrc.json" et met le code suivant dans ce fichier
```
{
  "plugins": {
    "@tailwindcss/postcss": {}
  }
}
```

#Installation de material.angular.io
```
ng add @angular/material
```