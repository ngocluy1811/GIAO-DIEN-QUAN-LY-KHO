$serverName = "DESKTOP-58PLL8E"
$databaseName = "FertilizerWarehouseDB"

# Get warehouse ID
$warehouseIdSql = "SELECT TOP 1 Id FROM Warehouses WHERE Name = 'KHO A' ORDER BY Id DESC"
$warehouseId = Invoke-Sqlcmd -ServerInstance $serverName -Database $databaseName -Query $warehouseIdSql -ErrorAction Stop
$warehouseIdValue = $warehouseId.Id
Write-Host "Warehouse ID: $warehouseIdValue"

# Create 100 positions (10x10)
$positionCount = 0
for ($row = 1; $row -le 10; $row++) {
    for ($col = 1; $col -le 10; $col++) {
        $cellCode = [char](64 + $row) + $col.ToString("00")
        $zone = "Zone " + [char](64 + $row)
        
        $positionSql = "INSERT INTO WarehousePositions (WarehouseId, Row, [Column], Code, Zone, MaxCapacity, CurrentCapacity, Status, LastUpdated, IsActive, CreatedAt) VALUES ($warehouseIdValue, $row, $col, '$cellCode', '$zone', 1000, 0, 'Empty', GETUTCDATE(), 1, GETUTCDATE());"
        
        try {
            Invoke-Sqlcmd -ServerInstance $serverName -Database $databaseName -Query $positionSql -ErrorAction Stop
            $positionCount++
            Write-Host "Created position: $cellCode"
        }
        catch {
            Write-Host "Error creating position $cellCode"
        }
    }
}

Write-Host "Created $positionCount warehouse positions"

# Create cluster
$clusterSql = "INSERT INTO WarehouseClusters (WarehouseId, Name, Description, IsActive, CreatedAt) VALUES ($warehouseIdValue, 'Cluster A', 'Khu vuc A', 1, GETUTCDATE());"

try {
    Invoke-Sqlcmd -ServerInstance $serverName -Database $databaseName -Query $clusterSql -ErrorAction Stop
    Write-Host "Created cluster: Cluster A"
}
catch {
    Write-Host "Error creating cluster"
}

Write-Host "Warehouse data created successfully!"