import { pool } from '../../config/db.js';
import { ApiError } from '../../utils/ApiError.js';
import { parsePagination, buildPaginationMeta } from '../../utils/pagination.js';
import { getProviderIdForUser } from '../providers/provider.service.js';

// Fetch all the medicines according to the page number

export async function listCatalogMedicines(query = {}) {
  const { page, limit, offset } = parsePagination(query);
  const conditions = ['1 = 1'];
  const values = [];

  if (query.q) {
    conditions.push('(LOWER(name) LIKE ? OR LOWER(COALESCE(generic_name, "")) LIKE ? OR LOWER(COALESCE(manufacturer, "")) LIKE ?)');
    const term = `%${query.q.toLowerCase()}%`;
    values.push(term, term, term);
  }

  if (query.category) {
    conditions.push('LOWER(category) LIKE ?');
    values.push(`%${query.category.toLowerCase()}%`);
  }

  if (query.dosage_form) {
    conditions.push('dosage_form = ?');
    values.push(query.dosage_form);
  }

  if (query.requires_prescription === 'true') {
    conditions.push('requires_prescription = TRUE');
  } else if (query.requires_prescription === 'false') {
    conditions.push('requires_prescription = FALSE');
  }

  const whereClause = conditions.join(' AND ');

  const [countRows] = await pool.execute(
    `SELECT COUNT(*) AS total FROM medicines WHERE ${whereClause}`,
    values
  );
  
  const total = countRows[0].total;

  const [rows] = await pool.execute(
    `SELECT id, name, generic_name, manufacturer, category, dosage_form,
            strength, requires_prescription, description, created_at, image_url
     FROM medicines
     WHERE ${whereClause}
     ORDER BY name ASC
     LIMIT ${limit} OFFSET ${offset}`,
    values
  );

  return {
    items: rows,
    meta: buildPaginationMeta({ page, limit, total }),
  };
}

// Get the medicines with provider information

export async function getMedicineWithProviders(medicineId) {
  const [meds] = await pool.execute(
    `SELECT id, name, generic_name, manufacturer, category, dosage_form,
            strength, requires_prescription, description, created_at, image_url
     FROM medicines WHERE id = ? LIMIT 1`,
    [medicineId]
  );

  if (meds.length === 0) {
    throw new ApiError(404, 'Medicine not found.');
  }

  const [providers] = await pool.execute(
    `SELECT pm.id AS inventory_id, pm.price, pm.stock_quantity, pm.is_available, pm.updated_at,
            p.id AS provider_id, p.organization_name, p.provider_type, p.phone, p.email,
            p.address_line, p.area, p.city, p.state, p.pincode, p.latitude, p.longitude,
            p.opening_hours, p.is_verified
     FROM provider_medicines pm
     INNER JOIN providers p ON p.id = pm.provider_id
     WHERE pm.medicine_id = ? AND p.is_active = TRUE
     ORDER BY pm.is_available DESC, pm.price ASC`,
    [medicineId]
  );

  return {
    ...meds[0],
    providers,
  };
}

// Create a medicine or if the medicine not exists it creates newly medicine catalog 

export async function createCatalogMedicine(payload) {
  const [result] = await pool.execute(
    `INSERT INTO medicines (
       name, generic_name, manufacturer, category, dosage_form,
       strength, requires_prescription, description, image_url
     ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      payload.name,
      payload.generic_name ?? null,
      payload.manufacturer ?? null,
      payload.category ?? null,
      payload.dosage_form || 'tablet',
      payload.strength ?? null,
      Boolean(payload.requires_prescription),
      payload.description ?? null,
      payload.image_url ?? null,
    ]
  );

  const [rows] = await pool.execute('SELECT * FROM medicines WHERE id = ? LIMIT 1', [
    result.insertId,
  ]);
  return rows[0];
}

export async function getProviderMedicineInventory(userId, query = {}) {
  const providerId = await getProviderIdForUser(userId);
  const { page, limit, offset } = parsePagination(query);

  const [countRows] = await pool.execute(
    'SELECT COUNT(*) AS total FROM provider_medicines WHERE provider_id = ?',
    [providerId]
  );
  const total = countRows[0].total;

  const [rows] = await pool.execute(
    `SELECT pm.id AS inventory_id, pm.medicine_id, pm.price, pm.stock_quantity,
            pm.is_available, pm.updated_at,
            m.name, m.generic_name, m.manufacturer, m.category,
            m.dosage_form, m.strength, m.requires_prescription
     FROM provider_medicines pm
     INNER JOIN medicines m ON m.id = pm.medicine_id
     WHERE pm.provider_id = ?
     ORDER BY m.name ASC
     LIMIT ${limit} OFFSET ${offset}`,
    [providerId]
  );

  return {
    items: rows,
    meta: buildPaginationMeta({ page, limit, total }),
  };
}

export async function addMedicineToProviderInventory(userId, payload) {
  const providerId = await getProviderIdForUser(userId);
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    let medicineId = payload.medicine_id;

     // Test case 2: new medicine scenario
     4112
    if (!medicineId && payload.medicine) {  // new medicine adding scenario
      const m = payload.medicine;
      const [existing] = await connection.execute(
        `SELECT id FROM medicines
         WHERE name = ? AND dosage_form = ? AND COALESCE(strength, '') = COALESCE(?, '')
         LIMIT 1`,
        [m.name, m.dosage_form || 'tablet', m.strength ?? null]
      );

      if (existing.length > 0) {
        medicineId = existing[0].id;
      } 
      
      else {
        const [inserted] = await connection.execute(
          `INSERT INTO medicines (
             name, generic_name, manufacturer, category, dosage_form,
             strength, requires_prescription, description
           ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            m.name,
            m.generic_name ?? null,
            m.manufacturer ?? null,
            m.category ?? null,
            m.dosage_form || 'tablet',
            m.strength ?? null,
            Boolean(m.requires_prescription),
            m.description ?? null,
          ]
        );
        medicineId = inserted.insertId;
      }
    } else {
      const [medCheck] = await connection.execute(
        'SELECT id FROM medicines WHERE id = ? LIMIT 1',
        [medicineId]
      );
      if (medCheck.length === 0) {
        throw new ApiError(404, 'Referenced medicine does not exist in the catalog.');
      }
    }

    // Test case 1: Adding an existing medicine

    const isAvailable =
      payload.is_available !== undefined ? payload.is_available : payload.stock_quantity > 0;

    await connection.execute(
      `INSERT INTO provider_medicines (provider_id, medicine_id, price, stock_quantity, is_available)
       VALUES (?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         price = VALUES(price),
         stock_quantity = VALUES(stock_quantity),
         is_available = VALUES(is_available)`,
      [providerId, medicineId, payload.price, payload.stock_quantity, isAvailable]
    );

    await connection.commit();

    const [rows] = await pool.execute(
      `SELECT pm.id AS inventory_id, pm.medicine_id, pm.price, pm.stock_quantity,
              pm.is_available, pm.updated_at,
              m.name, m.generic_name, m.manufacturer, m.category,
              m.dosage_form, m.strength, m.requires_prescription
       FROM provider_medicines pm
       INNER JOIN medicines m ON m.id = pm.medicine_id
       WHERE pm.provider_id = ? AND pm.medicine_id = ?
       LIMIT 1`,
      [providerId, medicineId]
    );

    return rows[0];
  } catch (err) {
    await connection.rollback();
    throw err;
  } finally {
    connection.release();
  }
}

export async function updateProviderMedicineInventory(userId, inventoryId, payload) {
  const providerId = await getProviderIdForUser(userId);
  const fields = [];
  const values = [];

  if (payload.price !== undefined) {
    fields.push('price = ?');
    values.push(payload.price);
  }
  if (payload.stock_quantity !== undefined) {
    fields.push('stock_quantity = ?');
    values.push(payload.stock_quantity);
  }
  if (payload.is_available !== undefined) {
    fields.push('is_available = ?');
    values.push(payload.is_available);
  }

  values.push(inventoryId, providerId);

  const [result] = await pool.execute(
    `UPDATE provider_medicines SET ${fields.join(', ')} WHERE id = ? AND provider_id = ?`,
    values
  );

  if (result.affectedRows === 0) {
    throw new ApiError(404, 'Medicine inventory record not found for your provider account.');
  }

  const [rows] = await pool.execute(
    `SELECT pm.id AS inventory_id, pm.medicine_id, pm.price, pm.stock_quantity,
            pm.is_available, pm.updated_at,
            m.name, m.generic_name, m.manufacturer, m.category,
            m.dosage_form, m.strength, m.requires_prescription
     FROM provider_medicines pm
     INNER JOIN medicines m ON m.id = pm.medicine_id
     WHERE pm.id = ? LIMIT 1`,
    [inventoryId]
  );

  return rows[0];
}

export async function deleteProviderMedicineInventory(userId, inventoryId) {
  const providerId = await getProviderIdForUser(userId);

  const [result] = await pool.execute(
    'DELETE FROM provider_medicines WHERE id = ? AND provider_id = ?',
    [inventoryId, providerId]
  );

  if (result.affectedRows === 0) {
    throw new ApiError(404, 'Medicine inventory record not found for your provider account.');
  }

  return { deleted: true, inventory_id: inventoryId };
}
