# Inventory Management System

A Laravel + React inventory management system with role-based access control, archiving functionality, and comprehensive stock tracking.

## Tech Stack

- **Backend**: Laravel 10.x
- **Frontend**: React.js
- **Database**: MySQL
- **Authentication**: Laravel Sanctum
- **Build Tool**: Laravel Mix

## Features

### User Management
- Two user roles: **Admin** and **Stock Manager**
- Admin-only user management (create, edit, delete users, change passwords)
- Profile settings and password change for all users

### Product Management
- Create, read, update, delete products
- Product fields: Name, Brand, SKU, Description, Category, Supplier
- Unique SKU validation
- Archive functionality (separate from delete)

### Category Management
- Create, read, update, delete categories
- Archive functionality

### Supplier Management
- Create, read, update, delete suppliers
- Fields: Name, Contact Info, Phone
- Archive functionality

### Warehouse Management
- Create, read, update, delete warehouses
- Fields: Name, Location
- Archive functionality

### Inventory Management
- View stock levels by product and warehouse
- Adjust inventory quantities (increase/decrease with notes)
- Transfer stock between warehouses
- Low stock alerts (based on reorder level)

### Purchases
- Record stock purchases from suppliers
- Fields: Product, Supplier, Warehouse, Quantity, Purchase Price, Date
- Automatic inventory update on purchase

### Sales
- Record product sales
- Fields: Product, Warehouse, Quantity, Sale Price, Date
- Automatic inventory update on sale

### Transactions
- View all inventory movements (purchases, sales, adjustments, transfers)
- Filter by transaction type, product, warehouse, date range
- Export transactions

### Archives Page
- Two sections: **Archives** (archived items) and **Recently Deleted** (soft-deleted/trash)
- Archives: Items explicitly archived via archive button
- Recently Deleted: Items soft-deleted via delete button
- Unarchive archived items
- Restore soft-deleted items
- Permanently delete items
- Type filtering (Products, Categories, Suppliers, Warehouses)
- Search and sort functionality

### Dashboard
- Statistics cards: Total Products, Today's Sales, Low Stock Items, Pending Orders
- Calendar widget
- Low stock alert table
- Recent transactions table

## Database Schema

### Tables

#### users
- id
- name
- email
- password
- role (admin, stock_manager)
- timestamps

#### categories
- id
- category_name
- archived_at (nullable)
- deleted_at (soft deletes)
- timestamps

#### suppliers
- id
- supplier_name
- contact_info
- phone
- archived_at (nullable)
- deleted_at (soft deletes)
- timestamps

#### warehouses
- id
- warehouse_name
- location
- archived_at (nullable)
- deleted_at (soft deletes)
- timestamps

#### products
- id
- product_name
- product_brand
- description
- sku (unique)
- category_id (foreign key)
- supplier_id (foreign key, nullable)
- archived_at (nullable)
- deleted_at (soft deletes)
- timestamps

#### inventory
- id
- product_id (foreign key)
- warehouse_id (foreign key)
- current_quantity
- reorder_level
- unique (product_id, warehouse_id)
- timestamps

#### purchases
- id
- product_id (foreign key)
- supplier_id (foreign key)
- warehouse_id (foreign key)
- quantity
- purchase_price
- purchase_date
- notes
- timestamps

#### sales
- id
- product_id (foreign key)
- warehouse_id (foreign key)
- quantity
- sale_price
- sale_date
- notes
- timestamps

#### transactions
- id
- type (purchase, sale, adjustment, transfer)
- product_id (foreign key)
- warehouse_id (foreign key)
- quantity
- transaction_date
- notes
- timestamps

## API Endpoints

### Authentication
- `POST /api/login` - User login
- `POST /api/logout` - User logout
- `GET /api/me` - Get current user info
- `POST /api/update-profile` - Update user profile
- `POST /api/change-password` - Change own password

### User Management (Admin Only)
- `GET /api/users` - List all users
- `POST /api/users` - Create new user
- `PUT /api/users/{id}` - Update user
- `POST /api/users/{id}/change-password` - Change user password
- `DELETE /api/users/{id}` - Delete user

### Archives
- `GET /api/archives/{type}` - Get soft-deleted items by type (products, categories, suppliers, warehouses)
- `POST /api/archives/{type}/{id}/restore` - Restore soft-deleted item
- `DELETE /api/archives/{type}/{id}/force` - Permanently delete item

### Dashboard
- `GET /api/dashboard/stats` - Dashboard statistics
- `GET /api/dashboard/recent-transactions` - Recent transactions
- `GET /api/dashboard/low-stock` - Low stock items
- `GET /api/dashboard/sales-chart` - Sales chart data
- `GET /api/dashboard/purchases-chart` - Purchases chart data
- `GET /api/dashboard/inventory-by-warehouse` - Inventory by warehouse
- `GET /api/dashboard/top-products` - Top selling products

### Categories
- `GET /api/categories` - List categories
- `POST /api/categories` - Create category
- `GET /api/categories/{id}` - Get category
- `PUT /api/categories/{id}` - Update category
- `DELETE /api/categories/{id}` - Delete category
- `GET /api/categories-all` - Get all categories (dropdown)
- `GET /api/categories-archived` - Get archived categories
- `POST /api/categories/{category}/archive` - Archive category
- `POST /api/categories/{category}/unarchive` - Unarchive category

### Suppliers
- `GET /api/suppliers` - List suppliers
- `POST /api/suppliers` - Create supplier
- `GET /api/suppliers/{id}` - Get supplier
- `PUT /api/suppliers/{id}` - Update supplier
- `DELETE /api/suppliers/{id}` - Delete supplier
- `GET /api/suppliers-all` - Get all suppliers (dropdown)
- `GET /api/suppliers-archived` - Get archived suppliers
- `POST /api/suppliers/{supplier}/archive` - Archive supplier
- `POST /api/suppliers/{supplier}/unarchive` - Unarchive supplier

### Warehouses
- `GET /api/warehouses` - List warehouses
- `POST /api/warehouses` - Create warehouse
- `GET /api/warehouses/{id}` - Get warehouse
- `PUT /api/warehouses/{id}` - Update warehouse
- `DELETE /api/warehouses/{id}` - Delete warehouse
- `GET /api/warehouses-all` - Get all warehouses (dropdown)
- `GET /api/warehouses-archived` - Get archived warehouses
- `POST /api/warehouses/{warehouse}/archive` - Archive warehouse
- `POST /api/warehouses/{warehouse}/unarchive` - Unarchive warehouse

### Products
- `GET /api/products` - List products
- `POST /api/products` - Create product
- `GET /api/products/{id}` - Get product
- `PUT /api/products/{id}` - Update product
- `DELETE /api/products/{id}` - Delete product
- `GET /api/products-low-stock` - Get low stock products
- `GET /api/products-archived` - Get archived products
- `POST /api/products/{product}/archive` - Archive product
- `POST /api/products/{product}/unarchive` - Unarchive product

### Inventory
- `GET /api/inventory` - List inventory
- `GET /api/inventory/{id}` - Get inventory item
- `POST /api/inventory/{inventory}/adjust` - Adjust inventory quantity
- `POST /api/inventory/transfer` - Transfer stock between warehouses

### Purchases
- `GET /api/purchases` - List purchases
- `POST /api/purchases` - Create purchase
- `GET /api/purchases/{id}` - Get purchase
- `PUT /api/purchases/{id}` - Update purchase
- `DELETE /api/purchases/{id}` - Delete purchase

### Sales
- `GET /api/sales` - List sales
- `POST /api/sales` - Create sale
- `GET /api/sales/{id}` - Get sale
- `PUT /api/sales/{id}` - Update sale
- `DELETE /api/sales/{id}` - Delete sale

### Transactions
- `GET /api/transactions` - List transactions
- `GET /api/transactions/{id}` - Get transaction
- `GET /api/transaction-types` - Get transaction types
- `GET /api/transactions-export` - Export transactions

## Frontend Pages

- **Login** - User authentication
- **Dashboard** - Overview with stats, calendar, low stock alerts, recent transactions
- **Products** - Product management with archive button
- **Categories** - Category management with archive button
- **Suppliers** - Supplier management with archive button
- **Warehouses** - Warehouse management with archive button
- **Inventory** - Stock levels, adjustments, transfers
- **Purchases** - Record stock purchases
- **Sales** - Record product sales
- **Transactions** - View all inventory movements
- **Archives** - Manage archived and recently deleted items
- **Account Settings** - Profile, password, and user management (admin only)

## User Roles

### Admin
- Full access to all features
- Can create, edit, delete users
- Can change user passwords
- Can access user management section in Account Settings

### Stock Manager
- Can manage products, categories, suppliers, warehouses
- Can manage inventory (adjust, transfer)
- Can record purchases and sales
- Can view transactions
- Cannot access user management
- Cannot create/edit/delete users

## Archive vs Delete

### Archive
- Sets `archived_at` timestamp
- Item hidden from main lists
- Can be unarchived to restore
- Purple archive button on data tables
- Accessible via Archives > Archives section

### Delete (Soft Delete)
- Sets `deleted_at` timestamp
- Item moved to trash
- Can be restored or permanently deleted
- Red delete button on data tables
- Accessible via Archives > Recently Deleted section

## Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   composer install
   npm install
   ```

3. Copy environment file:
   ```bash
   cp .env.example .env
   ```

4. Generate application key:
   ```bash
   php artisan key:generate
   ```

5. Configure database in `.env`

6. Run migrations:
   ```bash
   php artisan migrate
   ```

7. Seed database (optional):
   ```bash
   php artisan db:seed
   ```

8. Build frontend:
   ```bash
   npm run dev
   ```

9. Start development server:
   ```bash
   php artisan serve
   ```

## Default User

After running the database seeder, a default admin user is created:
- Email: admin@example.com
- Password: password

**Important**: Change the default password after first login.
