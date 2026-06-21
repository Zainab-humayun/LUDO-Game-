## LUDO Game 

A full-stack Ludo game built using the MERN stack and TypeScript.

This project is a digital version of the classic Ludo board game. It includes a React frontend, a Node.js and Express backend, and MongoDB for managing game-related data. I built it to practice full-stack development through a project that felt more interactive and logic-based.

### About the Project

Building Ludo as a web application involves more than just designing the board. The game needs to handle dice rolls, player turns, token movement, valid moves, and game state updates.

In this project, the frontend handles the user interface and player interactions, while the backend manages routes, models, game data, and the database connection.

### Features

* Digital Ludo gameplay
* Dice rolling functionality
* Turn-based player system
* Token movement logic
* Leaderboard
* Game history
* Game state management
* MongoDB integration
* Backend APIs using Node.js and Express
* TypeScript used across the project
* Organized backend structure with routes, controllers, models, middleware, sockets, and utilities

### Tech Stack

#### Frontend

* React
* TypeScript
* TSX
* CSS

#### Backend

* Node.js
* Express.js
* TypeScript
* MongoDB
* Mongoose

#### Tools

* Git
* GitHub
* npm

### Project Structure

```text
LUDO-Game
│
├── client
│   └── Frontend files
│
├── server
│   ├── controllers
│   ├── middleware
│   ├── models
│   ├── routes
│   ├── sockets
│   ├── utils
│   ├── app.ts
│   ├── server.ts
│   ├── package.json
│   ├── tsconfig.json
│   └── config.env
│
├── .gitignore
├── .gitattributes
└── README.md
```

### How to Run Locally

#### 1. Clone the repository

```bash
git clone https://github.com/Zainab-humayun/LUDO-Game-.git
```

#### 2. Go to the project folder

```bash
cd LUDO-Game-
```

#### 3. Set up the backend

```bash
cd server
npm install
```

Create a `config.env` file inside the `server` folder and add:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
```

Then run the backend:

```bash
npm run dev
```

If that does not work, try:

```bash
npm start
```

#### 4. Set up the frontend

Open a new terminal and run:

```bash
cd client
npm install
npm run dev
```

The frontend will usually run on:

```text
http://localhost:5173
```

The backend will usually run on:

```text
http://localhost:5000
```

### What I Learned

Through this project, I got hands-on practice with:

* Building a full-stack project using the MERN stack
* Working with TypeScript in both frontend and backend
* Creating backend routes, controllers, and models
* Connecting a Node.js backend with MongoDB
* Managing game flow and player turns
* Handling frontend-backend communication
* Organizing a project in a clean way
* Using Git and GitHub for version control


### Author

Made by **Zainab Humayun**
GitHub: [Zainab-humayun](https://github.com/Zainab-humayun)
