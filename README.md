# ☕ BIDHOLI CAFE
### **The Cafe Dashboard — Making Sense of Sales Data**

<p align="center">
  <strong>Orders → Data → Insights → Decisions</strong>
</p>

<p align="center">
  An immersive café ordering and analytics platform that transforms everyday café transactions into meaningful business insights.
</p>

<p align="center">

[![Live Website](https://img.shields.io/badge/🌐_Live_Website-Bidholi_Cafe-blue?style=for-the-badge)](https://bidholi-cafe-the-cafe-dashboard-858738923448.asia-east1.run.app)

[![GitHub](https://img.shields.io/badge/GitHub-Repository-black?style=for-the-badge&logo=github)](https://github.com/Sudhanshujha312/AI_CAFE-PROJECT)

[![Node.js](https://img.shields.io/badge/Node.js-Backend-green?style=for-the-badge&logo=node.js)](https://nodejs.org/)

[![JavaScript](https://img.shields.io/badge/JavaScript-Full_Stack-yellow?style=for-the-badge&logo=javascript)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)

[![SQLite](https://img.shields.io/badge/SQLite-Database-blue?style=for-the-badge&logo=sqlite)](https://www.sqlite.org/)

</p>

---

## 🌐 Live Project

### **[🚀 Visit Bidholi Cafe](https://bidholi-cafe-the-cafe-dashboard-858738923448.asia-east1.run.app)**

The deployed project provides an interactive café experience combining:

- 🍔 Digital café menu
- 🛒 Shopping cart
- 💳 Checkout and order placement
- 📦 Order management
- 📊 Sales analytics
- 📈 Interactive business dashboards
- 💡 Data-driven business insights
- 🧊 Immersive 3D/parallax visual experience

---

# 📌 About the Project

**Bidholi Cafe** is a full-stack café ordering and sales analytics platform developed around the concept:

> **“The Cafe Dashboard: Making Sense of Sales Data.”**

Instead of treating a café website as only an online menu, this project connects the complete business cycle:

```text
CUSTOMER
   ↓
MENU
   ↓
ORDER
   ↓
TRANSACTION DATA
   ↓
ANALYTICS
   ↓
BUSINESS INSIGHTS
   ↓
BETTER DECISIONS
```

The platform allows customers to explore the café menu and place orders, while the administrative side provides access to order information and sales analytics.

The central idea is simple:

### **Turn café transactions into useful business intelligence.**

---

# 🎯 Project Objective

The primary objective of Bidholi Cafe is to demonstrate how a traditional café ordering system can be transformed into a **data-driven digital platform**.

The project focuses on:

- Digitalizing café ordering
- Managing customer orders
- Collecting and organizing sales information
- Visualizing sales performance
- Identifying popular products
- Understanding sales patterns
- Monitoring important business KPIs
- Supporting data-driven decision-making
- Creating an engaging and modern café experience

---

# ✨ Key Features

## ☕ Customer Experience

### Digital Menu

Customers can browse the café menu through an interactive interface containing different food and beverage items.

### 🛒 Shopping Cart

Users can:

- Add items
- Remove items
- Modify quantities
- Review their order
- Calculate the total
- Proceed to checkout

### 📦 Online Ordering

The platform allows customers to submit their orders digitally.

Order information is sent to the backend and stored for further management and analysis.

---

# 🧑‍💼 Admin Management

The administrative interface allows the café team to manage incoming orders.

### Order Status Management

Orders can move through different stages:

```text
Pending
   ↓
Preparing
   ↓
Ready
   ↓
Completed
```

Orders can also be marked as:

```text
Cancelled
```

This provides a simple workflow for managing café operations.

---

# 📊 Sales Analytics Dashboard

One of the most important parts of Bidholi Cafe is the **Sales Dashboard**.

The dashboard converts sales records into visual information that can be quickly understood.

### Dashboard focuses on:

- Total revenue
- Total orders
- Items sold
- Average order value
- Product performance
- Sales trends
- Sales by time
- Weekend performance
- Revenue contribution
- Business insights

---

# 📈 Project Sales Dataset

The project uses an approved **30-day sales dataset** for the analytics dashboard.

### Dataset Overview

| Metric | Value |
|---|---:|
| Sales Line Records | **1,398** |
| Orders | **984** |
| Items Sold | **1,869** |
| Total Revenue | **₹214,240** |
| Average Order Value | **₹217.72** |
| Top Revenue Item | **Cold Coffee** |
| Peak Sales Hour | **19:00** |
| Weekend Revenue Share | **34.0%** |

These figures are used to demonstrate how café transaction data can be transformed into meaningful business insights.

---

# 💡 Business Insights

The analytics layer helps answer questions such as:

### 🏆 Which product generates the most revenue?

**Cold Coffee** is the top revenue-generating item in the project dataset.

### 🕖 When are sales strongest?

The peak sales hour identified in the dataset is:

**19:00**

### 📅 How important are weekends?

The dataset shows that approximately:

**34.0% of revenue comes from weekends.**

### 💰 What is the average customer order value?

The average order value is approximately:

**₹217.72**

These insights can help a café make decisions related to:

- Inventory
- Staffing
- Promotions
- Menu planning
- Product positioning
- Peak-hour preparation
- Weekend offers

---

# 🧊 Immersive 3D & Parallax Experience

A major design direction of Bidholi Cafe is to make the website feel like an **interactive digital café environment**, rather than a collection of ordinary web pages.

The experience follows a visual storytelling concept:

```text
CAFÉ
  ↓
DATA
  ↓
ANALYTICS
  ↓
INSIGHT
  ↓
DECISION
```

The 3D/parallax approach can be used across the experience through:

- Interactive café environments
- Depth-based layouts
- Scroll-driven transitions
- Parallax movement
- Interactive cards
- Animated dashboard elements
- 3D-style data visualization
- Cinematic section transitions
- Interactive menu experiences
- Responsive motion

The guiding design principle is:

> **Don't just make the website look 3D. Make the experience feel 3D.**

---

# 🖱️ Interactive Cursor & Motion Experience

The interface can also use an interactive cursor system designed to complement the visual experience.

The interaction concept includes:

- Smooth cursor movement
- Inertia
- Hover interaction
- Magnetic buttons
- Interactive cards
- Subtle depth effects
- Context-sensitive interactions
- Dashboard interaction states

The goal is to make user interaction feel connected to the visual environment instead of relying only on conventional page navigation.

---

# 🏗️ System Architecture

The project follows a full-stack architecture:

```text
                    ┌──────────────────────┐
                    │      CUSTOMER        │
                    │      WEB APP         │
                    └──────────┬───────────┘
                               │
                               ▼
                    ┌──────────────────────┐
                    │      FRONTEND        │
                    │ HTML / CSS / JS      │
                    └──────────┬───────────┘
                               │
                         REST API
                               │
                               ▼
                    ┌──────────────────────┐
                    │       EXPRESS        │
                    │       SERVER         │
                    └───────┬───────┬──────┘
                            │       │
                ┌───────────┘       └────────────┐
                ▼                                ▼
       ┌────────────────┐                ┌────────────────┐
       │    SQLite      │                │ Sales Dataset  │
       │   Database     │                │    JSON        │
       └────────────────┘                └───────┬────────┘
                                                 │
                                                 ▼
                                      ┌────────────────────┐
                                      │  ANALYTICS ENGINE   │
                                      │  & DASHBOARD        │
                                      └────────────────────┘
```

---

# 🔌 Backend API

The backend is built using **Node.js and Express**.

The current project includes API endpoints for:

| Endpoint | Purpose |
|---|---|
| `GET /api/menu` | Retrieve menu items |
| `POST /api/orders` | Create a new order |
| `GET /api/orders` | Retrieve orders |
| `GET /api/stats` | Retrieve general statistics |
| `GET /api/sales/summary` | Retrieve sales summary |
| `GET /api/sales/data` | Retrieve sales data |
| `PATCH /api/orders/:id/status` | Update order status |

---

# 🗄️ Database

The project uses **SQLite** for storing operational café data.

The database handles information such as:

- Orders
- Order items
- Order status
- Customer order information
- Transaction-related records

The project also maintains a dedicated sales dataset for analytics.

---

# 📁 Project Structure

```text
AI_CAFE-PROJECT/
│
└── Bidholi_Cafe_From_Scratch/
    │
    ├── package.json
    ├── server.js
    │
    ├── data/
    │   └── sales_data.json
    │
    └── public/
        │
        ├── index.html
        ├── menu.html
        ├── about.html
        ├── admin.html
        ├── sales-dashboard.html
        │
        ├── css/
        │   └── style.css
        │
        ├── js/
        │   ├── app.js
        │   ├── admin.js
        │   └── sales-dashboard.js
        │
        └── assets/
            ├── cafe-hero.svg
            ├── cafe-interior.svg
            ├── cappuccino.svg
            ├── cold-coffee.svg
            ├── masala-tea.svg
            ├── veg-sandwich.svg
            ├── french-fries.svg
            └── chocolate-brownie.svg
```

---

# 🛠️ Technology Stack

## Frontend

- HTML5
- CSS3
- JavaScript
- Responsive Web Design
- Interactive UI
- Parallax and motion-based design

## Backend

- Node.js
- Express.js
- REST APIs

## Database

- SQLite
- better-sqlite3

## Data & Analytics

- JSON sales dataset
- JavaScript-based data processing
- Interactive charts
- KPI visualization
- Sales analysis

## Development Tools

- Visual Studio Code
- Git
- GitHub
- AI-assisted development tools

---

# 🔄 How the System Works

### Step 1 — Customer visits the café

The customer enters the Bidholi Cafe website.

### Step 2 — Customer explores the menu

Available food and beverage items are displayed.

### Step 3 — Items are added to the cart

The customer selects the required items and quantities.

### Step 4 — Order is placed

The order is submitted to the backend through an API request.

### Step 5 — Order is stored

The backend processes the order and stores the required information.

### Step 6 — Admin manages the order

The order appears in the administrative interface.

### Step 7 — Sales information becomes data

Transaction information contributes to the overall sales dataset.

### Step 8 — Data is visualized

The analytics dashboard presents important metrics and trends.

### Step 9 — Insights support decisions

The café can use the information to understand customer behavior and business performance.

---

# 📊 From Data to Decision

The core philosophy of Bidholi Cafe can be represented as:

```text
┌───────────────┐
│    ORDERS     │
└───────┬───────┘
        ↓
┌───────────────┐
│     DATA      │
└───────┬───────┘
        ↓
┌───────────────┐
│  ANALYTICS    │
└───────┬───────┘
        ↓
┌───────────────┐
│   INSIGHTS    │
└───────┬───────┘
        ↓
┌───────────────┐
│   DECISIONS   │
└───────────────┘
```

This is the central idea behind **“The Cafe Dashboard: Making Sense of Sales Data.”**

---

# 🚀 Getting Started

## 1. Clone the Repository

```bash
git clone https://github.com/Sudhanshujha312/AI_CAFE-PROJECT.git
```

## 2. Open the Project

```bash
cd AI_CAFE-PROJECT/Bidholi_Cafe_From_Scratch
```

## 3. Install Dependencies

```bash
npm install
```

## 4. Start the Server

```bash
npm start
```

If the project is configured for direct Node execution, the server can also be started using:

```bash
node server.js
```

## 5. Open the Website

Open the local server in your browser using the port configured by the project.

The application uses:

```text
PORT = process.env.PORT || 3000
```

Therefore, the default local address is:

```text
http://localhost:3000
```

---

# ☁️ Deployment

The project has been deployed online and is accessible through the live website:

### 🌐 Bidholi Cafe

**https://bidholi-cafe-the-cafe-dashboard-858738923448.asia-east1.run.app**

The deployment provides access to the working café platform without requiring the user to run the project locally.

---

# 🧪 Testing

Testing is performed across the major parts of the system, including:

### Customer Side

- Menu loading
- Item selection
- Cart functionality
- Quantity updates
- Order placement

### Admin Side

- Order retrieval
- Order status updates
- Order workflow

### Analytics

- Sales data loading
- KPI calculations
- Revenue calculations
- Product analysis
- Time-based sales analysis
- Dashboard rendering

### Responsive Design

The interface is intended to work across:

- Desktop
- Laptop
- Tablet
- Mobile devices

---

# 🔐 Data & Reliability

The project separates operational application data from the analytics dataset.

The backend provides structured API endpoints for communication between the frontend and server.

This architecture makes the application easier to maintain and provides a foundation for future features such as:

- Authentication
- Role-based access
- Cloud databases
- Advanced analytics
- Inventory management
- Customer accounts
- Payment integration

---

# 🤖 AI-Assisted Development

AI tools were used as development assistants during different stages of the project.

AI assistance was used for areas such as:

- Brainstorming project ideas
- UI/UX ideation
- Code assistance
- Debugging
- Documentation
- Data-analysis ideas
- Improving user interaction
- Generating development prompts
- Exploring 3D/parallax interaction concepts

The final implementation was reviewed and integrated by the project team.

AI was used as a **development aid**, while the project team remained responsible for the final implementation, testing and submission.

---

# 🎓 Academic Project

This project was developed as an academic project to demonstrate the practical application of:

- Web development
- Backend development
- Database management
- Data analytics
- Data visualization
- User interface design
- Software integration
- AI-assisted development

The project combines these areas into a single practical café management and analytics platform.

---

# 👥 Team UNPAID-INTERNS

### **Project Team**

| Team Member | SAP ID | Role |
|---|---:|---|
| **Sudhanshu Jha** | **590036335** | **Team Lead** |
| **Nimit** | **590033868** | **Technical Lead** |
| **Aasmaa Sharda** | **590032474** | **Presentation & Documentation expert** |
| **Chitrarth Pandey** | **590037686** | **Data & Research** |
| **Utkarsh Mishra** | **590033754** | **UI/UX Assistant** |
| **Tanishq Santosh Surve** | **590032902** | **Testing & Database** |

---

# 🧑‍💻 Team Responsibilities

### 👑 Sudhanshu Jha — Team Lead

Responsible for overall project coordination, integration and development direction.

### ⚙️ Nimit — Technical Lead

Responsible for technical implementation and helping coordinate the development process.

### 📝 Aasmaa Sharda — Presentation & Documentation expert

Responsible for project presentation, documentation and communication of the project concept.

### 📊 Chitrarth Pandey — Data & Research

Responsible for data-related work, research and supporting the analytics side of the project.

### 🎨 Utkarsh Mishra — UI/UX Assistant

Responsible for supporting the interface design and overall user experience.

### 🧪 Tanishq Santosh Surve — Testing & Database

Responsible for testing, database-related work and identifying issues within the system.

---

# 🏆 Project Highlights

### ☕ Café Ordering

A complete digital ordering workflow.

### 📊 Sales Intelligence

Transforming raw transaction records into understandable metrics.

### 📈 Interactive Analytics

Visualizing business performance through a dedicated dashboard.

### 🧊 Immersive Design

Using motion, parallax and 3D-inspired interactions to create a modern experience.

### 🔗 Full-Stack Architecture

Connecting frontend, backend, APIs, database and analytics into one system.

### 💡 Data-Driven Decisions

Helping demonstrate how sales information can support business decisions.

---

# 🔮 Future Scope

The platform can be extended with:

- 🔐 Admin authentication
- 👤 Customer accounts
- 💳 Online payment integration
- 📦 Inventory management
- 🧾 Digital receipts
- 📱 Progressive Web App support
- 🤖 AI-powered sales forecasting
- 📊 Advanced business intelligence
- 🧠 Customer behavior analysis
- 🔔 Real-time order notifications
- 📍 Multi-branch café support
- ☁️ Cloud database integration
- 📈 Predictive analytics
- 🎯 Personalized recommendations

---

# 🌟 Vision

Bidholi Cafe is more than an online café menu.

It demonstrates how a simple business can use technology to connect:

**Customers → Orders → Data → Analytics → Insights → Decisions**

The long-term vision is to create a café platform where technology does not simply record transactions, but helps businesses **understand what those transactions mean**.

---

# 📌 Project Information

| Category | Details |
|---|---|
| **Project Name** | Bidholi Cafe |
| **Project Theme** | The Cafe Dashboard: Making Sense of Sales Data |
| **Team Name** | UNPAID-INTERNS |
| **Project Type** | Full-Stack Web Application |
| **Core Concept** | Orders → Data → Insights → Decisions |
| **Frontend** | HTML, CSS, JavaScript |
| **Backend** | Node.js, Express.js |
| **Database** | SQLite |
| **Analytics** | Sales Dashboard & Data Visualization |
| **Deployment** | Google Cloud Run |
| **University** | UPES |
| **Program** | B.Tech Computer Science & Engineering (AI/ML) |

---

# 🔗 Important Links

### 🌐 Live Website

**[Visit Bidholi Cafe](https://bidholi-cafe-the-cafe-dashboard-858738923448.asia-east1.run.app)**

### 💻 GitHub Repository

**[View Source Code on GitHub](https://github.com/Sudhanshujha312/AI_CAFE-PROJECT)**

---

# ❤️ Built by UNPAID-INTERNS

<p align="center">

**Sudhanshu Jha · Nimit · Aasmaa Sharda · Chitrarth Pandey · Utkarsh Mishra · Tanishq Santosh Surve**

</p>

<p align="center">
  <strong>☕ BIDHOLI CAFE</strong><br>
  <em>Orders → Data → Insights → Decisions</em>
</p>

<p align="center">
  Made with code, creativity, data, and a little caffeine.
</p>
