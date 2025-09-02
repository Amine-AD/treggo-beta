// Messages to be used on frontend
export const MESSAGES = {
  // Auth
  AUTH: {
    LOGIN_SUCCESS: 'Welcome back! You have successfully signed in',
    LOGOUT_SUCCESS: 'You have been signed out',
    TOKEN_REFRESH_SUCCESS: 'Your session has been renewed',
    USER_RETRIEVED: 'Profile loaded successfully',
    INVALID_CREDENTIALS: 'Email or password is incorrect',
    ACCOUNT_DENIED: 'Your account access has been restricted',
    USER_NOT_FOUND: 'Account not found',
    ACCOUNT_DEACTIVATED: 'Your account is not active. Please contact support for help.',
    UNAUTHORIZED: 'Please sign in to continue',
    FORBIDDEN: "You don't have permission to do this",
  },

  // Organisations
  ORGANISATION: {
    LIST_SUCCESS: 'Organisations loaded successfully',
    GET_ONE_SUCCESS: 'Organisation details loaded successfully',
    CREATE_SUCCESS: 'Organisation created successfully',
    UPDATE_SUCCESS: 'Organisation updated successfully',
    DELETE_SUCCESS: 'Organisation deleted successfully',
    NOT_FOUND: 'Organisation not found',
    INVALID_ID: 'Invalid organisation',
    DUPLICATE_NAME: 'This organisation name is already taken',
    ALREADY_EXISTS: 'An organisation with this name already exists',
  },

  // Categories
  CATEGORY: {
    LIST_SUCCESS: 'Categories loaded successfully',
    GET_ONE_SUCCESS: 'Category details loaded successfully',
    CREATE_SUCCESS: 'Category created successfully',
    UPDATE_SUCCESS: 'Category updated successfully',
    DELETE_SUCCESS: 'Category deleted successfully',
    NOT_FOUND: 'Category not found',
    INVALID_ID: 'Invalid category',
    DUPLICATE_NAME: 'This category name is already taken',
    IN_USE: "Cannot delete this category because it's being used by products",
    ALREADY_EXISTS: 'A category with this name already exists',
  },

  // Warehouses
  WAREHOUSE: {
    LIST_SUCCESS: 'Warehouses loaded successfully',
    GET_ONE_SUCCESS: 'Warehouse details loaded successfully',
    CREATE_SUCCESS: 'Warehouse created successfully',
    UPDATE_SUCCESS: 'Warehouse updated successfully',
    DELETE_SUCCESS: 'Warehouse deleted successfully',
    NOT_FOUND: 'Warehouse not found',
    INVALID_ID: 'Invalid warehouse',
    DUPLICATE_NAME: 'This warehouse name is already taken',
    IN_USE: 'Cannot delete this warehouse because it contains items',
    ALREADY_EXISTS: 'A warehouse with this name already exists',
  },

  // Customers
  CUSTOMER: {
    LIST_SUCCESS: 'Customers loaded successfully',
    GET_ONE_SUCCESS: 'Customer details loaded successfully',
    CREATE_SUCCESS: 'Customer added successfully',
    UPDATE_SUCCESS: 'Customer updated successfully',
    DELETE_SUCCESS: 'Customer deleted successfully',
    NOT_FOUND: 'Customer not found',
    INVALID_ID: 'Invalid customer',
    DUPLICATE_EMAIL: 'This email is already registered',
    DUPLICATE_PHONE: 'This phone number is already registered',
    HAS_ORDERS: 'Cannot delete this customer because they have orders',
    ALREADY_EXISTS: 'A customer with this email or phone already exists',
  },

  // Users
  USER: {
    LIST_SUCCESS: 'Team members loaded successfully',
    GET_ONE_SUCCESS: 'User details loaded successfully',
    CREATE_SUCCESS: 'Team member added successfully',
    UPDATE_SUCCESS: 'User updated successfully',
    DELETE_SUCCESS: 'User removed successfully',
    NOT_FOUND: 'User not found',
    INVALID_ID: 'Invalid user',
    DUPLICATE_EMAIL: 'This email is already in use',
    DUPLICATE_PHONE: 'This phone number is already in use',
    INSUFFICIENT_PERMISSIONS: "You don't have permission to do this",
    CANNOT_DELETE_SELF: 'You cannot delete your own account',
    ALREADY_EXISTS: 'A user with this email or phone already exists',
    CREATED_BY_NOT_FOUND: 'Creator not found',
    ORG_OWNER_ALREADY_EXISTS: 'You can not create another org owner',
  },

  // Products
  PRODUCT: {
    LIST_SUCCESS: 'Products loaded successfully',
    GET_ONE_SUCCESS: 'Product details loaded successfully',
    CREATE_SUCCESS: 'Product added successfully',
    UPDATE_SUCCESS: 'Product updated successfully',
    DELETE_SUCCESS: 'Product deleted successfully',
    NOT_FOUND: 'Product not found',
    INVALID_ID: 'Invalid product',
    DUPLICATE_SKU: 'This product code is already in use',
    DUPLICATE_BARCODE: 'This barcode is already in use',
    HAS_INVENTORY: 'Cannot delete this product because it has stock',
    OUT_OF_STOCK: 'This item is currently out of stock',
    ALREADY_EXISTS: 'A product with this code or barcode already exists',
  },

  // Inventories
  INVENTORY: {
    LIST_SUCCESS: 'Stock levels loaded successfully',
    GET_ONE_SUCCESS: 'Stock details loaded successfully',
    CREATE_SUCCESS: 'Stock entry created successfully',
    UPDATE_SUCCESS: 'Stock updated successfully',
    DELETE_SUCCESS: 'Stock entry deleted successfully',
    NOT_FOUND: 'Stock entry not found',
    INVALID_ID: 'Invalid stock entry',
    INSUFFICIENT_STOCK: 'Not enough items in stock',
    NEGATIVE_QUANTITY: 'Stock quantity cannot be negative',
    DUPLICATE_ENTRY: 'Stock for this product already exists in this warehouse',
    ALREADY_EXISTS: 'Stock for this product already exists in this location',
  },

  // Orders
  ORDER: {
    LIST_SUCCESS: 'Orders loaded successfully',
    GET_ONE_SUCCESS: 'Order details loaded successfully',
    CREATE_SUCCESS: 'Order created successfully',
    UPDATE_SUCCESS: 'Order updated successfully',
    DELETE_SUCCESS: 'Order cancelled successfully',
    NOT_FOUND: 'Order not found',
    INVALID_ID: 'Invalid order',
    INVALID_STATUS: 'Invalid order status',
    CANNOT_CANCEL: 'This order cannot be cancelled',
    CANNOT_MODIFY: 'This order cannot be changed',
    PAYMENT_REQUIRED: 'Payment is required to continue',
    ALREADY_EXISTS: 'An order with this information already exists',
  },

  // Common
  COMMON: {
    SERVICE_UNAVAILABLE: 'Service is temporarily unavailable. Please try again in a few minutes.',
    VALIDATION_ERROR: 'Please check your information and try again',
    SERVER_ERROR: 'Something went wrong. Please try again later.',
    NETWORK_ERROR: 'Connection failed. Please check your internet connection.',
    FORBIDDEN: "You don't have permission to do this",
    BAD_REQUEST: 'Invalid information provided',
    RATE_LIMITED: 'Too many requests. Please wait a moment before trying again.',
  },
}

// Descriptions to be used for API docs
export const DESCRIPTIONS = {
  // Auth
  AUTH: {
    LOGIN_SUCCESS: 'User successfully authenticated, access and refresh tokens issued',
    LOGIN_BODY: 'Authentication request containing identifier (email/phone) and password',
    INVALID_CREDENTIALS: 'Authentication failed - invalid identifier or password',
    ACCOUNT_DENIED: 'User account is deactivated, suspended, or access restricted',
    LOGOUT_SUCCESS: 'User session terminated, authentication tokens invalidated',
    TOKEN_REFRESH_SUCCESS: 'New access token generated using valid refresh token',
    USER_NOT_FOUND: 'No user account found for the provided JWT token',
    USER_RETRIEVED: 'Current authenticated user data retrieved (excludes sensitive fields)',
    ACCOUNT_DEACTIVATED: 'User account is deactivated or suspended by admin',
    UNAUTHORIZED: 'Valid JWT token required in Authorization header',
    FORBIDDEN: 'User lacks required role or permissions for this resource/action',
  },

  // Organisations
  ORGANISATION: {
    LIST_SUCCESS: 'Returns paginated organisation list with optional filtering and sorting',
    GET_ONE_SUCCESS: 'Returns single organisation by ID with full details',
    CREATE_SUCCESS: 'Creates new organisation with provided name, description, and metadata',
    UPDATE_SUCCESS: 'Updates existing organisation by ID with provided fields',
    DELETE_SUCCESS: 'Deletes organisation after verifying no product dependencies',
    NOT_FOUND: 'No organisation exists with the specified ID',
    INVALID_ID: 'Provided organisation ID format is invalid',
    DUPLICATE_NAME: 'Organisation name violates unique constraint',
    ALREADY_EXISTS: 'Organisation name already exists - unique constraint violation',
  },

  // Categories
  CATEGORY: {
    LIST_SUCCESS: 'Returns paginated category list with optional filtering and sorting',
    GET_ONE_SUCCESS: 'Returns single category by ID with full details',
    CREATE_SUCCESS: 'Creates new category with provided name, description, and metadata',
    UPDATE_SUCCESS: 'Updates existing category by ID with provided fields',
    DELETE_SUCCESS: 'Deletes category after verifying no product dependencies',
    NOT_FOUND: 'No category exists with the specified ID',
    INVALID_ID: 'Provided category ID format is invalid',
    DUPLICATE_NAME: 'Category name violates unique constraint',
    IN_USE: 'Category has associated products and cannot be deleted',
    ALREADY_EXISTS: 'Category name already exists - unique constraint violation',
  },

  // Warehouses
  WAREHOUSE: {
    LIST_SUCCESS: 'Returns paginated warehouse list with location and capacity info',
    GET_ONE_SUCCESS: 'Returns single warehouse by ID with full location and capacity details',
    CREATE_SUCCESS: 'Creates warehouse with location, capacity, and operational parameters',
    UPDATE_SUCCESS: 'Updates warehouse location, capacity, or operational details',
    DELETE_SUCCESS: 'Deletes warehouse after verifying no inventory dependencies',
    NOT_FOUND: 'No warehouse exists with the specified ID',
    INVALID_ID: 'Provided warehouse ID format is invalid',
    DUPLICATE_NAME: 'Warehouse name violates unique constraint',
    IN_USE: 'Warehouse contains inventory records and cannot be deleted',
    ALREADY_EXISTS: 'Warehouse name already exists - unique constraint violation',
  },

  // Customers
  CUSTOMER: {
    LIST_SUCCESS: 'Returns paginated customer list with contact info and order summaries',
    GET_ONE_SUCCESS: 'Returns single customer by ID with contact details and order history',
    CREATE_SUCCESS: 'Creates customer with contact information and preferences',
    UPDATE_SUCCESS: 'Updates customer contact details, preferences, or account status',
    DELETE_SUCCESS: 'Deletes customer after verifying no order dependencies',
    NOT_FOUND: 'No customer exists with the specified ID',
    INVALID_ID: 'Provided customer ID format is invalid',
    DUPLICATE_EMAIL: 'Customer email violates unique constraint',
    DUPLICATE_PHONE: 'Customer phone number violates unique constraint',
    HAS_ORDERS: 'Customer has associated orders and cannot be deleted',
    ALREADY_EXISTS: 'Customer email or phone already exists - unique constraint violation',
  },

  // Users
  USER: {
    LIST_SUCCESS: 'Returns paginated user list with roles and permission details',
    GET_ONE_SUCCESS: 'Returns single user by ID with profile, roles, and permissions',
    CREATE_SUCCESS: 'Creates user account with credentials, profile, and role assignment',
    UPDATE_SUCCESS: 'Updates user profile, roles, permissions, or account status',
    DELETE_SUCCESS: 'Deletes user account after verifying no critical dependencies',
    NOT_FOUND: 'No user exists with the specified ID',
    INVALID_ID: 'Provided user ID format is invalid',
    DUPLICATE_EMAIL: 'User email violates unique constraint',
    DUPLICATE_PHONE: 'User phone number violates unique constraint',
    INSUFFICIENT_PERMISSIONS: 'Current user lacks required permissions for this operation',
    CANNOT_DELETE_SELF: 'Users cannot delete their own account via API',
    ALREADY_EXISTS: 'User email or phone already exists - unique constraint violation',
    CREATED_BY_NOT_FOUND: 'User specified in createdBy field does not exist',
    ORG_OWNER_ALREADY_EXISTS: 'User with role org_owner already exists',
  },

  // Products
  PRODUCT: {
    LIST_SUCCESS: 'Returns paginated product list with pricing and stock status',
    GET_ONE_SUCCESS: 'Returns single product by ID with specs, pricing, and inventory levels',
    CREATE_SUCCESS: 'Creates product with specifications, pricing, and category associations',
    UPDATE_SUCCESS: 'Updates product specifications, pricing, categories, or status',
    DELETE_SUCCESS: 'Deletes product after verifying no inventory dependencies',
    NOT_FOUND: 'No product exists with the specified ID',
    INVALID_ID: 'Provided product ID format is invalid',
    DUPLICATE_SKU: 'Product SKU violates unique constraint',
    DUPLICATE_BARCODE: 'Product barcode violates unique constraint',
    HAS_INVENTORY: 'Product has associated inventory records and cannot be deleted',
    OUT_OF_STOCK: 'Product has zero stock across all warehouse locations',
    ALREADY_EXISTS: 'Product SKU or barcode already exists - unique constraint violation',
  },

  // Inventories
  INVENTORY: {
    LIST_SUCCESS: 'Returns paginated inventory list with stock levels and warehouse locations',
    GET_ONE_SUCCESS: 'Returns single inventory record by ID with stock details and location',
    CREATE_SUCCESS: 'Creates inventory record for product-warehouse combination with initial stock',
    UPDATE_SUCCESS: 'Updates inventory stock levels and tracking information',
    DELETE_SUCCESS:
      'Deletes inventory record (only allowed with zero stock and no pending transactions)',
    NOT_FOUND: 'No inventory record exists with the specified ID',
    INVALID_ID: 'Provided inventory ID format is invalid',
    INSUFFICIENT_STOCK: 'Requested quantity exceeds current available stock',
    NEGATIVE_QUANTITY: 'Inventory quantity must be zero or positive value',
    DUPLICATE_ENTRY: 'Inventory record already exists for this product-warehouse combination',
    ALREADY_EXISTS:
      'Product-warehouse inventory combination already exists - unique constraint violation',
  },

  // Orders
  ORDER: {
    LIST_SUCCESS: 'Returns paginated order list with customer info and fulfillment status',
    GET_ONE_SUCCESS:
      'Returns single order by ID with items, customer details, and fulfillment info',
    CREATE_SUCCESS: 'Creates order with customer information, line items, and calculated totals',
    UPDATE_SUCCESS: 'Updates order items, quantities, status, or delivery information',
    DELETE_SUCCESS: 'Cancels and removes order (only if status allows deletion)',
    NOT_FOUND: 'No order exists with the specified ID',
    INVALID_ID: 'Provided order ID format is invalid',
    INVALID_STATUS: 'Specified order status is not valid for current order state',
    CANNOT_CANCEL: 'Order status does not allow cancellation',
    CANNOT_MODIFY: 'Order status does not allow modifications',
    PAYMENT_REQUIRED: 'Order payment must be completed before status advancement',
    ALREADY_EXISTS: 'Order with this identifier already exists - unique constraint violation',
  },

  // Common
  COMMON: {
    SERVICE_UNAVAILABLE: 'Database or external service unavailable - temporary server issue',
    VALIDATION_ERROR: 'Request validation failed - check required fields and data formats',
    SERVER_ERROR: 'Unexpected server error - database connection or internal service failure',
    NETWORK_ERROR: 'Network connectivity issue preventing request completion',
    FORBIDDEN: 'User role or permissions insufficient for requested resource/operation',
    BAD_REQUEST: 'Request contains invalid parameters, malformed data, or missing required fields',
    RATE_LIMITED: 'API rate limit exceeded - request throttled temporarily',
    CREATE_BODY: 'Request body with required and optional fields for resource creation',
    UPDATE_BODY: 'Request body with optional fields for partial or complete resource updates',
  },
}
