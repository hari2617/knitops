-- Seed required raw material & machine resources (idempotent: only inserts if missing by name)
INSERT INTO "resources" (
    "id",
    "name",
    "category",
    "unit",
    "currentStock",
    "reservedStock",
    "minimumStock",
    "dailyCapacity",
    "isActive",
    "createdAt",
    "updatedAt"
)
SELECT
    gen_random_uuid(),
    v.name,
    v.category::"ResourceCategory",
    v.unit,
    v.current_stock,
    0,
    v.minimum_stock,
    v.daily_capacity,
    TRUE,
    NOW(),
    NOW()
FROM (
    VALUES
    ('Cotton Yarn',       'RAW_MATERIAL', 'kg',    2500.000, 300.000,   0.000),
    ('Polyester Yarn',    'RAW_MATERIAL', 'kg',    1200.000, 150.000,   0.000),
    ('Rib Fabric',        'RAW_MATERIAL', 'kg',     800.000, 100.000,   0.000),
    ('Dye Chemicals',     'RAW_MATERIAL', 'kg',     400.000,  50.000,   0.000),
    ('Knitting Machine',  'MACHINE',      'hours', 1500.000, 150.000, 500.000),
    ('Stitching Machine', 'MACHINE',      'hours', 2000.000, 200.000, 600.000),
    ('Dyeing Machine',    'MACHINE',      'hours', 1000.000, 100.000, 400.000)
) AS v(name, category, unit, current_stock, minimum_stock, daily_capacity)
WHERE NOT EXISTS (
    SELECT 1 FROM "resources" r WHERE r."name" = v.name
);

-- Insert/Update product resource requirements (raw materials + machines) for ALL products
INSERT INTO "product_resource_requirements" (
    "id",
    "productId",
    "resourceId",
    "quantityPerUnit",
    "createdAt",
    "updatedAt"
)
SELECT
    gen_random_uuid(),
    p."id",
    r."id",
    v.quantity,
    NOW(),
    NOW()
FROM (
    VALUES
    -- Custom Knitwear
    ('92e7b4a1-6c53-4d89-a215-8f3b7e1c6042', 'Cotton Yarn',       0.2500),
    ('92e7b4a1-6c53-4d89-a215-8f3b7e1c6042', 'Polyester Yarn',    0.0500),
    ('92e7b4a1-6c53-4d89-a215-8f3b7e1c6042', 'Rib Fabric',        0.0400),
    ('92e7b4a1-6c53-4d89-a215-8f3b7e1c6042', 'Dye Chemicals',     0.0100),
    ('92e7b4a1-6c53-4d89-a215-8f3b7e1c6042', 'Knitting Machine',  0.0400),
    ('92e7b4a1-6c53-4d89-a215-8f3b7e1c6042', 'Stitching Machine', 0.0300),
    ('92e7b4a1-6c53-4d89-a215-8f3b7e1c6042', 'Dyeing Machine',    0.0150),

    -- Cotton T-Shirt
    ('a3f8c2d1-7b64-4e91-9a25-6c8d1f3b5027', 'Cotton Yarn',       0.1800),
    ('a3f8c2d1-7b64-4e91-9a25-6c8d1f3b5027', 'Rib Fabric',        0.0250),
    ('a3f8c2d1-7b64-4e91-9a25-6c8d1f3b5027', 'Dye Chemicals',     0.0080),
    ('a3f8c2d1-7b64-4e91-9a25-6c8d1f3b5027', 'Knitting Machine',  0.0250),
    ('a3f8c2d1-7b64-4e91-9a25-6c8d1f3b5027', 'Stitching Machine', 0.0200),
    ('a3f8c2d1-7b64-4e91-9a25-6c8d1f3b5027', 'Dyeing Machine',    0.0100),

    -- Classic Cotton T-Shirt
    ('b7e4d9a2-3c81-4f56-8b12-9d6a2e5c7031', 'Cotton Yarn',       0.2000),
    ('b7e4d9a2-3c81-4f56-8b12-9d6a2e5c7031', 'Rib Fabric',        0.0250),
    ('b7e4d9a2-3c81-4f56-8b12-9d6a2e5c7031', 'Dye Chemicals',     0.0080),
    ('b7e4d9a2-3c81-4f56-8b12-9d6a2e5c7031', 'Knitting Machine',  0.0280),
    ('b7e4d9a2-3c81-4f56-8b12-9d6a2e5c7031', 'Stitching Machine', 0.0200),
    ('b7e4d9a2-3c81-4f56-8b12-9d6a2e5c7031', 'Dyeing Machine',    0.0100),

    -- Polo T-Shirt
    ('c2d9a5f1-8e43-4b76-a912-5f3d7c8e2046', 'Cotton Yarn',       0.2200),
    ('c2d9a5f1-8e43-4b76-a912-5f3d7c8e2046', 'Rib Fabric',        0.0400),
    ('c2d9a5f1-8e43-4b76-a912-5f3d7c8e2046', 'Dye Chemicals',     0.0100),
    ('c2d9a5f1-8e43-4b76-a912-5f3d7c8e2046', 'Knitting Machine',  0.0320),
    ('c2d9a5f1-8e43-4b76-a912-5f3d7c8e2046', 'Stitching Machine', 0.0300),
    ('c2d9a5f1-8e43-4b76-a912-5f3d7c8e2046', 'Dyeing Machine',    0.0120),

    -- Crew Neck Sweatshirt
    ('d8a1f6c3-5b92-4e07-8c34-2a9d6f1b5038', 'Cotton Yarn',       0.3500),
    ('d8a1f6c3-5b92-4e07-8c34-2a9d6f1b5038', 'Polyester Yarn',    0.0200),
    ('d8a1f6c3-5b92-4e07-8c34-2a9d6f1b5038', 'Rib Fabric',        0.0600),
    ('d8a1f6c3-5b92-4e07-8c34-2a9d6f1b5038', 'Dye Chemicals',     0.0150),
    ('d8a1f6c3-5b92-4e07-8c34-2a9d6f1b5038', 'Knitting Machine',  0.0500),
    ('d8a1f6c3-5b92-4e07-8c34-2a9d6f1b5038', 'Stitching Machine', 0.0400),
    ('d8a1f6c3-5b92-4e07-8c34-2a9d6f1b5038', 'Dyeing Machine',    0.0180),

    -- Hoodie
    ('e5b2c8d4-9f61-4a37-b825-1c6d3e9f7042', 'Cotton Yarn',       0.4500),
    ('e5b2c8d4-9f61-4a37-b825-1c6d3e9f7042', 'Polyester Yarn',    0.0500),
    ('e5b2c8d4-9f61-4a37-b825-1c6d3e9f7042', 'Rib Fabric',        0.0800),
    ('e5b2c8d4-9f61-4a37-b825-1c6d3e9f7042', 'Dye Chemicals',     0.0200),
    ('e5b2c8d4-9f61-4a37-b825-1c6d3e9f7042', 'Knitting Machine',  0.0650),
    ('e5b2c8d4-9f61-4a37-b825-1c6d3e9f7042', 'Stitching Machine', 0.0550),
    ('e5b2c8d4-9f61-4a37-b825-1c6d3e9f7042', 'Dyeing Machine',    0.0200),

    -- Long Sleeve T-Shirt
    ('f1c7a3d9-2e85-4b64-9d31-7a5e8c2f6049', 'Cotton Yarn',       0.2300),
    ('f1c7a3d9-2e85-4b64-9d31-7a5e8c2f6049', 'Rib Fabric',        0.0300),
    ('f1c7a3d9-2e85-4b64-9d31-7a5e8c2f6049', 'Dye Chemicals',     0.0100),
    ('f1c7a3d9-2e85-4b64-9d31-7a5e8c2f6049', 'Knitting Machine',  0.0320),
    ('f1c7a3d9-2e85-4b64-9d31-7a5e8c2f6049', 'Stitching Machine', 0.0280),
    ('f1c7a3d9-2e85-4b64-9d31-7a5e8c2f6049', 'Dyeing Machine',    0.0120),

    -- baggy (POLO, 100% Cotton, 200 GSM)
    ('17b64c43-c352-47b5-9d7b-6ab3e0a1342f', 'Cotton Yarn',       0.2600),
    ('17b64c43-c352-47b5-9d7b-6ab3e0a1342f', 'Rib Fabric',        0.0450),
    ('17b64c43-c352-47b5-9d7b-6ab3e0a1342f', 'Dye Chemicals',     0.0120),
    ('17b64c43-c352-47b5-9d7b-6ab3e0a1342f', 'Knitting Machine',  0.0380),
    ('17b64c43-c352-47b5-9d7b-6ab3e0a1342f', 'Stitching Machine', 0.0320),
    ('17b64c43-c352-47b5-9d7b-6ab3e0a1342f', 'Dyeing Machine',    0.0140)
) AS v(product_id, resource_name, quantity)
JOIN "products" p
    ON p."id" = v.product_id::uuid
JOIN "resources" r
    ON r."name" = v.resource_name
ON CONFLICT ("productId", "resourceId")
DO UPDATE SET
    "quantityPerUnit" = EXCLUDED."quantityPerUnit",
    "updatedAt" = NOW();
