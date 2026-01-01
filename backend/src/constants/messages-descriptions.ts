// Messages to be used on frontend
export const MESSAGES = {
  // Auth
  AUTH: {
    LOGIN_SUCCESS: 'Welcome back! You have successfully signed in',
    LOGOUT_SUCCESS: 'You have been logged out successfully',
    TOKEN_REFRESH_SUCCESS: 'Your session has been renewed',
    USER_RETRIEVED: 'Profile loaded successfully',
    INVALID_CREDENTIALS: 'Invalid email or password',
    ACCOUNT_DENIED: 'Account access has been restricted',
    USER_NOT_FOUND: 'Account not found',
    ACCOUNT_DEACTIVATED: 'Your account is inactive. Please contact support.',
    UNAUTHORIZED: 'Authentication required. Please sign in.',
    FORBIDDEN: 'You do not have permission to perform this action',
  },

  // Organisations
  ORGANISATION: {
    LIST_SUCCESS: 'Organisations loaded successfully',
    GET_ONE_SUCCESS: 'Organisation loaded successfully',
    CREATE_SUCCESS: 'Organisation created successfully',
    UPDATE_SUCCESS: 'Organisation updated successfully',
    DELETE_SUCCESS: 'Organisation deleted successfully',
    NOT_FOUND: 'Organisation not found',
    INVALID_ID: 'Invalid organisation ID',
    DUPLICATE_NAME: 'Organisation name already exists',
    ALREADY_EXISTS: 'Organisation with this name already exists',
  },

  // Categories
  CATEGORY: {
    LIST_SUCCESS: 'Categories loaded successfully',
    GET_ONE_SUCCESS: 'Category loaded successfully',
    CREATE_SUCCESS: 'Category created successfully',
    UPDATE_SUCCESS: 'Category updated successfully',
    DELETE_SUCCESS: 'Category deleted successfully',
    NOT_FOUND: 'Category not found',
    INVALID_ID: 'Invalid category ID',
    DUPLICATE_NAME: 'Category name already exists',
    IN_USE: 'Cannot delete category - it is being used by products',
    ALREADY_EXISTS: 'Category with this name already exists',
  },

  // Warehouses
  WAREHOUSE: {
    LIST_SUCCESS: 'Warehouses loaded successfully',
    GET_ONE_SUCCESS: 'Warehouse loaded successfully',
    CREATE_SUCCESS: 'Warehouse created successfully',
    UPDATE_SUCCESS: 'Warehouse updated successfully',
    DELETE_SUCCESS: 'Warehouse deleted successfully',
    NOT_FOUND: 'Warehouse not found',
    INVALID_ID: 'Invalid warehouse ID',
    DUPLICATE_NAME: 'Warehouse name already exists',
    IN_USE: 'Cannot delete warehouse - it contains inventory',
    ALREADY_EXISTS: 'Warehouse with this name already exists',
  },

  // Customers
  CUSTOMER: {
    LIST_SUCCESS: 'Customers loaded successfully',
    GET_ONE_SUCCESS: 'Customer loaded successfully',
    CREATE_SUCCESS: 'Customer created successfully',
    UPDATE_SUCCESS: 'Customer updated successfully',
    DELETE_SUCCESS: 'Customer deleted successfully',
    NOT_FOUND: 'Customer not found',
    INVALID_ID: 'Invalid customer ID',
    DUPLICATE_EMAIL: 'Email address already exists',
    DUPLICATE_PHONE: 'Phone number already exists',
    HAS_ORDERS: 'Cannot delete customer - they have existing orders',
    ALREADY_EXISTS: 'Customer with this email or phone already exists',
  },

  // Users
  USER: {
    LIST_SUCCESS: 'Users loaded successfully',
    GET_ONE_SUCCESS: 'User loaded successfully',
    CREATE_SUCCESS: 'User created successfully',
    UPDATE_SUCCESS: 'User updated successfully',
    DELETE_SUCCESS: 'User deleted successfully',
    NOT_FOUND: 'User not found',
    INVALID_ID: 'Invalid user ID',
    DUPLICATE_EMAIL: 'Email address already exists',
    DUPLICATE_PHONE: 'Phone number already exists',
    INSUFFICIENT_PERMISSIONS: 'You do not have permission to perform this action',
    CANNOT_DELETE_SELF: 'You cannot delete your own account',
    ALREADY_EXISTS: 'User with this email or phone already exists',
    CREATED_BY_NOT_FOUND: 'Creator account not found',
    ORG_OWNER_ALREADY_EXISTS: 'Cannot create organization owner account',
  },

  // Products
  PRODUCT: {
    LIST_SUCCESS: 'Products loaded successfully',
    GET_ONE_SUCCESS: 'Product loaded successfully',
    CREATE_SUCCESS: 'Product created successfully',
    UPDATE_SUCCESS: 'Product updated successfully',
    DELETE_SUCCESS: 'Product deleted successfully',
    NOT_FOUND: 'Product not found',
    INVALID_ID: 'Invalid product ID',
    DUPLICATE_SKU: 'Product SKU already exists',
    DUPLICATE_BARCODE: 'Barcode already exists',
    HAS_INVENTORY: 'Cannot delete product - it has existing inventory',
    OUT_OF_STOCK: 'Product is out of stock',
    ALREADY_EXISTS: 'Product with this SKU or barcode already exists',
  },

  // Inventories
  INVENTORY: {
    LIST_SUCCESS: 'Inventory loaded successfully',
    GET_ONE_SUCCESS: 'Inventory item loaded successfully',
    CREATE_SUCCESS: 'Inventory entry created successfully',
    UPDATE_SUCCESS: 'Inventory updated successfully',
    DELETE_SUCCESS: 'Inventory entry deleted successfully',
    NOT_FOUND: 'Inventory entry not found',
    INVALID_ID: 'Invalid inventory ID',
    INSUFFICIENT_STOCK: 'Insufficient stock available',
    NEGATIVE_QUANTITY: 'Quantity cannot be negative',
    DUPLICATE_ENTRY: 'Inventory entry already exists for this product and warehouse',
    ALREADY_EXISTS: 'Inventory entry already exists for this product and location',
  },

  // Orders
  ORDER: {
    LIST_SUCCESS: 'Orders loaded successfully',
    GET_ONE_SUCCESS: 'Order loaded successfully',
    CREATE_SUCCESS: 'Order created successfully',
    UPDATE_SUCCESS: 'Order updated successfully',
    DELETE_SUCCESS: 'Order cancelled successfully',
    NOT_FOUND: 'Order not found',
    INVALID_ID: 'Invalid order ID',
    INVALID_STATUS: 'Invalid order status',
    CANNOT_CANCEL: 'Order cannot be cancelled',
    CANNOT_MODIFY: 'Order cannot be modified',
    PAYMENT_REQUIRED: 'Payment is required',
    ALREADY_EXISTS: 'Order already exists',
  },

  // Common
  COMMON: {
    SERVICE_UNAVAILABLE: 'Service temporarily unavailable. Please try again later.',
    VALIDATION_ERROR: 'Validation failed. Please check your input.',
    SERVER_ERROR: 'An unexpected error occurred. Please try again.',
    NETWORK_ERROR: 'Network error. Please check your connection.',
    FORBIDDEN: 'You do not have permission to perform this action',
    BAD_REQUEST: 'Invalid request parameters',
    RATE_LIMITED: 'Too many requests. Please try again later.',
  },
}

// Descriptions for API documentation (OpenAPI/Swagger)
export const DESCRIPTIONS = {
  // Auth
  AUTH: {
    LOGIN_SUCCESS: 'Authentication successful, tokens issued',
    LOGIN_BODY: 'Credentials for authentication (email/phone and password)',
    INVALID_CREDENTIALS: 'Invalid credentials provided',
    ACCOUNT_DENIED: 'Account access restricted or suspended',
    LOGOUT_SUCCESS: 'Session terminated successfully',
    TOKEN_REFRESH_SUCCESS: 'Access token refreshed successfully',
    USER_NOT_FOUND: 'User account not found',
    USER_RETRIEVED: 'Current user data retrieved',
    ACCOUNT_DEACTIVATED: 'Account is deactivated',
    UNAUTHORIZED: 'Valid JWT token required',
    FORBIDDEN: 'Insufficient permissions',
  },

  // Organisations
  ORGANISATION: {
    LIST_SUCCESS: 'Paginated list of organisations',
    GET_ONE_SUCCESS: 'Organisation details retrieved',
    CREATE_SUCCESS: 'Organisation created',
    UPDATE_SUCCESS: 'Organisation updated',
    DELETE_SUCCESS: 'Organisation deleted',
    NOT_FOUND: 'Organisation not found',
    INVALID_ID: 'Invalid organisation ID format',
    DUPLICATE_NAME: 'Organisation name must be unique',
    ALREADY_EXISTS: 'Organisation name already exists',
  },

  // Categories
  CATEGORY: {
    LIST_SUCCESS: 'Paginated list of categories',
    GET_ONE_SUCCESS: 'Category details retrieved',
    CREATE_SUCCESS: 'Category created',
    UPDATE_SUCCESS: 'Category updated',
    DELETE_SUCCESS: 'Category deleted',
    NOT_FOUND: 'Category not found',
    INVALID_ID: 'Invalid category ID format',
    DUPLICATE_NAME: 'Category name must be unique',
    IN_USE: 'Category has associated products',
    ALREADY_EXISTS: 'Category name already exists',
  },

  // Warehouses
  WAREHOUSE: {
    LIST_SUCCESS: 'Paginated list of warehouses',
    GET_ONE_SUCCESS: 'Warehouse details retrieved',
    CREATE_SUCCESS: 'Warehouse created',
    UPDATE_SUCCESS: 'Warehouse updated',
    DELETE_SUCCESS: 'Warehouse deleted',
    NOT_FOUND: 'Warehouse not found',
    INVALID_ID: 'Invalid warehouse ID format',
    DUPLICATE_NAME: 'Warehouse name must be unique',
    IN_USE: 'Warehouse contains inventory',
    ALREADY_EXISTS: 'Warehouse name already exists',
  },

  // Customers
  CUSTOMER: {
    LIST_SUCCESS: 'Paginated list of customers',
    GET_ONE_SUCCESS: 'Customer details retrieved',
    CREATE_SUCCESS: 'Customer created',
    UPDATE_SUCCESS: 'Customer updated',
    DELETE_SUCCESS: 'Customer deleted',
    NOT_FOUND: 'Customer not found',
    INVALID_ID: 'Invalid customer ID format',
    DUPLICATE_EMAIL: 'Email must be unique',
    DUPLICATE_PHONE: 'Phone number must be unique',
    HAS_ORDERS: 'Customer has existing orders',
    ALREADY_EXISTS: 'Email or phone already exists',
  },

  // Users
  USER: {
    LIST_SUCCESS: 'Paginated list of users',
    GET_ONE_SUCCESS: 'User details retrieved',
    CREATE_SUCCESS: 'User created',
    UPDATE_SUCCESS: 'User updated',
    DELETE_SUCCESS: 'User deleted',
    NOT_FOUND: 'User not found',
    INVALID_ID: 'Invalid user ID format',
    DUPLICATE_EMAIL: 'Email must be unique',
    DUPLICATE_PHONE: 'Phone number must be unique',
    INSUFFICIENT_PERMISSIONS: 'Insufficient permissions',
    CANNOT_DELETE_SELF: 'Cannot delete own account',
    ALREADY_EXISTS: 'Email or phone already exists',
    CREATED_BY_NOT_FOUND: 'Creator not found',
    ORG_OWNER_ALREADY_EXISTS: 'Cannot create organization owner',
  },

  // Products
  PRODUCT: {
    LIST_SUCCESS: 'Paginated list of products',
    GET_ONE_SUCCESS: 'Product details retrieved',
    CREATE_SUCCESS: 'Product created',
    UPDATE_SUCCESS: 'Product updated',
    DELETE_SUCCESS: 'Product deleted',
    NOT_FOUND: 'Product not found',
    INVALID_ID: 'Invalid product ID format',
    DUPLICATE_SKU: 'SKU must be unique',
    DUPLICATE_BARCODE: 'Barcode must be unique',
    HAS_INVENTORY: 'Product has existing inventory',
    OUT_OF_STOCK: 'Product out of stock',
    ALREADY_EXISTS: 'SKU or barcode already exists',
  },

  // Inventories
  INVENTORY: {
    LIST_SUCCESS: 'Paginated list of inventory entries',
    GET_ONE_SUCCESS: 'Inventory details retrieved',
    CREATE_SUCCESS: 'Inventory entry created',
    UPDATE_SUCCESS: 'Inventory updated',
    DELETE_SUCCESS: 'Inventory entry deleted',
    NOT_FOUND: 'Inventory entry not found',
    INVALID_ID: 'Invalid inventory ID format',
    INSUFFICIENT_STOCK: 'Requested quantity exceeds available stock',
    NEGATIVE_QUANTITY: 'Quantity must be non-negative',
    DUPLICATE_ENTRY: 'Product-warehouse combination already exists',
    ALREADY_EXISTS: 'Inventory entry already exists',
  },

  // Orders
  ORDER: {
    LIST_SUCCESS: 'Paginated list of orders',
    GET_ONE_SUCCESS: 'Order details retrieved',
    CREATE_SUCCESS: 'Order created',
    UPDATE_SUCCESS: 'Order updated',
    DELETE_SUCCESS: 'Order cancelled',
    NOT_FOUND: 'Order not found',
    INVALID_ID: 'Invalid order ID format',
    INVALID_STATUS: 'Invalid status transition',
    CANNOT_CANCEL: 'Order cannot be cancelled in current status',
    CANNOT_MODIFY: 'Order cannot be modified in current status',
    PAYMENT_REQUIRED: 'Payment required before proceeding',
    ALREADY_EXISTS: 'Order already exists',
  },

  // Common
  COMMON: {
    SERVICE_UNAVAILABLE: 'Service temporarily unavailable',
    VALIDATION_ERROR: 'Request validation failed',
    SERVER_ERROR: 'Internal server error',
    NETWORK_ERROR: 'Network connectivity issue',
    FORBIDDEN: 'Insufficient permissions for this operation',
    BAD_REQUEST: 'Invalid or malformed request parameters',
    RATE_LIMITED: 'Rate limit exceeded',
    CREATE_BODY: 'Request body for resource creation',
    UPDATE_BODY: 'Request body for resource update',
  },
}
