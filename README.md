<h1 align="center">📦 Inventory Management System</h1>

<p align="center">
A full-stack web application for managing product inventory with CSV import/export, tracking history, inline editing, and search/filter capabilities.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Backend-Node.js-success?style=flat-square" />
  <img src="https://img.shields.io/badge/Frontend-React-blue?style=flat-square" />
  <img src="https://img.shields.io/badge/Database-SQLite-orange?style=flat-square" />
  <img src="https://img.shields.io/badge/License-MIT-yellow?style=flat-square" />
</p>

---

## 📌 Table of Contents
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Prerequisites](#-prerequisites)
- [Installation](#-installation)
- [Project Structure](#-project-structure)
- [API Endpoints](#-api-endpoints)
- [Database Schema](#-database-schema)
- [CSV Format](#-csv-import-format)
- [Testing](#-testing)
- [Deployment](#-deployment)
- [Usage](#-usage)
- [Contributing](#-contributing)
- [License](#-license)
- [Known Issues](#-known-issues)
- [Future Enhancements](#-future-enhancements)
- [Contact](#-contact)
- [Acknowledgments](#-acknowledgments)

---

## 🚀 Features

- ✔️ **CRUD Operations** – Add, edit, delete and list products  
- ✔️ **Inventory Tracking** – Automatic history logs for stock changes  
- ✔️ **CSV Import** – Bulk import products  
- ✔️ **CSV Export** – Export entire inventory  
- ✔️ **Search & Filter** – Real-time search + category filter  
- ✔️ **Inline Editing** – Edit directly inside the product table  
- ✔️ **Responsive UI** – Desktop & mobile friendly  
- ✔️ **Modern Design** – Clean, intuitive UI  

---

## 🛠 Tech Stack

### **Backend**
- Node.js  
- Express.js  
- SQLite3  
- Multer (file uploads)  
- CSV-Parser  

### **Frontend**
- React.js  
- Axios  
- CSS3  

---

## 📁 Project Structure

```
inventory-management-app/
├── backend/
│   ├── controllers/
│   │   └── productController.js
│   ├── db/
│   │   └── database.js
│   ├── routes/
│   │   └── productRoutes.js
│   ├── uploads/
│   ├── .env
│   └── server.js
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── ProductTable/
    │   │   ├── ProductForm/
    │   │   ├── ImportExport/
    │   │   └── InventoryHistory/
    │   ├── services/api.js
    │   ├── App.js
    │   ├── App.css
    │   └── index.js
```

---

## 🔌 API Endpoints

### **Products**

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/products` | Get all products |
| GET | `/api/products/:id` | Get product by ID |
| POST | `/api/products` | Create new product |
| PUT | `/api/products/:id` | Update product |
| DELETE | `/api/products/:id` | Delete product |

---

### **Import/Export**

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/products/import` | Import from CSV |
| GET | `/api/products/export` | Export to CSV |

---

### **Inventory History**

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/products/:id/history` | Get product history |

---

## 📊 Database Schema

### **Products Table**

```sql
CREATE TABLE products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT UNIQUE NOT NULL,
  unit TEXT,
  category TEXT,
  brand TEXT,
  stock INTEGER NOT NULL DEFAULT 0,
  status TEXT,
  image TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

### **Inventory History Table**

```sql
CREATE TABLE inventory_history (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  product_id INTEGER NOT NULL,
  old_quantity INTEGER,
  new_quantity INTEGER,
  change_date TEXT NOT NULL,
  user_info TEXT,
  FOREIGN KEY(product_id) REFERENCES products(id) ON DELETE CASCADE
);
```

---

## 📝 CSV Import Format

Your CSV must follow this structure:

```
name,unit,category,brand,stock,status,image
Laptop,piece,Electronics,Dell,25,In Stock,
Mouse,piece,Electronics,Logitech,100,In Stock,
Keyboard,piece,Electronics,Corsair,75,In Stock,
```

### Required:
- **name**  
- **stock**

### Optional:
- unit, category, brand, status, image  

---

## 🧪 Testing

### Backend
```bash
cd backend
npm test
```

### Frontend
```bash
cd frontend
npm test
```

---

## 🎯 Usage

### **Add Product**
- Click **➕ Add Product**
- Fill details  
- Click **Add**

### **Edit Product**
- Click **Edit**  
- Modify fields inline  
- Click **Save**

### **Import CSV**
- Prepare CSV  
- Click **📁 Import CSV**  
- Select file  

### **Export CSV**
- Click **📤 Export CSV**  
- File downloads automatically  

### **View History**
- Click **History**  
- See quantity changes, timestamps, user info  

---

## 📜 License

This project is licensed under the **MIT License**.

---

## 🔮 Future Enhancements

- User authentication (JWT)  
- Role-based access control  
- Product image upload  
- Low stock alerts  
- Analytics dashboard  
- Barcode scan support  
- Multi-warehouse inventory  
- PDF report generation  
- Real-time notifications  
- Advanced filtering  

---

## 🙏 Acknowledgments

- Express.js Documentation  
- React Documentation  
- SQLite Documentation  
- Render Hosting  
- Netlify Hosting  

---

