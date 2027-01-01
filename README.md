

# FinTrack-Pro 💰

### Smart Personal Finance Management System

FinTrack-Pro is a full-stack personal finance management application designed to help users track their income, manage expenses, monitor their financial activities and make better money-management decisions.

## ✨ Features

- **User Authentication:** Secure registration and login.
- **Dashboard:** Overview of income, expenses and available balance.
- **Income Management:** Record and manage income transactions.
- **Expense Management:** Track daily expenses.
- **Transaction History:** View recorded financial transactions.
- **Financial Reports:** Analyze income and expenses.
- **Budget Management:** Create and manage budgets.
- **Savings Goals:** Set and track savings targets.
- **Recurring Transactions:** Manage recurring financial entries.
- **Notifications:** Financial activity notifications.
- **Money Assistant:** Ask questions about income, expenses, balance, monthly spending and savings rate.

## 🛠️ Tech Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, HTML, CSS, JavaScript |
| Backend | Node.js, Express.js |
| Database | MongoDB |
| Authentication | JWT, bcrypt |
| API | REST API |
| Tools | Git, GitHub, VS Code, Postman |

## 📁 Project Structure

```text
FinTrack-Pro/
│
├── backend/
│   ├── config/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── server.js
│   └── package.json
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── config/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.js
│   │   └── index.js
│   └── package.json
│
└── README.md
```

## ⚙️ Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/sujatadhebe123/FinTrack-Pro.git
cd FinTrack-Pro
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_secret
CLIENT_ORIGIN=http://localhost:3000
```

Start the backend:

```bash
node server.js
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm start
```

The application will normally run at:

- Frontend: http://localhost:3000
- Backend: http://localhost:5000

## 🔐 Environment Variables

Never upload your actual `.env` file or database credentials to GitHub.

Use `.env.example` to document the required environment variables without exposing secrets.

## 🚀 Future Enhancements

- Advanced financial analytics.
- Improved spending insights.
- Enhanced data visualization.
- Additional financial planning tools.

## 👩‍💻 Author

**Sujata Soma Dhebe**

Information Technology Engineering Student

GitHub: [@sujatadhebe123](https://github.com/sujatadhebe123)

---

⭐ If you find this project interesting, feel free to explore the repository!

