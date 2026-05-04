# System Logic Documentation

## Overview
This document explains the core business logic and data flow of the Inventory Management System, with special focus on Products and Inventory management.

---

## 1. Product and Inventory Relationship

### Key Concept: Separation of Concerns
The system separates **Product Information** from **Stock Quantities**:

- **Products Table**: Stores catalog information (name, SKU, brand, category, supplier)
- **Inventory Table**: Stores stock levels (product_id, warehouse_id, current_quantity, reorder_level)

### Why This Design?
- **One Product, Multiple Locations**: A single product can exist in multiple warehouses with different quantities
- **Efficient Updates**: Product info changes rarely; stock quantities change frequently
- **Accurate Tracking**: Every stock movement is recorded with warehouse-specific details

### Example:
```
Product: "Laptop" (SKU: LAP-001)
├── Inventory in Warehouse A: 25 units
├── Inventory in Warehouse B: 10 units
└── Inventory in Warehouse C: 0 units
```

---

## 2. Inventory Management Logic

### 2.1 Stock Adjustment
**Use Case**: Manual stock correction (damaged items, counting errors, etc.)

**Logic Flow**:
1. User selects inventory item and inputs new quantity
2. System calculates the difference: `new_quantity - old_quantity`
3. Updates inventory record
4. Creates a transaction record for audit trail
5. All wrapped in database transaction for data integrity

**Code Logic**:
```php
// Before adjustment
$stockBefore = 100;

// User adjusts to 95
$newQuantity = 95;

// Calculate change
$change = 95 - 100 = -5

// Update inventory
$currentQuantity = 95

// Create transaction
Transaction: type='adjustment', quantity=-5, stock_before=100, stock_after=95
```

### 2.2 Stock Transfer
**Use Case**: Moving stock between warehouses

**Logic Flow**:
1. User selects product, source warehouse, destination warehouse, and quantity
2. System validates:
   - Source and destination warehouses are different
   - Sufficient stock exists in source warehouse
3. If valid:
   - Deducts quantity from source warehouse inventory
   - Adds quantity to destination warehouse inventory
   - Creates TWO transaction records (one for each warehouse)
4. All wrapped in database transaction

**Code Logic**:
```php
// Transfer 5 units from Warehouse A to Warehouse B

// Step 1: Check source stock
Warehouse A: 25 units
Requested: 5 units ✓ (sufficient)

// Step 2: Deduct from source
Warehouse A: 25 → 20 units
Transaction: type='transfer', quantity=-5, stock_before=25, stock_after=20

// Step 3: Add to destination
Warehouse B: 10 → 15 units
Transaction: type='transfer', quantity=+5, stock_before=10, stock_after=15
```

### 2.3 Low Stock Alert
**Logic**: System compares `current_quantity` with `reorder_level`

```php
if (current_quantity <= reorder_level) {
    // Item is low stock
    // Display alert in Dashboard and Inventory page
}
```

**Example**:
- Item has 8 units
- Reorder level is 10
- 8 ≤ 10 → **Low Stock Alert Triggered**

---

## 3. Purchase Logic (Stock Inflow)

### Purchase Creation
**Use Case**: Receiving goods from suppliers

**Logic Flow**:
1. User enters purchase details (product, supplier, warehouse, quantity, price)
2. System validates all inputs
3. Creates purchase record
4. Finds or creates inventory record for (product + warehouse)
5. **Increases** inventory quantity by purchase quantity
6. Creates transaction record (type='purchase')
7. All wrapped in database transaction

**Code Logic**:
```php
// Purchase 50 units for Warehouse A

// Create purchase
Purchase: product_id=1, warehouse_id=A, quantity=50

// Update inventory
Inventory A: 25 → 75 units (25 + 50)

// Create transaction
Transaction: type='purchase', quantity=+50, stock_before=25, stock_after=75
```

### Purchase Update
**Logic Flow**:
1. Revert old purchase quantity from inventory (subtract)
2. Update purchase record with new values
3. Add new purchase quantity to inventory (add)
4. Create adjustment transaction for the net change

### Purchase Deletion
**Logic Flow**:
1. Subtract purchase quantity from inventory
2. Create adjustment transaction
3. Delete purchase record

---

## 4. Sale Logic (Stock Outflow)

### Sale Creation
**Use Case**: Selling goods to customers

**Logic Flow**:
1. User enters sale details (product, warehouse, quantity, price)
2. System validates inputs
3. **Checks stock availability**:
   - If insufficient stock → Reject with error
   - If sufficient stock → Proceed
4. Creates sale record
5. **Decreases** inventory quantity by sale quantity
6. Creates transaction record (type='sale')
7. All wrapped in database transaction

**Code Logic**:
```php
// Attempt to sell 30 units from Warehouse A

// Step 1: Check stock
Warehouse A: 25 units
Requested: 30 units
✗ Insufficient stock → ERROR

// If requested 20 instead:
Warehouse A: 25 units
Requested: 20 units
✓ Sufficient stock → Proceed

// Step 2: Create sale
Sale: product_id=1, warehouse_id=A, quantity=20

// Step 3: Update inventory
Inventory A: 25 → 5 units (25 - 20)

// Step 4: Create transaction
Transaction: type='sale', quantity=-20, stock_before=25, stock_after=5
```

### Sale Update
**Logic Flow**:
1. Revert old sale quantity to inventory (add back)
2. Check stock availability for new quantity
3. If sufficient:
   - Update sale record
   - Subtract new quantity from inventory
   - Create adjustment transaction

### Sale Deletion
**Logic Flow**:
1. Add sale quantity back to inventory
2. Create adjustment transaction
3. Delete sale record

---

## 5. Transaction Logging

### Purpose
Every inventory movement is logged for:
- Audit trail
- Historical analysis
- Debugging
- Accountability

### Transaction Types
- **purchase**: Stock added via supplier purchase
- **sale**: Stock removed via customer sale
- **adjustment**: Manual stock correction
- **transfer**: Stock moved between warehouses

### Transaction Record Structure
```php
Transaction {
    type: 'purchase' | 'sale' | 'adjustment' | 'transfer'
    product_id: 1
    warehouse_id: 2
    quantity: +50 or -20
    stock_before: 25
    stock_after: 75
    user_id: 5 (who made the change)
    notes: 'Purchase recorded'
    reference_type: 'purchase' | 'sale'
    reference_id: 123 (links to original record)
}
```

### Transaction Flow Example
```
Initial State: Product A in Warehouse X = 100 units

1. Purchase 50 units
   → Transaction: purchase, +50, before=100, after=150

2. Sale 30 units
   → Transaction: sale, -30, before=150, after=120

3. Adjust to 115 (correction)
   → Transaction: adjustment, -5, before=120, after=115

4. Transfer 20 to Warehouse Y
   → Transaction X: transfer, -20, before=115, after=95
   → Transaction Y: transfer, +20, before=0, after=20
```

---

## 6. Archive vs Delete Logic

### Archive
- **Purpose**: Temporarily hide items without deleting
- **Mechanism**: Sets `archived_at` timestamp
- **Behavior**:
  - Item hidden from main lists (uses `notArchived()` scope)
  - Can be unarchived (set `archived_at` to null)
  - Still counts in relationships
- **Use Case**: Seasonal products, discontinued items

**Code Logic**:
```php
// Archive
$product->archived_at = now();
$product->save();

// Query archived items
Product::archived()->get();

// Query non-archived items (default)
Product::notArchived()->get();
```

### Delete (Soft Delete)
- **Purpose**: Move items to trash
- **Mechanism**: Sets `deleted_at` timestamp (Laravel Soft Deletes)
- **Behavior**:
  - Item removed from queries (excluded by default)
  - Can be restored (set `deleted_at` to null)
  - Can be permanently deleted (force delete)
  - Accessible via Archives > Recently Deleted
- **Use Case**: Mistakes, unwanted items

**Code Logic**:
```php
// Soft delete
$product->delete(); // sets deleted_at

// Restore
$product->restore(); // sets deleted_at to null

// Force delete (permanent)
$product->forceDelete();
```

---

## 7. Database Transactions

### Purpose
Ensure data integrity by making multiple database operations atomic:
- Either ALL operations succeed
- Or ALL operations fail and rollback

### Example: Purchase Creation
```php
DB::transaction(function () {
    // 1. Create purchase record
    Purchase::create([...]);
    
    // 2. Update inventory
    $inventory->current_quantity += $quantity;
    $inventory->save();
    
    // 3. Create transaction log
    Transaction::create([...]);
});
```

**If step 2 fails**:
- Purchase record is rolled back
- Inventory is unchanged
- Transaction is not created
- No partial data corruption

---

## 8. Data Validation

### Product Validation
- SKU must be unique
- Category must exist
- Supplier (if provided) must exist
- Required fields: name, SKU, category

### Inventory Validation
- Quantity must be non-negative
- Transfer: source warehouse must have sufficient stock
- Sale: must check stock availability before processing

### Purchase Validation
- Product must exist
- Supplier must exist
- Warehouse must exist
- Quantity must be positive
- Price must be non-negative

### Sale Validation
- Product must exist
- Warehouse must exist
- Quantity must be positive
- **Critical**: Stock must be available

---

## 9. Search and Filtering Logic

### Product Search
```php
$query->where(function ($q) use ($search) {
    $q->where('product_name', 'like', '%' . $search . '%')
      ->orWhere('sku', 'like', '%' . $search . '%');
});
```
- Searches both product name and SKU
- Partial matching (like operator)

### Inventory Filtering
- Filter by warehouse
- Filter by product
- Search by product name/SKU

### Transaction Filtering
- Filter by type (purchase, sale, adjustment, transfer)
- Filter by product
- Filter by warehouse
- Filter by date range

---

## 10. Role-Based Access Control

### Admin
- Full access to all features
- Can manage users (create, edit, delete, change passwords)
- Can access user management in Account Settings

### Stock Manager
- Can manage products, categories, suppliers, warehouses
- Can manage inventory (adjust, transfer)
- Can record purchases and sales
- Can view transactions
- **Cannot** access user management
- **Cannot** create/edit/delete users

**Implementation**:
```php
if (!$request->user()->isAdmin()) {
    return response()->json(['message' => 'Unauthorized'], 403);
}
```

---

## 11. Key Design Decisions

### 1. Separate Product and Inventory Tables
- **Rationale**: Products are catalog items; inventory is location-specific stock
- **Benefit**: One product can exist in multiple warehouses with different quantities

### 2. Transaction Logging for Every Movement
- **Rationale**: Complete audit trail for accountability
- **Benefit**: Can trace any stock change back to user and reason

### 3. Database Transactions for Multi-Step Operations
- **Rationale**: Prevent partial updates and data corruption
- **Benefit**: Data integrity guaranteed

### 4. Soft Deletes + Archive
- **Rationale**: Two levels of item hiding for different use cases
- **Benefit**: Flexibility in managing item lifecycle

### 5. Stock Validation Before Sales
- **Rationale**: Prevent overselling
- **Benefit**: Inventory accuracy maintained

---

## 12. Summary Flow Diagrams

### Purchase Flow
```
User Input → Validate → Create Purchase → Update Inventory (+) → Log Transaction → Success
```

### Sale Flow
```
User Input → Validate → Check Stock → [Insufficient] → Error
                           ↓
                      [Sufficient] → Create Sale → Update Inventory (-) → Log Transaction → Success
```

### Transfer Flow
```
User Input → Validate Warehouses → Check Source Stock → [Insufficient] → Error
                                           ↓
                                      [Sufficient] → Deduct Source → Add Destination →
                                      Log 2 Transactions → Success
```

### Adjustment Flow
```
User Input → Validate → Calculate Change → Update Inventory → Log Transaction → Success
```

---

## Presentation Tips

1. **Start with the Problem**: Managing inventory across multiple locations is complex
2. **Explain the Solution**: Separate product info from stock quantities
3. **Use Examples**: "Laptop in Warehouse A = 25, Warehouse B = 10"
4. **Highlight Transactions**: Every movement is logged for accountability
5. **Emphasize Data Integrity**: Database transactions prevent corruption
6. **Show the Flow**: Use the flow diagrams above
7. **Mention Validation**: Stock checks prevent overselling
